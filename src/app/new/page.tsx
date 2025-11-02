import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import ProfileCreationForm from '@/components/profile/ProfileCreationForm';

export default function NewProfilePage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-xl font-semibold text-gray-900">
                Create Your X402 Profile
              </h1>
              <a
                href="/dashboard"
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back to Dashboard
              </a>
            </div>
          </div>
        </nav>

        {/* Main content */}
        <main className="max-w-2xl mx-auto py-8 px-4">
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Create Your Payable Profile
              </h2>
              <p className="text-gray-600">
                Set up your X402 profile page where visitors pay to access your content.
              </p>
            </div>

            <ProfileCreationForm />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}