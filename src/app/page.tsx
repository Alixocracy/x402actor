'use client';

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Enhanced Glassmorphism Background with AI Motion */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Animated Background Orbs representing AI transactions */}
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-0 right-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-6000"></div>
        
        {/* Floating AI Actors Animation */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-8 h-8 bg-green-400 rounded-full opacity-30 animate-float-ai"></div>
          <div className="absolute top-40 right-20 w-6 h-6 bg-blue-400 rounded-full opacity-40 animate-float-ai animation-delay-1000"></div>
          <div className="absolute bottom-40 left-1/4 w-10 h-10 bg-purple-400 rounded-full opacity-25 animate-float-ai animation-delay-3000"></div>
          <div className="absolute top-60 right-1/3 w-7 h-7 bg-yellow-400 rounded-full opacity-35 animate-float-ai animation-delay-5000"></div>
        </div>
        
        {/* Solana Transaction Lines */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-green-400 to-transparent animate-pulse-slow"></div>
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent animate-pulse-slow animation-delay-2000"></div>
          <div className="absolute top-3/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-400 to-transparent animate-pulse-slow animation-delay-4000"></div>
        </div>
        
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
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-12 max-w-5xl mx-auto shadow-2xl">
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-green-500/20 to-blue-500/20 border border-white/20 mb-6">
              <span className="text-sm font-medium text-white/90">🤖 AI-Payable Web</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Get Paid by AI.
              </span>{" "}
              <span className="text-white">Anywhere on the Web.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-white/80 mb-12 max-w-4xl mx-auto leading-relaxed">
              x402.actor turns your profile into an AI-payable wallet — so agents, bots, and digital assistants 
              can tip, buy, or donate to you directly across social networks, blogs, and websites.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link
              href="/auth/login"
              className="group relative inline-flex items-center px-8 py-4 bg-gradient-to-r from-green-500 to-blue-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl border border-white/20"
            >
              <span className="mr-2">🚀</span>
              Create Your Page →
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-400 to-blue-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            </Link>
            
            <Link
              href="/sdk-demo"
              className="group inline-flex items-center px-8 py-4 backdrop-blur-md bg-white/10 text-white font-semibold rounded-xl border border-white/30 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
            >
              <span className="mr-2">👀</span>
              See How It Works
            </Link>
          </div>

          {/* AI Payment Demo */}
          <div className="backdrop-blur-lg bg-black/40 border border-white/10 rounded-2xl p-6 max-w-2xl mx-auto">
            <div className="text-left font-mono text-sm space-y-2">
              <div className="text-gray-400 flex items-center">
                <span className="mr-2">🤖</span>
                # AI Agent discovers your profile
              </div>
              <div className="text-blue-300">GET x402.actor/username</div>
              <div className="text-yellow-400 flex items-center">
                <span className="mr-2">💰</span>
                <span>X402: Payment Required - 0.1 SOL</span>
              </div>
              <div className="mt-3 text-gray-400 flex items-center">
                <span className="mr-2">⚡</span>
                # AI pays instantly via Solana
              </div>
              <div className="text-green-400 flex items-center">
                <span className="mr-2">✅</span>
                <span>Payment verified - Content accessed!</span>
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* Value Propositions Section */}
      <section className="relative z-40 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              🪙 Value Proposition
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Block 1 */}
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">🎯</div>
              <h3 className="text-xl font-semibold text-white mb-4">The World's First AI-Friendly Tip Jar</h3>
              <p className="text-white/70 leading-relaxed">
                Your x402.actor/username page is a universal payment endpoint.
                AI agents can discover it, understand it, and pay you through the X402 standard — the same protocol powering the new agentic web.
              </p>
            </div>
            
            {/* Block 2 */}
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">🌐</div>
              <h3 className="text-xl font-semibold text-white mb-4">Works Everywhere</h3>
              <p className="text-white/70 leading-relaxed">
                Add your link to your Twitter bio, YouTube description, Substack footer, or any AI-generated content.
                When an intelligent agent reads it, it knows exactly how to pay you — no logins, no middlemen, instant settlement on Solana.
              </p>
            </div>
            
            {/* Block 3 */}
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">🎨</div>
              <h3 className="text-xl font-semibold text-white mb-4">Designed for Creators</h3>
              <p className="text-white/70 leading-relaxed">
                No crypto jargon, no complex setup.
                Just connect your Solana wallet, set your amount, and share your link.
                You can even get paid by the next generation of AI agents running on OpenAI, Anthropic, or n8n flows.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative z-40 py-20 px-6 bg-black/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              ⚡ How It Works
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 text-center">
              <div className="text-3xl mb-4">1️⃣</div>
              <h3 className="text-lg font-semibold text-white mb-3">Create your page</h3>
              <p className="text-white/70 text-sm">Choose a username and link your Solana wallet.</p>
            </div>
            
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 text-center">
              <div className="text-3xl mb-4">2️⃣</div>
              <h3 className="text-lg font-semibold text-white mb-3">Set your price</h3>
              <p className="text-white/70 text-sm">A tip, donation, or "buy me a coffee" amount.</p>
            </div>
            
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 text-center">
              <div className="text-3xl mb-4">3️⃣</div>
              <h3 className="text-lg font-semibold text-white mb-3">Share your link</h3>
              <p className="text-white/70 text-sm">Add it anywhere on the web.</p>
            </div>
            
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 text-center">
              <div className="text-3xl mb-4">4️⃣</div>
              <h3 className="text-lg font-semibold text-white mb-3">Get paid</h3>
              <p className="text-white/70 text-sm">Automatically when AI agents or humans use your link.</p>
            </div>
          </div>

          <div className="text-center mt-12">
            <p className="text-white/80 italic">
              (Every payment is verified through our PayAI facilitator and settled instantly on-chain.)
            </p>
          </div>
        </div>
      </section>

      {/* Why It Matters Section */}
      <section className="relative z-40 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-8">
            🧠 Why It Matters
          </h2>
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-12">
            <p className="text-xl text-white/90 leading-relaxed mb-6">
              The internet is changing fast.
            </p>
            <p className="text-lg text-white/80 leading-relaxed mb-6">
              AI agents are reading, writing, and buying — but most creators still have no way to get paid by them.
            </p>
            <p className="text-lg text-white/80 leading-relaxed mb-6">
              x402.actor fixes that. It's the missing link between human creativity and the agentic economy.
            </p>
            <p className="text-xl font-semibold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              When AI consumes your content, it should also pay for it.
            </p>
          </div>
        </div>
      </section>

      {/* Coming Soon Section */}
      <section className="relative z-40 py-20 px-6 bg-black/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              🌟 Coming Soon
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">🎨</div>
              <h3 className="text-lg font-semibold text-white mb-4">Collectible NFTs</h3>
              <p className="text-white/70 leading-relaxed">
                Mint each payment as a collectible NFT — proof of every AI interaction.
              </p>
            </div>
            
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">📊</div>
              <h3 className="text-lg font-semibold text-white mb-4">Agentic Analytics</h3>
              <p className="text-white/70 leading-relaxed">
                Track your agentic reach — see which bots or platforms are paying you.
              </p>
            </div>
            
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 group">
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">�</div>
              <h3 className="text-lg font-semibold text-white mb-4">On-Chain Identity</h3>
              <p className="text-white/70 leading-relaxed">
                Build your on-chain reputation with your personal DID (did:web:x402.actor/username).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-40 py-12 px-6 border-t border-white/10">
        <div className="max-w-6xl mx-auto text-center">
          <div className="text-2xl font-bold mb-4">
            <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              x402.actor
            </span>
          </div>
          <p className="text-lg font-medium text-white/80 mb-6">
            🖋 Where AI Pays Humans.
          </p>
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
        
        @keyframes float-ai {
          0% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          25% { transform: translateY(-20px) translateX(10px) rotate(90deg); }
          50% { transform: translateY(-10px) translateX(-15px) rotate(180deg); }
          75% { transform: translateY(-25px) translateX(5px) rotate(270deg); }
          100% { transform: translateY(0px) translateX(0px) rotate(360deg); }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.6; }
        }
        
        .animate-blob { animation: blob 7s infinite; }
        .animate-float-ai { animation: float-ai 8s infinite ease-in-out; }
        .animate-pulse-slow { animation: pulse-slow 4s infinite; }
        .animation-delay-1000 { animation-delay: 1s; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-3000 { animation-delay: 3s; }
        .animation-delay-4000 { animation-delay: 4s; }
        .animation-delay-5000 { animation-delay: 5s; }
        .animation-delay-6000 { animation-delay: 6s; }
      `}</style>
    </div>
  );
}