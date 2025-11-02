import { NextRequest, NextResponse } from 'next/server';
import { buildX402Acceptance, extractX402Headers, validateNonce, generateNonce } from '@/lib/x402';
import { createClient } from '@supabase/supabase-js';

/**
 * Edge Middleware for X402 Payment Required handling
 * 
 * This middleware:
 * 1. Intercepts all username route requests (e.g., /alice, /bob)
 * 2. Checks for X402 payment headers
 * 3. Generates 402 Payment Required responses with nonce
 * 4. Verifies payments and allows access to paid content
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for:
  // - API routes
  // - Static assets
  // - Auth pages
  // - Dashboard/admin pages
  // - Root page
  const skipPaths = [
    '/_next',
    '/api',
    '/favicon.ico',
    '/auth',
    '/dashboard',
    '/new',
    '/.well-known',
    '/docs',
    '/'
  ];

  const shouldSkip = skipPaths.some(path => 
    pathname === path || pathname.startsWith(path + '/')
  );

  if (shouldSkip) {
    return NextResponse.next();
  }

  // Extract potential username from path (e.g., /alice -> alice)
  const username = pathname.slice(1).split('/')[0];
  
  // Validate username format (basic check)
  if (!username || username.length < 3 || !/^[a-zA-Z0-9_-]+$/.test(username)) {
    return NextResponse.next(); // Let Next.js handle 404
  }

  try {
    // Create Supabase client for middleware
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Get profile and payment settings
    const { data: profileData } = await supabase
      .rpc('get_profile_with_pay_settings', { username_param: username })
      .single();
    
    if (!profileData) {
      return NextResponse.next(); // Profile doesn't exist, let Next.js handle 404
    }

    // Check for X402 payment headers in the request
    const x402Headers = extractX402Headers(request.headers);
    
    if (Object.keys(x402Headers).length > 0) {
      // Payment headers present - verify the payment
      const paymentHeader = x402Headers['X-402-Payment'] || x402Headers['x-402-payment'];
      
      if (paymentHeader) {
        try {
          const paymentData = JSON.parse(paymentHeader);
          const nonce = paymentData.nonce;
          
          if (nonce && validateNonce(nonce)) {
            // Call the verification API
            const verifyUrl = new URL('/api/verify', request.url);
            const verifyResponse = await fetch(verifyUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`
              },
              body: JSON.stringify({
                nonce,
                resource: `${request.nextUrl.origin}${pathname}`,
                paymentHeaders: x402Headers
              })
            });

            if (verifyResponse.ok) {
              const verifyResult = await verifyResponse.json();
              
              if (verifyResult.verified) {
                // Payment verified! Allow access to the content
                const response = NextResponse.next();
                
                // Add payment info to headers for the page to use
                const profileTyped = profileData as any;
                response.headers.set('X-Payment-Verified', 'true');
                response.headers.set('X-Payment-Nonce', nonce);
                response.headers.set('X-Payment-Amount', profileTyped?.amount?.toString() || '1.00');
                response.headers.set('X-Payment-Currency', profileTyped?.currency || 'USDC');
                response.headers.set('X-Payment-Network', profileTyped?.network || 'solana');
                
                return response;
              }
            }
          }
        } catch (error) {
          console.error('Payment verification error:', error);
        }
      }
    }

    // No valid payment found - return 402 Payment Required
    const nonce = generateNonce();
    
    // Create payment attempt directly
    const { error: paymentError } = await supabase
      .rpc('create_payment_attempt', {
        profile_id_param: (profileData as any)?.profile_id,
        nonce_param: nonce,
        amount_param: parseFloat((profileData as any)?.amount?.toString() || '1'),
        network_param: (profileData as any)?.network || 'solana',
        currency_param: (profileData as any)?.currency || 'USDC'
      });

    if (paymentError) {
      return NextResponse.json(
        { error: 'Unable to generate payment request' },
        { status: 500 }
      );
    }

    if (nonce === 'error') {
      return NextResponse.json(
        { error: 'Unable to generate payment request' },
        { status: 500 }
      );
    }

    // Build X402 acceptance response
    const profileTyped = profileData as any;
    const x402Response = buildX402Acceptance({
      username,
      network: profileTyped?.network || 'solana',
      currency: profileTyped?.currency || 'USDC',
      amount: profileTyped?.amount?.toString() || '1.00',
      payTo: profileTyped?.pay_to || 'unknown-address',
      description: profileTyped?.description || `Access ${profileTyped?.display_name || username}'s profile`,
      nonce
    });

    // Return 402 Payment Required with X402 JSON
    return NextResponse.json(x402Response, {
      status: 402,
      headers: {
        'Cache-Control': 'no-store',
        'WWW-Authenticate': 'X402',
        'Content-Type': 'application/json'
      }
    });

  } catch (error) {
    console.error('Middleware error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Configure which routes this middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}