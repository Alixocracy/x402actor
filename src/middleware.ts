import { NextRequest, NextResponse } from 'next/server';
import { buildX402Acceptance, extractX402Headers, validateNonce, generateNonce } from '@/lib/x402';
import { createClient } from '@supabase/supabase-js';
import { X402AcceptanceDetails } from '@/types/index';

/**
 * Generate beautiful HTML page for 402 Payment Required
 */
function generatePaymentRequiredHTML(paymentData: any, profile?: any): string {
  const { amount, currency, network, payTo, description, nonce } = paymentData.accepts[0];
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Required - X402</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
                  radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
                  radial-gradient(circle at 40% 80%, rgba(120, 219, 255, 0.3) 0%, transparent 50%),
                  linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }
    
    .background-grid {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0.03;
      background-image: 
        linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px);
      background-size: 50px 50px;
      z-index: 1;
    }
    
    .floating-orbs {
      position: absolute;
      width: 100%;
      height: 100%;
      overflow: hidden;
      z-index: 2;
    }
    
    .orb {
      position: absolute;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(120, 119, 198, 0.1) 0%, rgba(255, 119, 198, 0.1) 100%);
      backdrop-filter: blur(1px);
      animation: float 20s ease-in-out infinite;
    }
    
    .orb1 {
      top: 10%;
      left: 10%;
      width: 200px;
      height: 200px;
      animation-delay: 0s;
    }
    
    .orb2 {
      top: 60%;
      right: 15%;
      width: 300px;
      height: 300px;
      animation-delay: -7s;
    }
    
    .orb3 {
      bottom: 15%;
      left: 20%;
      width: 150px;
      height: 150px;
      animation-delay: -14s;
    }
    
    @keyframes float {
      0%, 100% { 
        transform: translate(0, 0) rotate(0deg);
        opacity: 0.1;
      }
      33% { 
        transform: translate(30px, -30px) rotate(120deg);
        opacity: 0.2;
      }
      66% { 
        transform: translate(-20px, 20px) rotate(240deg);
        opacity: 0.15;
      }
    }
    
    .glass-container {
      position: relative;
      z-index: 10;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 32px;
      padding: 3.5rem 3rem;
      max-width: 520px;
      width: 90%;
      text-align: center;
      box-shadow: 
        0 25px 50px rgba(0, 0, 0, 0.2),
        0 0 0 1px rgba(255, 255, 255, 0.05),
        inset 0 1px 0 rgba(255, 255, 255, 0.1);
      position: relative;
      overflow: hidden;
    }
    
    .glass-container::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    }
    
    .icon-container {
      width: 96px;
      height: 96px;
      margin: 0 auto 2.5rem;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      position: relative;
      overflow: hidden;
    }
    
    .icon-container::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
      animation: shimmer 3s infinite;
    }
    
    @keyframes shimmer {
      0% { left: -100%; }
      50% { left: -100%; }
      100% { left: 100%; }
    }
    
    .lock-icon {
      width: 48px;
      height: 48px;
      color: rgba(255, 255, 255, 0.9);
    }
    
    h1 {
      color: rgba(255, 255, 255, 0.95);
      font-size: 2.75rem;
      font-weight: 800;
      margin-bottom: 1rem;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      letter-spacing: -0.02em;
    }
    
    .subtitle {
      color: rgba(255, 255, 255, 0.7);
      font-size: 1.125rem;
      margin-bottom: 2.5rem;
      font-weight: 400;
      line-height: 1.5;
    }
    
    .payment-card {
      background: rgba(255, 255, 255, 0.06);
      backdrop-filter: blur(15px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 2rem;
      margin: 2rem 0;
      position: relative;
      overflow: hidden;
    }
    
    .payment-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
    }
    
    .amount-display {
      font-size: 2.5rem;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.95);
      margin-bottom: 0.5rem;
      letter-spacing: -0.02em;
    }
    
    .network-badge {
      display: inline-flex;
      align-items: center;
      background: rgba(120, 119, 198, 0.2);
      color: rgba(255, 255, 255, 0.9);
      padding: 0.5rem 1rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 500;
      margin-bottom: 1.25rem;
      border: 1px solid rgba(120, 119, 198, 0.3);
    }
    
    .description-text {
      color: rgba(255, 255, 255, 0.8);
      font-size: 1rem;
      line-height: 1.5;
      font-weight: 400;
      margin-bottom: 1.5rem;
    }
    
    .profile-section {
      background: rgba(255, 255, 255, 0.04);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 1.5rem;
      margin: 1.5rem 0;
    }
    
    .profile-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .profile-avatar {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      font-weight: 700;
      color: white;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
    }
    
    .profile-details {
      flex: 1;
      text-align: left;
    }
    
    .profile-name {
      color: rgba(255, 255, 255, 0.95);
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }
    
    .profile-username {
      color: rgba(255, 255, 255, 0.6);
      font-size: 0.9rem;
      font-weight: 400;
    }
    
    .wallet-info {
      margin-top: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    
    .wallet-label {
      color: rgba(255, 255, 255, 0.7);
      font-size: 0.875rem;
      font-weight: 500;
      margin-bottom: 0.5rem;
    }
    
    .wallet-address {
      color: rgba(255, 255, 255, 0.9);
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Code', monospace;
      font-size: 0.8rem;
      background: rgba(255, 255, 255, 0.06);
      padding: 0.75rem;
      border-radius: 8px;
      word-break: break-all;
      border: 1px solid rgba(255, 255, 255, 0.1);
      margin-bottom: 0.5rem;
    }
    
    .wallet-hint {
      color: rgba(255, 255, 255, 0.5);
      font-size: 0.75rem;
      text-align: center;
      font-style: italic;
    }
    
    .pay-button {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 1.25rem 2.5rem;
      border-radius: 16px;
      font-size: 1.125rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      width: 100%;
      margin-bottom: 1.5rem;
      position: relative;
      overflow: hidden;
      letter-spacing: 0.01em;
    }
    
    .pay-button::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      transition: left 0.5s;
    }
    
    .pay-button:hover::before {
      left: 100%;
    }
    
    .pay-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 20px 40px rgba(102, 126, 234, 0.3);
    }
    
    .pay-button:active {
      transform: translateY(-1px);
    }
    
    .footer-links {
      display: flex;
      justify-content: center;
      gap: 2.5rem;
      margin-top: 2rem;
    }
    
    .footer-links a {
      color: rgba(255, 255, 255, 0.6);
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      transition: all 0.3s ease;
      position: relative;
    }
    
    .footer-links a::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 0;
      width: 0;
      height: 1px;
      background: rgba(255, 255, 255, 0.8);
      transition: width 0.3s ease;
    }
    
    .footer-links a:hover {
      color: rgba(255, 255, 255, 0.9);
    }
    
    .footer-links a:hover::after {
      width: 100%;
    }
    
    .brand-mark {
      position: absolute;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      color: rgba(255, 255, 255, 0.4);
      font-size: 0.8rem;
      font-weight: 500;
      letter-spacing: 0.05em;
    }
    
    @media (max-width: 640px) {
      .glass-container {
        padding: 2.5rem 2rem;
        margin: 1rem;
        border-radius: 24px;
      }
      
      h1 {
        font-size: 2.25rem;
      }
      
      .amount-display {
        font-size: 2rem;
      }
      
      .footer-links {
        flex-direction: column;
        gap: 1rem;
      }
      
      .pay-button {
        padding: 1rem 2rem;
        font-size: 1rem;
      }
    }
  </style>
</head>
<body>
  <div class="background-grid"></div>
  
  <div class="floating-orbs">
    <div class="orb orb1"></div>
    <div class="orb orb2"></div>
    <div class="orb orb3"></div>
  </div>
  
  <div class="glass-container">
    <div class="icon-container">
      <svg class="lock-icon" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18,8h-1V6c0-2.76-2.24-5-5-5S7,3.24,7,6v2H6c-1.1,0-2,0.9-2,2v10c0,1.1,0.9,2,2,2h12c1.1,0,2-0.9,2-2V10C20,8.9,19.1,8,18,8z M9,6c0-1.66,1.34-3,3-3s3,1.34,3,3v2H9V6z M18,20H6V10h12V20z M12,17c1.1,0,2-0.9,2-2s-0.9-2-2-2s-2,0.9-2,2S10.9,17,12,17z"/>
      </svg>
    </div>
    
    <h1>Payment Required</h1>
    <p class="subtitle">This premium content is protected. Complete payment to unlock access and support the creator.</p>
    
    ${profile ? `
    <div class="profile-section">
      <div class="profile-info">
        <div class="profile-avatar">
          ${profile.display_name || profile.username ? (profile.display_name || profile.username)[0].toUpperCase() : 'U'}
        </div>
        <div class="profile-details">
          <div class="profile-name">${profile.display_name || profile.username}</div>
          <div class="profile-username">@${profile.username}</div>
        </div>
      </div>
    </div>
    ` : ''}
    
    <div class="payment-card">
      <div class="amount-display">${amount} ${currency}</div>
      <div class="network-badge">
        ${network.charAt(0).toUpperCase() + network.slice(1)} Network
      </div>
      <div class="description-text">${description}</div>
      
      <div class="wallet-info">
        <div class="wallet-label">Payment Address:</div>
        <div class="wallet-address">${payTo}</div>
        <div class="wallet-hint">Funds will be sent directly to the creator</div>
      </div>
    </div>
    
    <button class="pay-button" onclick="window.location.href='/sdk-demo?username=${paymentData.accepts[0].resource.split('/').pop()}&nonce=${nonce}'">
      <span>Complete Payment</span>
    </button>
    
    <div class="footer-links">
      <a href="/.well-known/x402">Payment Details</a>
      <a href="https://x402.org" target="_blank">About X402</a>
      <a href="/docs" target="_blank">Documentation</a>
    </div>
  </div>
  
  <div class="brand-mark">
    X402.ACTOR
  </div>
</body>
</html>`;
}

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
    
    // If no payment settings configured, return an error instead of unknown-address
    if (!profileTyped?.pay_to) {
      return NextResponse.json(
        { 
          error: 'Payment not configured', 
          message: `Profile ${username} exists but has no payment settings configured. Please configure payment settings in the dashboard.`,
          code: 'PAYMENT_NOT_CONFIGURED'
        },
        { status: 503 } // Service Unavailable
      );
    }
    
    const x402Response = buildX402Acceptance({
      username,
      network: profileTyped?.network || 'solana',
      currency: profileTyped?.currency || 'USDC', 
      amount: profileTyped?.amount?.toString() || '1.00',
      payTo: profileTyped.pay_to,
      description: profileTyped?.description || `Access ${profileTyped?.display_name || username}'s profile`,
      nonce
    });

    // Check if request accepts HTML (browser request)
    const acceptHeader = request.headers.get('accept') || '';
    const acceptsHtml = acceptHeader.includes('text/html');

    if (acceptsHtml) {
      // Return beautiful HTML 402 page for browsers
      const acceptance = x402Response.accepts[0];
      const htmlContent = generatePaymentRequiredHTML(x402Response, profileTyped);
      
      return new NextResponse(htmlContent, {
        status: 402,
        headers: {
          'Cache-Control': 'no-store',
          'WWW-Authenticate': 'X402',
          'Content-Type': 'text/html; charset=utf-8'
        }
      });
    } else {
      // Return 402 Payment Required with X402 JSON for API clients
      return NextResponse.json(x402Response, {
        status: 402,
        headers: {
          'Cache-Control': 'no-store',
          'WWW-Authenticate': 'X402',
          'Content-Type': 'application/json'
        }
      });
    }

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