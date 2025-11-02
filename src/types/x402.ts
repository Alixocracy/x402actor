/**
 * X402 Well-Known Endpoint Types
 * Following the HTTP 402 Payment Required specification
 */

export interface X402PaymentMethod {
  /** Payment method identifier (e.g., 'solana', 'usdc', 'lightning') */
  method: string;
  
  /** Network or chain identifier for blockchain payments */
  network?: string;
  
  /** Token contract address for token payments */
  contract?: string;
  
  /** Human-readable currency symbol */
  currency: string;
  
  /** Minimum payment amount in the smallest unit */
  amount: string;
  
  /** Optional maximum payment amount */
  maxAmount?: string;
  
  /** Payment recipient address */
  recipient: string;
}

export interface X402Facilitator {
  /** Facilitator service name */
  name: string;
  
  /** Base URL for facilitator API */
  baseUrl: string;
  
  /** Payment verification endpoint */
  verifyEndpoint: string;
  
  /** Payment initiation endpoint */
  paymentEndpoint: string;
  
  /** Supported payment methods by this facilitator */
  supportedMethods: string[];
}

export interface X402WellKnownResponse {
  /** X402 specification version */
  version: "1.0";
  
  /** Resource being protected */
  resource: string;
  
  /** Human-readable description of what's being paid for */
  description: string;
  
  /** Supported payment methods */
  paymentMethods: X402PaymentMethod[];
  
  /** Payment facilitators that can process payments */
  facilitators: X402Facilitator[];
  
  /** Optional payment timeout in seconds */
  paymentTimeout?: number;
  
  /** Optional grace period for payment verification */
  gracePeriod?: number;
  
  /** Additional metadata */
  metadata?: {
    /** Content type being protected */
    contentType?: string;
    
    /** Estimated content size */
    contentSize?: number;
    
    /** Content preview or summary */
    preview?: string;
    
    /** Tags or categories */
    tags?: string[];
  };
}

/**
 * X402 Headers for payment requests
 */
export interface X402Headers {
  /** Payment proof from facilitator */
  'X-Payment-Proof'?: string;
  
  /** Payment nonce for verification */
  'X-Payment-Nonce'?: string;
  
  /** Payment method used */
  'X-Payment-Method'?: string;
  
  /** Payment amount */
  'X-Payment-Amount'?: string;
  
  /** Facilitator identifier */
  'X-Payment-Facilitator'?: string;
}

/**
 * Error response format for X402 endpoints
 */
export interface X402Error {
  error: string;
  message: string;
  code: number;
  details?: Record<string, any>;
}