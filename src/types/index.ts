// X402 Payment Standard Types
export interface X402AcceptanceDetails {
  scheme: 'exact';
  network: string;
  currency: string;
  amount: string;
  resource: string;
  description: string;
  payTo: string;
  nonce: string;
}

export interface X402Response {
  accepts: X402AcceptanceDetails[];
}

// Database Types
export interface Profile {
  id: string;
  user_id: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface PaySettings {
  id: string;
  profile_id: string;
  network: string;
  currency: string;
  pay_to: string;
  amount: number;
  description?: string;
  is_variable: boolean;
  updated_at: string;
}

export interface Payment {
  id: string;
  profile_id: string;
  nonce: string;
  tx_hash?: string;
  payer?: string;
  amount: number;
  network: string;
  currency: string;
  verified: boolean;
  verified_at?: string;
  created_at: string;
}

// Combined Profile with Pay Settings (from RPC function)
export interface ProfileWithPaySettings {
  profile_id: string;
  user_id: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  network: string;
  currency: string;
  pay_to: string;
  amount: number;
  description?: string;
  is_variable: boolean;
}

// API Types
export interface VerifyPaymentRequest {
  resource: string;
  payTo: string;
  network: string;
  currency: string;
  amount: string;
  nonce: string;
  // Payment proof headers will be extracted from request
}

export interface VerifyPaymentResponse {
  verified: boolean;
  txHash?: string;
  payer?: string;
  amount?: string;
  network?: string;
  currency?: string;
}

// Facilitator Types
export interface FacilitatorVerifyRequest {
  resource: string;
  payTo: string;
  network: string;
  currency: string;
  amount: string;
  nonce: string;
  [key: string]: any; // Additional payment proof headers
}

export interface FacilitatorVerifyResponse {
  verified: boolean;
  txHash: string;
  payer: string;
  amount: string;
  network: string;
  currency: string;
}