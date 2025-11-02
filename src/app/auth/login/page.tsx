import LoginForm from '@/components/auth/LoginForm';
import { PublicRoute } from '@/components/auth/ProtectedRoute';

export default function LoginPage() {
  return (
    <PublicRoute>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              X402.Actor
            </h1>
            <p className="text-gray-600">
              Create your payable profile page
            </p>
          </div>
          
          <LoginForm />
          
          <div className="text-center text-sm text-gray-500">
            <p>
              Sign up to create your profile at{' '}
              <span className="font-mono text-blue-600">
                https://x402.actor/your-username
              </span>
            </p>
          </div>
        </div>
      </div>
    </PublicRoute>
  );
}