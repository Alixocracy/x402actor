'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { ClientProfileService, ClientPaySettingsService } from '@/lib/database-client';
import { useRouter } from 'next/navigation';

// Network configurations (same as dashboard)
const NETWORKS = {
  solana: {
    name: 'Solana',
    icon: '◎',
    mainnet: {
      name: 'Mainnet Beta',
      rpcUrl: 'https://api.mainnet-beta.solana.com',
      currencies: {
        'SOL': {
          name: 'Solana',
          symbol: 'SOL',
          decimals: 9,
          mint: 'So11111111111111111111111111111111111111112'
        },
        'USDC': {
          name: 'USD Coin',
          symbol: 'USDC', 
          decimals: 6,
          mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
        }
      }
    },
    testnet: {
      name: 'Devnet',
      rpcUrl: 'https://api.devnet.solana.com',
      currencies: {
        'SOL': {
          name: 'Solana (Devnet)',
          symbol: 'SOL',
          decimals: 9,
          mint: 'So11111111111111111111111111111111111111112'
        },
        'USDC': {
          name: 'USD Coin (Devnet)',
          symbol: 'USDC',
          decimals: 6,
          mint: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'
        }
      }
    }
  },
  base: {
    name: 'Base',
    icon: '🔵',
    mainnet: {
      name: 'Base Mainnet',
      rpcUrl: 'https://mainnet.base.org',
      chainId: 8453,
      currencies: {
        'ETH': {
          name: 'Ethereum',
          symbol: 'ETH',
          decimals: 18,
          address: '0x0000000000000000000000000000000000000000'
        },
        'USDC': {
          name: 'USD Coin',
          symbol: 'USDC',
          decimals: 6,
          address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'
        }
      }
    },
    testnet: {
      name: 'Base Sepolia',
      rpcUrl: 'https://sepolia.base.org',
      chainId: 84532,
      currencies: {
        'ETH': {
          name: 'Ethereum (Testnet)',
          symbol: 'ETH',
          decimals: 18,
          address: '0x0000000000000000000000000000000000000000'
        },
        'USDC': {
          name: 'USD Coin (Testnet)',
          symbol: 'USDC',
          decimals: 6,
          address: '0x036CbD53842c5426634e7929541eC2318f3dCF7e'
        }
      }
    }
  }
};

export default function ProfileCreationForm() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    username: '',
    displayName: '',
    payTo: '',
    amount: '0.01',
    description: '',
    network: 'solana',
    testnet: false,
    currency: 'USDC'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      setError('You must be logged in to create a profile');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Validate username availability
      const isAvailable = await ClientProfileService.isUsernameAvailable(formData.username);
      
      if (!isAvailable) {
        setError('Username is already taken');
        setLoading(false);
        return;
      }

      // Create profile
      const { data: profile, error: profileError } = await ClientProfileService.create({
        user_id: user.id,
        username: formData.username,
        display_name: formData.displayName || undefined,
        avatar_url: undefined
      });

      if (profileError || !profile) {
        setError(profileError?.message || 'Failed to create profile');
        setLoading(false);
        return;
      }

      // Create pay settings
      const { error: payError } = await ClientPaySettingsService.upsert({
        profile_id: profile.id,
        network: formData.network,
        testnet: formData.testnet,
        currency: formData.currency,
        pay_to: formData.payTo,
        amount: parseFloat(formData.amount),
        description: formData.description || undefined,
        is_variable: false
      });

      if (payError) {
        setError(payError.message || 'Failed to create payment settings');
        setLoading(false);
        return;
      }

      setSuccess(true);
      
      // Redirect to dashboard after 3 seconds
      setTimeout(() => {
        router.push('/dashboard');
      }, 3000);

    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Profile creation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNetworkChange = (network: string) => {
    const networkConfig = NETWORKS[network as keyof typeof NETWORKS];
    const environmentConfig = formData.testnet ? networkConfig.testnet : networkConfig.mainnet;
    const currencies = Object.keys(environmentConfig.currencies);
    
    // Set default amounts based on network and currency
    let defaultAmount = '0.01';
    if (currencies.includes('USDC')) {
      defaultAmount = '0.01'; // $0.01 USDC
    } else if (network === 'solana' && currencies.includes('SOL')) {
      defaultAmount = '0.001'; // 0.001 SOL
    } else if (network === 'base' && currencies.includes('ETH')) {
      defaultAmount = '0.00001'; // 0.00001 ETH
    }
    
    setFormData(prev => ({
      ...prev,
      network,
      currency: currencies.includes('USDC') ? 'USDC' : currencies[0],
      amount: defaultAmount,
      payTo: '' // Clear address when changing networks
    }));
  };

  const handleEnvironmentChange = (isTestnet: boolean) => {
    const networkConfig = NETWORKS[formData.network as keyof typeof NETWORKS];
    const environmentConfig = isTestnet ? networkConfig.testnet : networkConfig.mainnet;
    const currencies = Object.keys(environmentConfig.currencies);
    
    // Set default amounts based on currency
    let defaultAmount = '0.01';
    if (currencies.includes('USDC')) {
      defaultAmount = '0.01'; // $0.01 USDC
    } else if (formData.network === 'solana' && currencies.includes('SOL')) {
      defaultAmount = '0.001'; // 0.001 SOL
    } else if (formData.network === 'base' && currencies.includes('ETH')) {
      defaultAmount = '0.00001'; // 0.00001 ETH
    }
    
    setFormData(prev => ({
      ...prev,
      testnet: isTestnet,
      currency: currencies.includes('USDC') ? 'USDC' : currencies[0],
      amount: defaultAmount
    }));
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="text-6xl mb-6">🎉</div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-3">
          Profile Created Successfully!
        </h3>
        <p className="text-white/80 mb-4">
          Your X402 profile is now live at:
        </p>
        <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-4 mb-6 mx-auto max-w-md">
          <p className="font-mono text-blue-300 text-lg">
            /{formData.username}
          </p>
          <p className="text-xs text-white/60 mt-2">
            {currentNetwork?.icon} {currentNetwork?.name} • {currentEnvironment?.name} • {formData.currency}
          </p>
        </div>
        
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={`/${formData.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-green-500 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg border border-white/20 font-semibold"
            >
              <span className="mr-2">👀</span>
              View Your Profile
            </a>
            <a
              href="/dashboard"
              className="backdrop-blur-md bg-white/10 text-white px-6 py-3 rounded-xl hover:bg-white/20 transition-all duration-300 border border-white/20 font-semibold"
            >
              <span className="mr-2">📊</span>
              Go to Dashboard
            </a>
          </div>
          
          <p className="text-white/50 text-sm mt-4">
            Automatically redirecting to dashboard in 3 seconds...
          </p>
        </div>
      </div>
    );
  }

  // Get current network configuration for dynamic content
  const currentNetwork = NETWORKS[formData.network as keyof typeof NETWORKS];
  const currentEnvironment = formData.testnet ? currentNetwork?.testnet : currentNetwork?.mainnet;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Username */}
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-white/90 mb-2">
          Username *
        </label>
        <div className="flex items-center">
          <span className="text-white/70 backdrop-blur-md bg-white/10 border border-r-0 border-white/20 px-3 py-2 rounded-l-xl">
            x402.actor/
          </span>
          <input
            type="text"
            name="username"
            id="username"
            required
            value={formData.username}
            onChange={handleInputChange}
            className="flex-1 backdrop-blur-md bg-white/10 border border-white/20 px-3 py-2 rounded-r-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/15"
            placeholder="your-username"
            pattern="[a-zA-Z0-9_-]+"
            minLength={3}
            maxLength={50}
          />
        </div>
        <p className="text-xs text-white/60 mt-1">
          3-50 characters, letters, numbers, hyphens and underscores only
        </p>
      </div>

      {/* Display Name */}
      <div>
        <label htmlFor="displayName" className="block text-sm font-medium text-white/90 mb-2">
          Display Name
        </label>
        <input
          type="text"
          name="displayName"
          id="displayName"
          value={formData.displayName}
          onChange={handleInputChange}
          className="w-full backdrop-blur-md bg-white/10 border border-white/20 px-3 py-2 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/15"
          placeholder="Your Name"
        />
      </div>

      {/* Payment Settings */}
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-6 mt-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <span className="mr-2">💰</span>
          Payment Settings
        </h3>
        
        {/* Network, Environment & Currency */}
        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div>
            <label htmlFor="network" className="block text-sm font-medium text-white/90 mb-2">
              Network *
            </label>
            <select
              name="network"
              id="network"
              required
              value={formData.network}
              onChange={(e) => handleNetworkChange(e.target.value)}
              className="w-full backdrop-blur-md bg-white/10 border border-white/20 px-3 py-2 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="solana">◎ Solana</option>
              <option value="base">🔵 Base</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="environment" className="block text-sm font-medium text-white/90 mb-2">
              Environment *
            </label>
            <select
              name="environment"
              id="environment"
              required
              value={formData.testnet ? 'testnet' : 'mainnet'}
              onChange={(e) => handleEnvironmentChange(e.target.value === 'testnet')}
              className="w-full backdrop-blur-md bg-white/10 border border-white/20 px-3 py-2 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="mainnet">
                {NETWORKS[formData.network as keyof typeof NETWORKS]?.mainnet.name}
              </option>
              <option value="testnet">
                {NETWORKS[formData.network as keyof typeof NETWORKS]?.testnet.name}
              </option>
            </select>
          </div>
          
          <div>
            <label htmlFor="currency" className="block text-sm font-medium text-white/90 mb-2">
              Currency *
            </label>
            <select
              name="currency"
              id="currency"
              required
              value={formData.currency}
              onChange={handleInputChange}
              className="w-full backdrop-blur-md bg-white/10 border border-white/20 px-3 py-2 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {(() => {
                const networkConfig = NETWORKS[formData.network as keyof typeof NETWORKS];
                const environmentConfig = formData.testnet ? networkConfig?.testnet : networkConfig?.mainnet;
                const currencies = environmentConfig ? Object.keys(environmentConfig.currencies) : [];
                
                return currencies.map(currency => {
                  const currencyInfo = environmentConfig?.currencies[currency as keyof typeof environmentConfig.currencies];
                  return (
                    <option key={currency} value={currency}>
                      {currency} - {currencyInfo?.name}
                    </option>
                  );
                });
              })()}
            </select>
          </div>
        </div>

        {/* Pay To Address */}
        <div className="mb-4">
          <label htmlFor="payTo" className="block text-sm font-medium text-white/90 mb-2">
            Wallet Address *
          </label>
          <input
            type="text"
            name="payTo"
            id="payTo"
            required
            value={formData.payTo}
            onChange={handleInputChange}
            className="w-full backdrop-blur-md bg-white/10 border border-white/20 px-3 py-2 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/15 font-mono text-sm"
            placeholder={
              formData.network === 'solana' 
                ? "Your Solana wallet address (44 characters)" 
                : "Your Base/Ethereum wallet address (0x...)"
            }
          />
          <p className="text-xs text-white/60 mt-1">
            {formData.network === 'solana' 
              ? "Example: 9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM"
              : "Example: 0x742d35Cc6635C0532925a3b8D2440942deDCB9dC"
            }
          </p>
          <p className="text-xs mt-1 font-medium">
            {formData.testnet 
              ? <span className="text-yellow-400">⚠️ Using {currentEnvironment?.name} - for testing only</span>
              : <span className="text-green-400">✅ Using {currentEnvironment?.name} - real payments</span>
            }
          </p>
        </div>

        {/* Amount */}
        <div className="mb-4">
          <label htmlFor="amount" className="block text-sm font-medium text-white/90 mb-2">
            Price *
          </label>
          <div className="flex items-center">
            <input
              type="number"
              name="amount"
              id="amount"
              required
              min="0"
              step={formData.currency === 'USDC' ? '0.01' : formData.currency === 'SOL' ? '0.001' : '0.00001'}
              value={formData.amount}
              onChange={handleInputChange}
              className="flex-1 backdrop-blur-md bg-white/10 border border-white/20 px-3 py-2 rounded-l-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/15"
            />
            <span className="text-white backdrop-blur-md bg-white/10 border border-l-0 border-white/20 px-3 py-2 rounded-r-xl">
              {formData.currency}
            </span>
          </div>
          <p className="text-xs text-white/60 mt-1">
            {formData.currency === 'USDC' && 'Recommended: $0.01 - $1.00 (perfect for micropayments)'}
            {formData.currency === 'SOL' && 'Recommended: 0.001 - 0.1 SOL'}
            {formData.currency === 'ETH' && 'Recommended: 0.00001 - 0.001 ETH'}
          </p>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-white/90 mb-2">
            Payment Description
          </label>
          <textarea
            name="description"
            id="description"
            rows={3}
            value={formData.description}
            onChange={handleInputChange}
            className="w-full backdrop-blur-md bg-white/10 border border-white/20 px-3 py-2 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/15 resize-none"
            placeholder="What are visitors paying for? (e.g., 'Access premium content')"
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="backdrop-blur-md bg-red-500/20 border border-red-400/30 text-red-200 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6 rounded-xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] shadow-lg border border-white/20 font-semibold text-lg"
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Creating Profile...
          </span>
        ) : (
          <span className="flex items-center justify-center">
            <span className="mr-2">🚀</span>
            Create X402 Profile
          </span>
        )}
      </button>
    </form>
  );
}