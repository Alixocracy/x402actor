import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-gray-300 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Page Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            The page you're looking for doesn't exist or may have been moved.
          </p>
        </div>
        
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
          >
            Go Home
          </Link>
          
          <div className="text-sm text-gray-500">
            <p>Looking for a profile? Try:</p>
            <ul className="mt-2 space-y-1">
              <li>
                <Link href="/new" className="text-blue-600 hover:underline">
                  Create a new profile
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-blue-600 hover:underline">
                  Go to dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}