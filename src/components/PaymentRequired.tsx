import { X402AcceptanceDetails } from '@/types/index';

interface PaymentRequiredProps {
  acceptance: X402AcceptanceDetails;
  username: string;
  profileName?: string;
}

export default function PaymentRequired({ acceptance, username, profileName }: PaymentRequiredProps) {
  const displayName = profileName || username;
  
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Payment Required - {displayName}</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          body { font-family: 'Inter', sans-serif; }
        `}</style>
      </head>
      <body className="bg-gradient-to-br from-blue-50 via-white to-purple-50 min-h-screen">
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            {/* Main Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8 text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">Payment Required</h1>
                <p className="text-blue-100 text-sm">Protected Content</p>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="text-center mb-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">
                    Access {displayName}'s Content
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {acceptance.description}
                  </p>
                </div>

                {/* Payment Details */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">Amount Required</span>
                    <span className="text-lg font-bold text-gray-900">
                      {acceptance.amount} {acceptance.currency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-600">Network</span>
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {acceptance.network}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Payment Address</span>
                    <span className="text-sm font-mono text-gray-900 bg-white px-2 py-1 rounded border">
                      {acceptance.payTo.slice(0, 8)}...{acceptance.payTo.slice(-6)}
                    </span>
                  </div>
                </div>

                {/* Payment Button */}
                <button
                  onClick={() => window.location.href = '/sdk-demo'}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-blue-700 hover:to-purple-700 transform hover:scale-[1.02] transition-all duration-200 shadow-lg"
                >
                  Pay Now
                </button>

                {/* Additional Info */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500 text-center mb-2">
                    This content is protected by X402 Payment Required
                  </p>
                  <div className="flex justify-center space-x-4 text-xs text-gray-400">
                    <a href="/.well-known/x402" className="hover:text-blue-600 transition-colors">
                      Payment Info
                    </a>
                    <span>•</span>
                    <a href="https://x402.org" className="hover:text-blue-600 transition-colors">
                      About X402
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Elements */}
            <div className="absolute top-10 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
          </div>
        </div>
      </body>
    </html>
  );
}