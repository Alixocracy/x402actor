'use client';

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Glassmorphism Background */}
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

      {/* Glass Navigation */}
      <nav className="relative z-50 flex justify-between items-center p-6 backdrop-blur-md bg-white/5 border-b border-white/10">
        <div className="text-2xl font-bold text-white">
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            X402.Actor
          </span>
        </div>
        <div className="flex items-center space-x-6">
          <Link
            href="/sdk-demo"
            className="text-white/80 hover:text-white px-4 py-2 transition-all duration-300 hover:bg-white/10 rounded-lg backdrop-blur-sm"
          >
            SDK Demo
          </Link>
          {loading ? (
            <div className="animate-pulse bg-white/20 h-8 w-20 rounded-lg backdrop-blur-sm"></div>
          ) : user ? (
            <Link
              href="/dashboard"
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2.5 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 backdrop-blur-sm border border-white/20"
            >
              Dashboard
            </Link>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                href="/auth/login"
                className="text-white/80 hover:text-white px-4 py-2 transition-all duration-300 hover:bg-white/10 rounded-lg"
              >
                Sign In
              </Link>
              <Link
                href="/auth/login"
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2.5 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 backdrop-blur-sm border border-white/20"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-40 flex flex-col items-center justify-center min-h-screen px-6 text-center">
        {/* Hero Glass Container */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-12 max-w-4xl mx-auto shadow-2xl">
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-white/20 mb-6">
              <span className="text-sm font-medium text-white/90">🚀 The Future of Web Payments</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              <span className="text-white">Monetize</span>{" "}
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Any Web Page
              </span>{" "}
              <span className="text-white">Instantly</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-3xl mx-auto leading-relaxed">
              Transform your content into revenue streams with <span className="text-blue-400 font-semibold">HTTP 402</span> payments.
              <br />Built on Solana for lightning-fast micropayments under $0.01.
            </p>
          </div>

          {/* Code Demo Glass Card */}
          <div className="backdrop-blur-lg bg-black/40 border border-white/10 rounded-2xl p-6 mb-12 max-w-lg mx-auto">
            <div className="text-left font-mono text-sm space-y-2">
              <div className="text-gray-400"># Request protected content</div>
              <div className="text-blue-300">GET https://x402.actor/alice</div>
              <div className="text-red-400 flex items-center">
                <span className="mr-2">❌</span>
                <span>402 Payment Required</span>
              </div>
              <div className="mt-3 text-gray-400"># After micropayment</div>
              <div className="text-blue-300">GET https://x402.actor/alice</div>
              <div className="text-green-400 flex items-center">
                <span className="mr-2">✅</span>
                <span>200 OK - Content unlocked!</span>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/auth/login"
              className="group relative inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl border border-white/20"
            >
              <span className="mr-2">🚀</span>
              Create Your Profile
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400 to-purple-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            </Link>
            
            <Link
              href="/sdk-demo"
              className="group inline-flex items-center px-8 py-4 backdrop-blur-md bg-white/10 text-white font-semibold rounded-xl border border-white/30 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
            >
              <span className="mr-2">⚡</span>
              Try Live Demo
            </Link>
          </div>
        </div>

        {/* Floating Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-4xl mx-auto">
          <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">$0.01</div>
            <div className="text-white/70">Average Fee</div>
          </div>
          <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">&lt;1s</div>
            <div className="text-white/70">Payment Time</div>
          </div>
          <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">100%</div>
            <div className="text-white/70">Your Revenue</div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="relative z-40 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Why Choose <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">X402.Actor</span>?
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto">
              The most advanced platform for web-based micropayments and content monetization.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">💰</div>
              <h3 className="text-2xl font-semibold text-white mb-4">Instant Revenue</h3>
              <p className="text-white/70 leading-relaxed">
                Turn any web page into a revenue stream. Set your price in USDC and start earning immediately with every verified payment.
              </p>
            </div>
            
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">⚡</div>
              <h3 className="text-2xl font-semibold text-white mb-4">Lightning Speed</h3>
              <p className="text-white/70 leading-relaxed">
                Built on Solana for sub-second payments with fees under $0.01. No waiting, no friction, just instant content access.
              </p>
            </div>
            
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">🌐</div>
              <h3 className="text-2xl font-semibold text-white mb-4">Web Standard</h3>
              <p className="text-white/70 leading-relaxed">
                Uses the official HTTP 402 Payment Required standard. Compatible with any browser, framework, or platform.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-40 py-12 px-6 border-t border-white/10">
        <div className="max-w-6xl mx-auto text-center">
          <div className="text-2xl font-bold mb-4">
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              X402.Actor
            </span>
          </div>
          <p className="text-white/60 mb-6">Powering the future of web payments</p>
          <div className="flex justify-center space-x-8">
            <Link href="/docs" className="text-white/70 hover:text-white transition-colors">
              Documentation
            </Link>
            <Link href="/sdk-demo" className="text-white/70 hover:text-white transition-colors">
              SDK Demo
            </Link>
            <Link href="https://x402.org" target="_blank" className="text-white/70 hover:text-white transition-colors">
              X402 Standard
            </Link>
          </div>
        </div>
      </footer>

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
  );
}