import { NextRequest, NextResponse } from 'next/server';
import { ProfileService } from '../../../../lib/database';
import { X402WellKnownResponse, X402PaymentMethod, X402Facilitator } from '../../../../types/x402';

/**
 * X402 Well-Known Endpoint Handler
 * Serves X402 metadata for profile discovery
 * Route: /[username]/.well-known/x402/route.ts
 */

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    
    if (!username) {
      return NextResponse.json(
        { error: 'Username is required', message: 'Missing username parameter', code: 400 },
        { status: 400 }
      );
    }

    // Fetch profile and payment settings
    const profile = await ProfileService.getWithPaySettings(username);
    
    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found', message: `No profile found for username: ${username}`, code: 404 },
        { status: 404 }
      );
    }

    if (!profile.pay_to) {
      return NextResponse.json(
        { error: 'Payment not configured', message: 'This profile does not have payment configured', code: 404 },
        { status: 404 }
      );
    }
    
    // Build payment methods
    const paymentMethods: X402PaymentMethod[] = [];
    
    if (profile.network === 'solana' && profile.pay_to) {
      // Build payment method based on profile settings
      paymentMethods.push({
        method: 'solana',
        network: 'mainnet-beta',
        currency: profile.currency,
        amount: profile.amount.toString(),
        recipient: profile.pay_to
      });
    }

    // Build facilitators list
    const facilitators: X402Facilitator[] = [
      {
        name: 'PayAI',
        baseUrl: 'https://api.payai.io',
        verifyEndpoint: '/api/verify',
        paymentEndpoint: '/api/pay',
        supportedMethods: ['solana']
      }
    ];

    // Build well-known response
    const wellKnownResponse: X402WellKnownResponse = {
      version: "1.0",
      resource: `/${username}`,
      description: profile.description || `Access to ${profile.display_name || username}'s profile content`,
      paymentMethods,
      facilitators,
      paymentTimeout: 300, // 5 minutes
      gracePeriod: 60, // 1 minute grace period
      metadata: {
        contentType: 'text/html',
        preview: profile.description ? profile.description.substring(0, 100) + '...' : undefined,
        tags: ['profile', 'x402', 'solana']
      }
    };

    // Return with proper CORS headers for cross-origin discovery
    const response = NextResponse.json(wellKnownResponse);
    
    // Add CORS headers
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
    
    // Cache for 5 minutes
    response.headers.set('Cache-Control', 'public, max-age=300');
    
    return response;
    
  } catch (error) {
    console.error('X402 well-known endpoint error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: 'Failed to generate X402 metadata', 
        code: 500 
      },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  // Handle preflight requests
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}