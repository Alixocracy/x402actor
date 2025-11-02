import { headers } from 'next/headers';
import { ProfileService, PaymentService } from '@/lib/database';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';

interface ProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  
  // Get profile data
  const profile = await ProfileService.getByUsername(username);
  
  if (!profile) {
    notFound();
  }

  // Check if payment was verified (from middleware headers)
  const headersList = await headers();
  const paymentVerified = headersList.get('X-Payment-Verified') === 'true';
  const paymentNonce = headersList.get('X-Payment-Nonce');
  const paymentAmount = headersList.get('X-Payment-Amount');
  const paymentCurrency = headersList.get('X-Payment-Currency');
  const paymentNetwork = headersList.get('X-Payment-Network');

  if (paymentVerified && paymentNonce) {
    // Payment verified - show the paid content
    const payment = await PaymentService.getByNonce(paymentNonce);
    const recentPayments = await PaymentService.getRecentByUsername(username, 5);
    
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Success header */}
        <div className="bg-green-50 border-b border-green-200">
          <div className="max-w-4xl mx-auto px-4 py-3">
            <div className="flex items-center space-x-2">
              <div className="text-green-600">✅</div>
              <span className="text-green-800 font-medium">Payment Verified</span>
              <span className="text-green-600">
                {paymentAmount} {paymentCurrency} on {paymentNetwork}
              </span>
            </div>
          </div>
        </div>

        {/* Profile content */}
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="text-center mb-8">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.display_name || profile.username}
                  className="w-24 h-24 rounded-full mx-auto mb-4"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {(profile.display_name || profile.username)[0].toUpperCase()}
                </div>
              )}
              
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {profile.display_name || profile.username}
              </h1>
              <p className="text-gray-600">@{profile.username}</p>
            </div>

            {/* Payment details */}
            {payment && (
              <div className="bg-blue-50 rounded-lg p-6 mb-8">
                <h2 className="text-lg font-semibold mb-4">Payment Details</h2>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Transaction:</span>
                    <div className="font-mono text-xs break-all mt-1">
                      {payment.tx_hash}
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Amount:</span>
                    <div>{payment.amount} {payment.currency}</div>
                  </div>
                  <div>
                    <span className="font-medium">Network:</span>
                    <div>{payment.network}</div>
                  </div>
                  <div>
                    <span className="font-medium">Verified:</span>
                    <div>{payment.verified_at ? new Date(payment.verified_at).toLocaleString() : 'N/A'}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Content area */}
            <div className="prose max-w-none">
              <h2>Welcome to {profile.display_name || profile.username}&apos;s Profile</h2>
              <p>
                Thank you for your payment! You now have access to this exclusive content.
                This is where the profile owner can share their premium content, updates, 
                or whatever they&apos;d like to monetize through the X402 payment system.
              </p>
              
              <h3>What you get access to:</h3>
              <ul>
                <li>Exclusive content and updates</li>
                <li>Direct access to the creator</li>
                <li>Premium resources and materials</li>
                <li>Support for independent creators</li>
              </ul>
            </div>

            {/* Recent payments (transparency) */}
            {recentPayments.length > 0 && (
              <div className="mt-8 pt-8 border-t">
                <h3 className="text-lg font-semibold mb-4">Recent Support</h3>
                <div className="space-y-2">
                  {recentPayments.map((p: any, i: number) => (
                    <div key={i} className="flex justify-between items-center text-sm bg-gray-50 p-3 rounded">
                      <span>{p.amount} {p.currency}</span>
                      <span className="text-gray-500">
                        {p.verified_at ? new Date(p.verified_at).toLocaleString() : 'N/A'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // This should not be reached due to middleware, but just in case
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Payment Required</h1>
        <p className="text-gray-600">
          This content requires payment to access.
        </p>
      </div>
    </div>
  );
}