'use client';

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="flex justify-between items-center p-6">
        <div className="text-2xl font-bold text-gray-900">
          X402.Actor
        </div>
        <div className="space-x-4">
          <Link
            href="/sdk-demo"
            className="text-gray-700 hover:text-gray-900 px-4 py-2 transition-colors"
          >
            SDK Demo
          </Link>
          {loading ? (
            <div className="animate-pulse bg-gray-200 h-8 w-20 rounded"></div>
          ) : user ? (
            <Link
              href="/dashboard"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Dashboard
            </Link>
          ) : (
            <div className="space-x-2">
              <Link
                href="/auth/login"
                className="text-gray-700 hover:text-gray-900 px-4 py-2 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth/login"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Create Your{" "}
          <span className="text-blue-600">X402 Payable</span>{" "}
          Profile Page
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Get paid for your content with HTTP 402 Payment Required. 
          Each visitor pays before accessing your profile page using Solana/USDC.
        </p>

        <div className="space-y-4 mb-12">
          <div className="bg-gray-900 text-green-400 p-4 rounded-md font-mono text-left max-w-md mx-auto">
            <div className="text-gray-400"># First request</div>
            <div>GET https://x402.actor/alice</div>
            <div className="text-red-400">❌ 402 Payment Required</div>
            <div className="mt-2 text-gray-400"># After payment</div>
            <div>GET https://x402.actor/alice</div>
            <div className="text-green-400">✅ 200 OK</div>
          </div>
        </div>

        <div className="space-x-4">
          <Link
            href="/auth/login"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Create Your Profile
          </Link>
          
          <Link
            href="/docs"
            className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Learn More
          </Link>
        </div>

        {/* Features */}
        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="text-3xl mb-4">💰</div>
            <h3 className="text-lg font-semibold mb-2">Get Paid</h3>
            <p className="text-gray-600">
              Monetize your content with automatic X402 payments via Solana/USDC
            </p>
          </div>
          
          <div className="text-center p-6">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="text-lg font-semibold mb-2">Fast & Secure</h3>
            <p className="text-gray-600">
              Built on Solana for instant, low-cost payments with cryptographic verification
            </p>
          </div>
          
          <div className="text-center p-6">
            <div className="text-3xl mb-4">🔧</div>
            <h3 className="text-lg font-semibold mb-2">Easy Setup</h3>
            <p className="text-gray-600">
              Create your payable profile in minutes with our simple dashboard
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}