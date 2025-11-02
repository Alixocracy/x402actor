import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';

/**
 * Pay settings management API
 */

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const profileId = url.searchParams.get('profile_id');
    
    if (!profileId) {
      return NextResponse.json(
        { error: 'Missing profile_id parameter' },
        { status: 400 }
      );
    }

    // Get pay settings for the profile
    const { data, error } = await supabaseAdmin
      .from('pay_settings')
      .select('*')
      .eq('profile_id', profileId)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        // No pay settings found
        return NextResponse.json(null);
      }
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

    // Validate network and currency values before database constraint
    const validNetworks = ['solana', 'base'];
    const validCurrencies = ['SOL', 'USDC', 'ETH'];
    
    if (!validNetworks.includes(paySettings.network)) {
      return NextResponse.json(
        { error: `Invalid network. Must be one of: ${validNetworks.join(', ')}` },
        { status: 400 }
      );
    }
    
    if (!validCurrencies.includes(paySettings.currency)) {
      return NextResponse.json(
        { error: `Invalid currency. Must be one of: ${validCurrencies.join(', ')}` },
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