import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';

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

    // Create/update pay settings using admin client
    const { data, error } = await supabaseAdmin
      .from('pay_settings')
      .upsert(paySettings)
      .select()
      .single();
    
    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(data);

  } catch (error) {
    console.error('Pay settings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}