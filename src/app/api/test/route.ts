import { NextRequest, NextResponse } from 'next/server';
import { PaymentService } from '@/lib/database';

/**
 * Test API for X402 functionality
 * This endpoint helps test payment creation and verification
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'create-test-payment':
        const { profileId, amount, network, currency } = params;
        const result = await PaymentService.createAttempt({
          profileId,
          amount: parseFloat(amount),
          network,
          currency
        });
        return NextResponse.json(result);

      case 'verify-test-payment':
        const { nonce, txHash, payer } = params;
        const verified = await PaymentService.verify({
          nonce,
          txHash: txHash || 'test-tx-hash-' + Date.now(),
          payer: payer || 'test-payer-address'
        });
        return NextResponse.json({ verified });

      case 'cleanup-expired':
        const cleaned = await PaymentService.cleanupExpiredNonces();
        return NextResponse.json({ cleaned });

      default:
        return NextResponse.json(
          { error: 'Invalid action. Supported: create-test-payment, verify-test-payment, cleanup-expired' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Test API error:', error);
    return NextResponse.json(
      { error: 'Test API error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'X402 Test API',
    endpoints: {
      'POST /api/test': 'Test various X402 operations',
      'GET /api/verify': 'Check payment status by nonce',
      'POST /api/verify': 'Verify payment with facilitator'
    },
    actions: [
      'create-test-payment',
      'verify-test-payment', 
      'cleanup-expired'
    ]
  });
}