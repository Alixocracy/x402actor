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
      <main className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            The Future of{" "}
            <span className="text-blue-600">Content Monetization</span>{" "}
            is Here
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            X402.Actor brings the HTTP 402 Payment Required standard to life. Create payable profile pages, 
            monetize your content with micropayments, and build the future of web commerce with Solana/USDC.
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
              href="/sdk-demo"
              className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Try Demo
            </Link>
          </div>
        </div>

        {/* Value Propositions */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why X402.Actor?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-white rounded-lg shadow-md">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-xl font-semibold mb-3">Instant Monetization</h3>
              <p className="text-gray-600">
                Turn any web page into a revenue stream. Set your price in USDC and start earning immediately 
                with every page view.
              </p>
            </div>
            
            <div className="text-center p-6 bg-white rounded-lg shadow-md">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-3">Lightning Fast</h3>
              <p className="text-gray-600">
                Built on Solana for sub-second payments with fees under $0.01. No waiting, no friction, 
                just instant access to paid content.
              </p>
            </div>
            
            <div className="text-center p-6 bg-white rounded-lg shadow-md">
              <div className="text-4xl mb-4">🌐</div>
              <h3 className="text-xl font-semibold mb-3">Web Standard</h3>
              <p className="text-gray-600">
                Uses the official HTTP 402 Payment Required standard. Compatible with any browser, 
                framework, or platform.
              </p>
            </div>
          </div>
        </div>

        {/* Use Cases */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Perfect For
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-8 rounded-lg">
              <h3 className="text-xl font-semibold mb-4 text-gray-900">Content Creators</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Premium articles and tutorials</li>
                <li>• Exclusive photos and artwork</li>
                <li>• Private newsletters and updates</li>
                <li>• Behind-the-scenes content</li>
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-8 rounded-lg">
              <h3 className="text-xl font-semibold mb-4 text-gray-900">Developers & APIs</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• API endpoints with usage-based pricing</li>
                <li>• Premium documentation access</li>
                <li>• Code repositories and tools</li>
                <li>• Development services and consulting</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Powerful Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-4">
              <div className="text-3xl mb-3">🔧</div>
              <h4 className="font-semibold mb-2">Easy Setup</h4>
              <p className="text-sm text-gray-600">Create your profile in under 5 minutes</p>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl mb-3">📊</div>
              <h4 className="font-semibold mb-2">Analytics</h4>
              <p className="text-sm text-gray-600">Track payments and visitor metrics</p>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl mb-3">🛠️</div>
              <h4 className="font-semibold mb-2">Developer SDK</h4>
              <p className="text-sm text-gray-600">TypeScript SDK for easy integration</p>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl mb-3">🔒</div>
              <h4 className="font-semibold mb-2">Secure</h4>
              <p className="text-sm text-gray-600">Cryptographic payment verification</p>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Simple, Transparent Pricing
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white p-8 rounded-lg shadow-md border-2 border-gray-200">
              <h3 className="text-xl font-semibold mb-4">Starter</h3>
              <div className="text-3xl font-bold mb-4">Free</div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  One payable profile
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Basic analytics
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  X402 payments
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Community support
                </li>
              </ul>
              <Link
                href="/auth/login"
                className="w-full block text-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Get Started
              </Link>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md border-2 border-blue-500 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-4 py-1 rounded-full text-sm">
                Most Popular
              </div>
              <h3 className="text-xl font-semibold mb-4">Pro</h3>
              <div className="text-3xl font-bold mb-4">$10<span className="text-lg text-gray-600">/mo</span></div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Unlimited profiles
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Advanced analytics
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Custom domains
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Priority support
                </li>
              </ul>
              <Link
                href="/auth/login"
                className="w-full block text-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Upgrade to Pro
              </Link>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md border-2 border-gray-200">
              <h3 className="text-xl font-semibold mb-4">Enterprise</h3>
              <div className="text-3xl font-bold mb-4">Custom</div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  White-label solution
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  API integrations
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Dedicated support
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Custom features
                </li>
              </ul>
              <Link
                href="/contact"
                className="w-full block text-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-16 px-8 rounded-lg">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Monetize Your Content?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join the future of web payments. Create your X402 profile in minutes.
          </p>
          <div className="space-x-4">
            <Link
              href="/auth/login"
              className="inline-flex items-center px-8 py-4 border-2 border-white text-lg font-medium rounded-md text-blue-600 bg-white hover:bg-gray-100 transition-colors"
            >
              Start Building
            </Link>
            <Link
              href="/sdk-demo"
              className="inline-flex items-center px-8 py-4 border-2 border-white text-lg font-medium rounded-md text-white hover:bg-white hover:text-blue-600 transition-colors"
            >
              View Demo
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}