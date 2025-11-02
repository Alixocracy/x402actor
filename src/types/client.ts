/**
 * X402 Client SDK Types
 * Types for client-side X402 payment operations
 */

import { X402WellKnownResponse } from './x402';

export interface X402ClientConfig {
  /** Base URL of the X402.Actor instance */
  baseUrl: string;
  
  /** Optional timeout for HTTP requests (ms) */
  timeout?: number;
  
  /** Optional custom headers for requests */
  headers?: Record<string, string>;
}

export interface X402PaymentRequest {
  /** Username/resource being accessed */
  username: string;
  
  /** Payment method to use */
  paymentMethod: string;
  
  /** Payment amount in smallest currency unit */
  amount: string;
  
  /** Payment network (e.g., 'solana', 'ethereum') */
  network: string;
  
  /** Currency code (e.g., 'USDC', 'SOL', 'ETH') */
  currency: string;
  
  /** Payment recipient address */
  recipient: string;
  
  /** Optional payment facilitator */
  facilitator?: string;
}

export interface X402PaymentResult {
  /** Whether payment was successful */
  success: boolean;
  
  /** Transaction hash if successful */
  txHash?: string;
  
  /** Payment nonce for verification */
  nonce?: string;
  
  /** Access token or proof for protected content */
  accessToken?: string;
  
  /** Error message if payment failed */
  error?: string;
  
  /** Additional payment details */
  details?: {
    amount: string;
    currency: string;
    network: string;
    payer: string;
    timestamp: string;
  };
}

export interface X402ContentAccess {
  /** Whether access was granted */
  granted: boolean;
  
  /** Protected content if accessible */
  content?: string;
  
  /** Content type */
  contentType?: string;
  
  /** Payment requirements if access denied */
  paymentRequired?: X402WellKnownResponse;
  
  /** Error message if request failed */
  error?: string;
}

export interface X402ClientEvents {
  /** Fired when payment is initiated */
  paymentStarted: (request: X402PaymentRequest) => void;
  
  /** Fired when payment completes successfully */
  paymentCompleted: (result: X402PaymentResult) => void;
  
  /** Fired when payment fails */
  paymentFailed: (error: string, request: X402PaymentRequest) => void;
  
  /** Fired when content access is granted */
  accessGranted: (content: string, username: string) => void;
  
  /** Fired when content access is denied */
  accessDenied: (reason: string, username: string) => void;
}

export type X402EventName = keyof X402ClientEvents;
export type X402EventHandler<T extends X402EventName> = X402ClientEvents[T];

/**
 * Wallet integration interface
 */
export interface X402WalletProvider {
  /** Wallet name/identifier */
  name: string;
  
  /** Whether wallet is available/installed */
  isAvailable: boolean;
  
  /** Connect to wallet */
  connect(): Promise<string>; // Returns wallet address
  
  /** Sign and send payment transaction */
  sendPayment(request: X402PaymentRequest): Promise<X402PaymentResult>;
  
  /** Get wallet balance for specific currency */
  getBalance(currency: string, network: string): Promise<string>;
}

/**
 * HTTP client response wrapper
 */
export interface X402Response<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
}