import { NextRequest, NextResponse } from 'next/server';
import { PaymentService } from '@/lib/database';
import { FacilitatorVerifyRequest, FacilitatorVerifyResponse } from '@/types';

/**
 * Payment verification API endpoint
 * 
 * This endpoint:
 * 1. Receives payment verification requests from middleware
 * 2. Forwards verification to PayAI facilitator
 * 3. Updates payment status in database
 * 4. Returns verification result
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nonce, resource, paymentHeaders } = body;

    if (!nonce || !resource || !paymentHeaders) {
      return NextResponse.json(
        { error: 'Missing required fields: nonce, resource, paymentHeaders' },
        { status: 400 }
      );
    }

    // Get the payment record to verify
    const payment = await PaymentService.getByNonce(nonce);
    
    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found or expired' },
        { status: 404 }
      );
    }

    if (payment.verified) {
      // Already verified
      return NextResponse.json({
        verified: true,
        txHash: payment.tx_hash,
        payer: payment.payer,
        amount: payment.amount.toString(),
        network: payment.network,
        currency: payment.currency
      });
    }

    // Prepare facilitator verification request
    const facilitatorUrl = process.env.NEXT_PUBLIC_FACILITATOR_URL || 'https://facilitator.payai.network';
    const facilitatorRequest: FacilitatorVerifyRequest = {
      resource,
      payTo: '', // Will be filled from payment settings
      network: payment.network,
      currency: payment.currency,
      amount: payment.amount.toString(),
      nonce,
      ...paymentHeaders // Include all payment proof headers
    };

    console.log('Sending verification to facilitator:', {
      url: `${facilitatorUrl}/x402/verify`,
      request: facilitatorRequest
    });

    // Call PayAI facilitator for verification
    const facilitatorResponse = await fetch(`${facilitatorUrl}/x402/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'X402.Actor/1.0'
      },
      body: JSON.stringify(facilitatorRequest)
    });

    if (!facilitatorResponse.ok) {
      console.error('Facilitator verification failed:', {
        status: facilitatorResponse.status,
        statusText: facilitatorResponse.statusText
      });
      
      return NextResponse.json(
        { 
          verified: false, 
          error: 'Payment verification failed',
          debug: `Facilitator returned ${facilitatorResponse.status}`
        },
        { status: 400 }
      );
    }

    const facilitatorResult: FacilitatorVerifyResponse = await facilitatorResponse.json();

    if (facilitatorResult.verified) {
      // Update payment as verified in database
      const updated = await PaymentService.verify({
        nonce,
        txHash: facilitatorResult.txHash,
        payer: facilitatorResult.payer
      });

      if (updated) {
        return NextResponse.json({
          verified: true,
          txHash: facilitatorResult.txHash,
          payer: facilitatorResult.payer,
          amount: facilitatorResult.amount,
          network: facilitatorResult.network,
          currency: facilitatorResult.currency
        });
      } else {
        return NextResponse.json(
          { error: 'Failed to update payment status' },
          { status: 500 }
        );
      }
    } else {
      return NextResponse.json({
        verified: false,
        error: 'Payment not verified by facilitator'
      });
    }

  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error during verification' },
      { status: 500 }
    );
  }
}

/**
 * Handle GET requests - return payment status by nonce
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const nonce = searchParams.get('nonce');

  if (!nonce) {
    return NextResponse.json(
      { error: 'Missing nonce parameter' },
      { status: 400 }
    );
  }

  try {
    const payment = await PaymentService.getByNonce(nonce);
    
    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      verified: payment.verified,
      amount: payment.amount.toString(),
      network: payment.network,
      currency: payment.currency,
      txHash: payment.tx_hash,
      payer: payment.payer,
      createdAt: payment.created_at,
      verifiedAt: payment.verified_at
    });

  } catch (error) {
    console.error('Payment status error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}