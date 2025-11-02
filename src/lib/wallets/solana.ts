/**
 * Solana Wallet Provider for X402 Client SDK
 * 
 * Provides integration with Solana wallets for X402 payments
 */

import { X402WalletProvider, X402PaymentRequest, X402PaymentResult } from '../../types/client';

declare global {
  interface Window {
    solana?: {
      isPhantom?: boolean;
      connect(): Promise<{ publicKey: { toString(): string } }>;
      signAndSendTransaction(transaction: any): Promise<{ signature: string }>;
      request(method: string, params: any): Promise<any>;
    };
  }
}

export class SolanaWalletProvider implements X402WalletProvider {
  name = 'Solana Wallet';
  
  get isAvailable(): boolean {
    return typeof window !== 'undefined' && !!window.solana;
  }

  async connect(): Promise<string> {
    if (!this.isAvailable) {
      throw new Error('Solana wallet not available');
    }

    try {
      const response = await window.solana!.connect();
      return response.publicKey.toString();
    } catch (error) {
      throw new Error(`Failed to connect to Solana wallet: ${error}`);
    }
  }

  async sendPayment(request: X402PaymentRequest): Promise<X402PaymentResult> {
    if (!this.isAvailable) {
      throw new Error('Solana wallet not available');
    }

    try {
      // For now, return a mock successful payment
      // In a real implementation, this would:
      // 1. Create the transaction
      // 2. Sign and send it via the wallet
      // 3. Wait for confirmation
      // 4. Return the transaction hash
      
      const mockTxHash = 'mock_tx_' + Date.now().toString(36) + Math.random().toString(36);
      const mockNonce = 'mock_nonce_' + Date.now().toString(36);
      
      // Simulate payment delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      return {
        success: true,
        txHash: mockTxHash,
        nonce: mockNonce,
        details: {
          amount: request.amount,
          currency: request.currency,
          network: request.network,
          payer: await this.connect(),
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Payment failed'
      };
    }
  }

  async getBalance(currency: string, network: string): Promise<string> {
    if (!this.isAvailable) {
      throw new Error('Solana wallet not available');
    }

    try {
      // Mock balance - in real implementation would fetch from RPC
      switch (currency.toLowerCase()) {
        case 'sol':
          return '1000000000'; // 1 SOL in lamports
        case 'usdc':
          return '100000000'; // $100 USDC in smallest unit
        default:
          return '0';
      }
    } catch (error) {
      throw new Error(`Failed to get ${currency} balance: ${error}`);
    }
  }
}

/**
 * Factory function to create a configured Solana wallet provider
 */
export function createSolanaWalletProvider(): SolanaWalletProvider {
  return new SolanaWalletProvider();
}

/**
 * Helper to check if Phantom wallet is available
 */
export function isPhantomAvailable(): boolean {
  return typeof window !== 'undefined' && 
         !!window.solana && 
         !!window.solana.isPhantom;
}

/**
 * Helper to check if any Solana wallet is available
 */
export function isSolanaWalletAvailable(): boolean {
  return typeof window !== 'undefined' && !!window.solana;
}