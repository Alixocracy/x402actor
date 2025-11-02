'use client';

import LoginForm from '@/components/auth/LoginForm';
import { PublicRoute } from '@/components/auth/ProtectedRoute';

export default function LoginPage() {
  return (
    <PublicRoute>
      <div className="min-h-screen relative overflow-hidden">
        {/* Enhanced Glassmorphism Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
          {/* Animated Background Orbs */}
          <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
          <div className="absolute bottom-0 right-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-6000"></div>
          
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
          <div className="text-2xl font-bold">
            <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              x402.actor
            </span>
          </div>
          <div className="text-white/60 text-sm">
            Sign in to your account
          </div>
        </nav>

        <div className="relative z-40 flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
            {/* Glass Login Container */}
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                  Welcome Back
                </h1>
                <p className="text-white/80">
                  Sign in to manage your AI-payable profiles
                </p>
              </div>
              
              <LoginForm />
            </div>
            
            {/* Glass Info Card */}
            <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
              <p className="text-white/70 text-sm mb-2">
                New to x402.actor?
              </p>
              <p className="text-white/60 text-xs">
                Create your profile at{' '}
                <span className="font-mono text-green-400">
                  x402.actor/your-username
                </span>
              </p>
            </div>
          </div>
        </div>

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
          .animation-delay-6000 { animation-delay: 6s; }
        `}</style>
      </div>
    </PublicRoute>
  );
}