import { NextRequest, NextResponse } from 'next/server';
import { PaySettingsService } from '@/lib/database';

/**
 * Pay settings management API
 */
export async function POST(request: NextRequest) {
  try {
    const paySettings = await request.json();
    
    // Validate required fields
    if (!paySettings.profile_id || !paySettings.pay_to || !paySettings.amount) {
      return NextResponse.json(
        { error: 'Missing required fields: profile_id, pay_to, amount' },
        { status: 400 }
      );
    }

    // Create/update pay settings
    const result = await PaySettingsService.upsert(paySettings);
    
    if (result.error) {
      return NextResponse.json(
        { error: result.error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(result.data);

  } catch (error) {
    console.error('Pay settings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}