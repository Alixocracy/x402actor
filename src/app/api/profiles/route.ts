import { NextRequest, NextResponse } from 'next/server';
import { ProfileService } from '@/lib/database';

/**
 * Profile management API routes
 */

export async function POST(request: NextRequest) {
  try {
    const profile = await request.json();
    
    // Validate required fields
    if (!profile.user_id || !profile.username) {
      return NextResponse.json(
        { error: 'Missing required fields: user_id, username' },
        { status: 400 }
      );
    }

    // Create profile
    const result = await ProfileService.create(profile);
    
    if (result.error) {
      return NextResponse.json(
        { error: result.error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(result.data);

  } catch (error) {
    console.error('Profile creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}