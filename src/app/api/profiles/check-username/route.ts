import { NextRequest, NextResponse } from 'next/server';
import { ProfileService } from '@/lib/database';

/**
 * Username availability check API
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username');

  if (!username) {
    return NextResponse.json(
      { error: 'Missing username parameter' },
      { status: 400 }
    );
  }

  try {
    const available = await ProfileService.isUsernameAvailable(username);
    return NextResponse.json({ available });
  } catch (error) {
    console.error('Username check error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}