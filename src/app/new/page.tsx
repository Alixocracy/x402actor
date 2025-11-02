'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import ProfileCreationForm from '@/components/profile/ProfileCreationForm';

export default function NewProfilePage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen relative overflow-hidden">
        {/* Glassmorphism Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
          {/* Animated Background Orbs */}
          <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-green-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
          
          {/* Grid Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="h-full w-full" style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
              backgroundSize: '50px 50px'
            }}></div>
          </div>
        </div>

        {/* Enhanced Glass Navigation */}
        <nav className="relative z-50 flex justify-between items-center p-6 backdrop-blur-xl bg-white/10 border-b border-white/20 shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="text-2xl font-bold">
              <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                x402.actor
              </span>
            </div>
            <div className="text-white/40">•</div>
            <span className="text-white/80 text-lg">New Profile</span>
          </div>
          <a
            href="/dashboard"
            className="group flex items-center text-white/80 hover:text-white px-4 py-2 transition-all duration-300 hover:bg-white/10 rounded-lg backdrop-blur-sm border border-white/10"
          >
            <svg className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Dashboard
          </a>
        </nav>

        {/* Main content */}
        <main className="relative z-10 max-w-3xl mx-auto py-8 px-6">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-3">
                Create Your Payable Profile
              </h2>
              <p className="text-white/80 text-lg">
                Set up your X402 profile page where visitors pay to access your content with lightning-fast Solana or Base payments.
              </p>
            </div>

            <ProfileCreationForm />
          </div>
        </main>

        <style jsx>{`
          @keyframes blob {
            0% { transform: translate(0px, 0px) scale(1); }
            33% { transform: translate(30px, -50px) scale(1.1); }
            66% { transform: translate(-20px, 20px) scale(0.9); }
            100% { transform: translate(0px, 0px) scale(1); }
          }
          .animate-blob { animation: blob 7s infinite; }
          .animation-delay-2000 { animation-delay: 2s; }
          .animation-delay-4000 { animation-delay: 4s; }
        `}</style>
      </div>
    </ProtectedRoute>
  );
}
