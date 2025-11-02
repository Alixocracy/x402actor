/**
 * X402 Client SDK
 * 
 * A TypeScript client library for interacting with X402.Actor services.
 * Provides methods for discovering payment requirements, making payments,
 * and accessing protected content.
 */

import { 
  X402ClientConfig, 
  X402PaymentRequest, 
  X402PaymentResult, 
  X402ContentAccess,
  X402Response,
  X402EventName,
  X402EventHandler,
  X402WalletProvider
} from '../types/client';
import { X402WellKnownResponse, X402Headers } from '../types/x402';

export class X402Client {
  private config: Required<X402ClientConfig>;
  private eventHandlers: Map<X402EventName, Function[]> = new Map();
  private walletProviders: Map<string, X402WalletProvider> = new Map();

  constructor(config: X402ClientConfig) {
    this.config = {
      timeout: 10000,
      headers: {},
      ...config
    };
  }

  /**
   * Get the client configuration (read-only)
   */
  get clientConfig(): Readonly<Required<X402ClientConfig>> {
    return this.config;
  }

  /**
   * Event handling methods
   */
  on<T extends X402EventName>(event: T, handler: X402EventHandler<T>): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  off<T extends X402EventName>(event: T, handler: X402EventHandler<T>): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private emit<T extends X402EventName>(event: T, ...args: Parameters<X402EventHandler<T>>): void {
    const handlers = this.eventHandlers.get(event) || [];
    handlers.forEach(handler => handler(...args));
  }

  /**
   * Register a wallet provider
   */
  registerWallet(provider: X402WalletProvider): void {
    this.walletProviders.set(provider.name, provider);
  }

  /**
   * Get available wallet providers
   */
  getAvailableWallets(): X402WalletProvider[] {
    return Array.from(this.walletProviders.values()).filter(w => w.isAvailable);
  }

  /**
   * Discover payment requirements for a username
   */
  async discoverPaymentRequirements(username: string): Promise<X402WellKnownResponse> {
    const url = `${this.config.baseUrl}/${username}/.well-known/x402`;
    
    try {
      const response = await this.httpGet<X402WellKnownResponse>(url);
      
      if (response.status === 404) {
        throw new Error(`Profile '${username}' not found or does not have payment configured`);
      }
      
      if (response.status !== 200) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return response.data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Failed to discover payment requirements for ${username}: ${error}`);
    }
  }

  /**
   * Check if content requires payment
   */
  async checkContentAccess(username: string): Promise<{ requiresPayment: boolean; requirements?: X402WellKnownResponse }> {
    try {
      // First try to access content directly
      const contentUrl = `${this.config.baseUrl}/${username}`;
      const response = await fetch(contentUrl, {
        headers: this.config.headers,
        signal: AbortSignal.timeout(this.config.timeout)
      });

      if (response.status === 200) {
        return { requiresPayment: false };
      }

      if (response.status === 402) {
        // Payment required - get requirements
        const requirements = await this.discoverPaymentRequirements(username);
        return { requiresPayment: true, requirements };
      }

      throw new Error(`Unexpected response: ${response.status} ${response.statusText}`);
    } catch (error) {
      throw new Error(`Failed to check content access for ${username}: ${error}`);
    }
  }

  /**
   * Make a payment for protected content
   */
  async makePayment(request: X402PaymentRequest, walletName: string): Promise<X402PaymentResult> {
    const wallet = this.walletProviders.get(walletName);
    if (!wallet) {
      throw new Error(`Wallet provider '${walletName}' not found`);
    }

    if (!wallet.isAvailable) {
      throw new Error(`Wallet '${walletName}' is not available`);
    }

    this.emit('paymentStarted', request);

    try {
      // Initiate payment through wallet
      const result = await wallet.sendPayment(request);

      if (result.success) {
        this.emit('paymentCompleted', result);
        return result;
      } else {
        this.emit('paymentFailed', result.error || 'Payment failed', request);
        return result;
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown payment error';
      this.emit('paymentFailed', errorMsg, request);
      throw error;
    }
  }

  /**
   * Access protected content with payment proof
   */
  async accessContent(username: string, paymentProof: X402PaymentResult): Promise<X402ContentAccess> {
    if (!paymentProof.success || !paymentProof.nonce || !paymentProof.txHash) {
      throw new Error('Invalid payment proof provided');
    }

    const url = `${this.config.baseUrl}/${username}`;
    const headers: X402Headers & Record<string, string> = {
      ...this.config.headers,
      'X-Payment-Proof': paymentProof.txHash,
      'X-Payment-Nonce': paymentProof.nonce,
      'X-Payment-Method': 'solana', // TODO: Make dynamic
      'X-Payment-Amount': paymentProof.details?.amount || '',
      'X-Payment-Facilitator': 'payai'
    };

    try {
      const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(this.config.timeout)
      });

      if (response.status === 200) {
        const content = await response.text();
        const contentType = response.headers.get('content-type') || 'text/html';
        
        this.emit('accessGranted', content, username);
        
        return {
          granted: true,
          content,
          contentType
        };
      } else if (response.status === 402) {
        // Payment still required - might be invalid/expired
        const requirements = await this.discoverPaymentRequirements(username);
        
        this.emit('accessDenied', 'Payment verification failed', username);
        
        return {
          granted: false,
          paymentRequired: requirements
        };
      } else {
        throw new Error(`Unexpected response: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown access error';
      this.emit('accessDenied', errorMsg, username);
      
      return {
        granted: false,
        error: errorMsg
      };
    }
  }

  /**
   * Complete payment flow: discover requirements, make payment, access content
   */
  async payAndAccess(username: string, walletName: string): Promise<X402ContentAccess> {
    try {
      // 1. Check if payment is required
      const accessCheck = await this.checkContentAccess(username);
      
      if (!accessCheck.requiresPayment) {
        // Content is free - access directly
        const response = await fetch(`${this.config.baseUrl}/${username}`, {
          headers: this.config.headers,
          signal: AbortSignal.timeout(this.config.timeout)
        });
        
        const content = await response.text();
        const contentType = response.headers.get('content-type') || 'text/html';
        
        return {
          granted: true,
          content,
          contentType
        };
      }

      // 2. Get payment requirements
      const requirements = accessCheck.requirements!;
      
      // 3. Choose first available payment method
      const paymentMethod = requirements.paymentMethods[0];
      if (!paymentMethod) {
        throw new Error('No payment methods available');
      }

      // 4. Build payment request
      const paymentRequest: X402PaymentRequest = {
        username,
        paymentMethod: paymentMethod.method,
        amount: paymentMethod.amount,
        network: paymentMethod.network || 'solana',
        currency: paymentMethod.currency,
        recipient: paymentMethod.recipient,
        facilitator: requirements.facilitators[0]?.name
      };

      // 5. Make payment
      const paymentResult = await this.makePayment(paymentRequest, walletName);
      
      if (!paymentResult.success) {
        return {
          granted: false,
          error: paymentResult.error || 'Payment failed'
        };
      }

      // 6. Access content with payment proof
      return await this.accessContent(username, paymentResult);

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      return {
        granted: false,
        error: errorMsg
      };
    }
  }

  /**
   * HTTP utilities
   */
  private async httpGet<T>(url: string): Promise<X402Response<T>> {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        ...this.config.headers
      },
      signal: AbortSignal.timeout(this.config.timeout)
    });

    const data = await response.json();
    
    return {
      data,
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries())
    };
  }
}

/**
 * Utility functions for X402 operations
 */
export class X402Utils {
  /**
   * Generate a payment nonce
   */
  static generateNonce(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15) + 
           Date.now().toString(36);
  }

  /**
   * Validate X402 well-known response
   */
  static validateWellKnownResponse(response: any): response is X402WellKnownResponse {
    return (
      response &&
      response.version === '1.0' &&
      typeof response.resource === 'string' &&
      Array.isArray(response.paymentMethods) &&
      Array.isArray(response.facilitators)
    );
  }

  /**
   * Format currency amount for display
   */
  static formatAmount(amount: string, currency: string): string {
    const num = parseFloat(amount);
    
    switch (currency.toLowerCase()) {
      case 'usdc':
      case 'usdt':
        return `$${(num / 1000000).toFixed(2)}`;
      case 'sol':
        return `${(num / 1000000000).toFixed(4)} SOL`;
      case 'eth':
        return `${(num / 1000000000000000000).toFixed(6)} ETH`;
      default:
        return `${num} ${currency}`;
    }
  }

  /**
   * Parse amount from formatted string
   */
  static parseAmount(formattedAmount: string, currency: string): string {
    const cleanAmount = formattedAmount.replace(/[^0-9.]/g, '');
    const num = parseFloat(cleanAmount);
    
    switch (currency.toLowerCase()) {
      case 'usdc':
      case 'usdt':
        return Math.floor(num * 1000000).toString();
      case 'sol':
        return Math.floor(num * 1000000000).toString();
      case 'eth':
        return Math.floor(num * 1000000000000000000).toString();
      default:
        return Math.floor(num).toString();
    }
  }
}

// Default export
export default X402Client;