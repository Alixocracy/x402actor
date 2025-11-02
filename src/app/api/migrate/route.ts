import { NextRequest, NextResponse } from 'next/server';

/**
 * Database migration status endpoint
 * The actual migration needs to be run directly in the database
 */

export async function GET() {
  return NextResponse.json({
    message: 'To fix the network constraint error, run this SQL in your database:',
    sql: `
-- Update network constraint to support Solana and Base networks
ALTER TABLE pay_settings DROP CONSTRAINT IF EXISTS network_valid;
ALTER TABLE pay_settings ADD CONSTRAINT network_valid CHECK (network IN ('solana', 'base'));

-- Also update currency constraint 
ALTER TABLE pay_settings DROP CONSTRAINT IF EXISTS currency_valid;
ALTER TABLE pay_settings ADD CONSTRAINT currency_valid CHECK (currency IN ('SOL', 'USDC', 'ETH'));
    `
  });
}

export async function POST() {
  return NextResponse.json(
    { error: 'Direct database access required - please run the SQL manually' },
    { status: 501 }
  );
}