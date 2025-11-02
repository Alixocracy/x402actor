import { v4 as uuidv4 } from 'uuid';
import { X402AcceptanceDetails, X402Response } from '@/types';

/**
 * Generate a secure nonce for X402 payment requests
 */
export function generateNonce(): string {
  return uuidv4();
}

/**
 * Build X402 acceptance JSON for 402 responses
 */
export function buildX402Acceptance({
  username,
  network,
  currency,
  amount,
  payTo,
  description,
  nonce,
}: {
  username: string;
  network: string;
  currency: string;
  amount: string;
  payTo: string;
  description: string;
  nonce: string;
}): X402Response {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://x402.actor';
  
  return {
    accepts: [{
      scheme: 'exact',
      network,
      currency,
      amount,
      resource: `${siteUrl}/${username}`,
      description,
      payTo,
      nonce,
    }],
  };
}

/**
 * Extract X402 payment headers from request
 * This will be expanded based on the actual header format from the facilitator
 */
export function extractX402Headers(headers: Headers): Record<string, string> {
  const x402Headers: Record<string, string> = {};
  
  // Common X402 header patterns
  const x402HeaderPrefixes = ['x-402-', 'x402-'];
  
  headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    if (x402HeaderPrefixes.some(prefix => lowerKey.startsWith(prefix))) {
      x402Headers[key] = value;
    }
  });
  
  return x402Headers;
}

/**
 * Build headers for X402 client SDK
 */
export function buildX402Headers(paymentProof: Record<string, any>): Record<string, string> {
  // This will be implemented based on the facilitator's expected header format
  // For now, return a placeholder structure
  return {
    'X-402-Payment': JSON.stringify(paymentProof),
    'X-402-Version': '1.0',
  };
}

/**
 * Validate nonce format and freshness
 */
export function validateNonce(nonce: string): boolean {
  // Basic UUID v4 validation
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(nonce);
}

/**
 * Check if a nonce is within the valid TTL (5 minutes)
 */
export function isNonceValid(createdAt: Date, ttlMinutes: number = 5): boolean {
  const now = new Date();
  const expiresAt = new Date(createdAt.getTime() + ttlMinutes * 60 * 1000);
  return now <= expiresAt;
}