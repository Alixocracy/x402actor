'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { ClientProfileService, ClientPaySettingsService } from '@/lib/database-client';
import Link from 'next/link';

interface Profile {
  id: string;
  user_id: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  created_at: string;
}

interface PaySettings {
  id: string;
  profile_id: string;
  network: string;
  testnet: boolean;
  currency: string;
  pay_to: string;
  amount: number;
  description?: string;
  is_variable: boolean;
}

interface ProfileWithPaySettings extends Profile {
  paySettings?: PaySettings;
}

// Network configurations with proper addresses and tokens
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
          mint: 'So11111111111111111111111111111111111111112' // Wrapped SOL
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
          mint: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU' // Devnet USDC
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
          address: '0x0000000000000000000000000000000000000000' // Native ETH
        },
        'USDC': {
          name: 'USD Coin',
          symbol: 'USDC',
          decimals: 6,
          address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' // Base USDC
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
          address: '0x036CbD53842c5426634e7929541eC2318f3dCF7e' // Base Sepolia USDC
        }
      }
    }
  }
};

export default function DashboardContent() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<ProfileWithPaySettings[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [editingPaySettings, setEditingPaySettings] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    display_name: '',
    username: ''
  });
  const [paySettingsForm, setPaySettingsForm] = useState({
    network: 'solana',
    testnet: false,
    currency: 'USDC',
    pay_to: '',
    amount: 0.01,
    description: '',
    is_variable: false
  });

  // Load user profiles
  useEffect(() => {
    if (user) {
      loadProfiles();
    }
  }, [user]);

  const loadProfiles = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Load profiles
      const response = await fetch(`/api/profiles?user_id=${user.id}`);
      const data = await response.json();
      
      if (response.ok) {
        // Load payment settings for each profile
        const profilesWithPaySettings = await Promise.all(
          data.map(async (profile: Profile) => {
            try {
              const payResponse = await fetch(`/api/pay-settings?profile_id=${profile.id}`);
              const payData = await payResponse.json();
              return {
                ...profile,
                paySettings: payResponse.ok ? payData : null
              };
            } catch (error) {
              return { ...profile, paySettings: null };
            }
          })
        );
        setProfiles(profilesWithPaySettings);
      } else {
        console.error('Failed to load profiles:', data.error);
      }
    } catch (error) {
      console.error('Error loading profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (profile: Profile) => {
    setEditingProfile(profile);
    setEditForm({
      display_name: profile.display_name || '',
      username: profile.username
    });
  };

  const saveProfile = async () => {
    if (!editingProfile) return;
    
    try {
      const { data, error } = await ClientProfileService.update(editingProfile.id, {
        display_name: editForm.display_name,
        username: editForm.username
      });
      
      if (error) {
        alert('Failed to update profile: ' + error.message);
        return;
      }
      
      // Update local state
      setProfiles(profiles.map(p => 
        p.id === editingProfile.id 
          ? { ...p, display_name: editForm.display_name, username: editForm.username }
          : p
      ));
      
      setEditingProfile(null);
    } catch (error) {
      alert('Error updating profile: ' + error);
    }
  };

  const cancelEditing = () => {
    setEditingProfile(null);
    setEditForm({ display_name: '', username: '' });
  };

  const startEditingPaySettings = (profile: ProfileWithPaySettings) => {
    setEditingPaySettings(profile.id);
    if (profile.paySettings) {
      setPaySettingsForm({
        network: profile.paySettings.network,
        testnet: profile.paySettings.testnet || false,
        currency: profile.paySettings.currency,
        pay_to: profile.paySettings.pay_to,
        amount: profile.paySettings.amount,
        description: profile.paySettings.description || '',
        is_variable: profile.paySettings.is_variable
      });
    } else {
      setPaySettingsForm({
        network: 'solana',
        testnet: false,
        currency: 'USDC',
        pay_to: '',
        amount: 0.01,
        description: '',
        is_variable: false
      });
    }
  };

  const savePaySettings = async (profileId: string) => {
    try {
      const response = await fetch('/api/pay-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile_id: profileId,
          ...paySettingsForm
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Update local state
        setProfiles(profiles.map(p => 
          p.id === profileId 
            ? { ...p, paySettings: data }
            : p
        ));
        setEditingPaySettings(null);
      } else {
        alert('Failed to save payment settings: ' + data.error);
      }
    } catch (error) {
      alert('Error saving payment settings: ' + error);
    }
  };

  const cancelPaySettingsEditing = () => {
    setEditingPaySettings(null);
  };

  const handleNetworkChange = (network: string) => {
    const networkConfig = NETWORKS[network as keyof typeof NETWORKS];
    const environmentConfig = paySettingsForm.testnet ? networkConfig.testnet : networkConfig.mainnet;
    const currencies = Object.keys(environmentConfig.currencies);
    
    // Set default amounts based on network and currency
    let defaultAmount = 0.01;
    if (currencies.includes('USDC')) {
      defaultAmount = 0.01; // $0.01 USDC
    } else if (network === 'solana' && currencies.includes('SOL')) {
      defaultAmount = 0.001; // 0.001 SOL
    } else if (network === 'base' && currencies.includes('ETH')) {
      defaultAmount = 0.00001; // 0.00001 ETH
    }
    
    setPaySettingsForm({
      ...paySettingsForm,
      network,
      currency: currencies.includes('USDC') ? 'USDC' : currencies[0], // Prefer USDC if available
      amount: defaultAmount,
      pay_to: '' // Clear address when changing networks
    });
  };

  const handleEnvironmentChange = (isTestnet: boolean) => {
    const networkConfig = NETWORKS[paySettingsForm.network as keyof typeof NETWORKS];
    const environmentConfig = isTestnet ? networkConfig.testnet : networkConfig.mainnet;
    const currencies = Object.keys(environmentConfig.currencies);
    
    // Set default amounts based on currency
    let defaultAmount = 0.01;
    if (currencies.includes('USDC')) {
      defaultAmount = 0.01; // $0.01 USDC
    } else if (paySettingsForm.network === 'solana' && currencies.includes('SOL')) {
      defaultAmount = 0.001; // 0.001 SOL
    } else if (paySettingsForm.network === 'base' && currencies.includes('ETH')) {
      defaultAmount = 0.00001; // 0.00001 ETH
    }
    
    setPaySettingsForm({
      ...paySettingsForm,
      testnet: isTestnet,
      currency: currencies.includes('USDC') ? 'USDC' : currencies[0], // Prefer USDC if available
      amount: defaultAmount
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="flex justify-center items-center h-screen">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto"></div>
            <p className="text-white/80 mt-4">Loading your profiles...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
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

      <div className="relative z-10 space-y-8 p-6">
        {/* Header */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
                Your X402 Profiles
              </h2>
              <p className="text-white/80">Manage your monetized profile pages with lightning-fast payments</p>
            </div>
            <Link
              href="/new"
              className="group bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg border border-white/20 font-semibold"
            >
              <span className="mr-2">✨</span>
              Create New Profile
            </Link>
          </div>
        </div>

        {/* Profiles List */}
        {profiles.length === 0 ? (
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-12 text-center shadow-2xl">
            <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center mb-6 backdrop-blur-sm border border-white/20">
              <svg className="w-12 h-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">No profiles yet</h3>
            <p className="text-white/70 mb-8 max-w-md mx-auto">Create your first monetized profile to start earning with X402 payments on Solana and Base networks</p>
            <Link
              href="/new"
              className="inline-flex items-center bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg border border-white/20 font-semibold"
            >
              <span className="mr-2">🚀</span>
              Create Your First Profile
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {profiles.map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                isEditing={editingProfile?.id === profile.id}
                isEditingPaySettings={editingPaySettings === profile.id}
                editForm={editForm}
                paySettingsForm={paySettingsForm}
                onEditFormChange={setEditForm}
                onPaySettingsFormChange={setPaySettingsForm}
                onNetworkChange={handleNetworkChange}
                onEnvironmentChange={handleEnvironmentChange}
                onStartEdit={() => startEditing(profile)}
                onStartEditPaySettings={() => startEditingPaySettings(profile)}
                onSave={saveProfile}
                onSavePaySettings={() => savePaySettings(profile.id)}
                onCancel={cancelEditing}
                onCancelPaySettings={cancelPaySettingsEditing}
              />
            ))}
          </div>
        )}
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
      `}</style>
    </div>
  );
}

interface ProfileCardProps {
  profile: ProfileWithPaySettings;
  isEditing: boolean;
  isEditingPaySettings: boolean;
  editForm: { display_name: string; username: string };
  paySettingsForm: {
    network: string;
    testnet: boolean;
    currency: string;
    pay_to: string;
    amount: number;
    description: string;
    is_variable: boolean;
  };
  onEditFormChange: (form: { display_name: string; username: string }) => void;
  onPaySettingsFormChange: (form: any) => void;
  onNetworkChange: (network: string) => void;
  onEnvironmentChange: (isTestnet: boolean) => void;
  onStartEdit: () => void;
  onStartEditPaySettings: () => void;
  onSave: () => void;
  onSavePaySettings: () => void;
  onCancel: () => void;
  onCancelPaySettings: () => void;
}

function ProfileCard({ 
  profile, 
  isEditing, 
  isEditingPaySettings,
  editForm, 
  paySettingsForm,
  onEditFormChange, 
  onPaySettingsFormChange,
  onNetworkChange,
  onEnvironmentChange,
  onStartEdit, 
  onStartEditPaySettings,
  onSave, 
  onSavePaySettings,
  onCancel,
  onCancelPaySettings
}: ProfileCardProps) {
  const selectedNetwork = NETWORKS[paySettingsForm.network as keyof typeof NETWORKS];
  const selectedEnvironment = paySettingsForm.testnet ? selectedNetwork?.testnet : selectedNetwork?.mainnet;
  const availableCurrencies = selectedEnvironment ? Object.keys(selectedEnvironment.currencies) : [];

  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 shadow-2xl hover:bg-white/15 transition-all duration-300">
      {isEditing ? (
        // Edit mode
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">
              Username
            </label>
            <input
              type="text"
              value={editForm.username}
              onChange={(e) => onEditFormChange({ ...editForm, username: e.target.value })}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/15"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={editForm.display_name}
              onChange={(e) => onEditFormChange({ ...editForm, display_name: e.target.value })}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/15"
              placeholder="Your display name"
            />
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onSave}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 font-semibold"
            >
              Save
            </button>
            <button
              onClick={onCancel}
              className="flex-1 backdrop-blur-md bg-white/10 text-white px-4 py-3 rounded-xl hover:bg-white/20 transition-all duration-300 border border-white/20"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        // View mode
        <div>
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">
                {profile.display_name || profile.username}
              </h3>
              <p className="text-white/70 font-mono">@{profile.username}</p>
            </div>
            <button
              onClick={onStartEdit}
              className="text-white/60 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          </div>
          
          <div className="space-y-3 mb-6">
            <div className="flex items-center text-sm text-white/60">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Created: {new Date(profile.created_at).toLocaleDateString()}
            </div>
            <div className="flex items-center">
              <span className="text-white/60 text-sm mr-2">URL:</span>
              <Link
                href={`/${profile.username}`}
                className="text-blue-400 hover:text-blue-300 transition-colors font-mono text-sm bg-white/10 px-2 py-1 rounded"
                target="_blank"
              >
                /{profile.username}
              </Link>
            </div>
          </div>
          
          {/* Payment Settings Section */}
          <div className="mb-6 p-4 backdrop-blur-md bg-white/5 border border-white/10 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-white flex items-center">
                <span className="mr-2">💰</span>
                Payment Settings
              </h4>
              {!isEditingPaySettings && (
                <button
                  onClick={onStartEditPaySettings}
                  className="text-xs text-blue-400 hover:text-blue-300 bg-white/10 px-3 py-1 rounded-lg transition-colors"
                >
                  {profile.paySettings ? 'Edit' : 'Configure'}
                </button>
              )}
            </div>
            
            {isEditingPaySettings ? (
              // Payment Settings Edit Form
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-white/90 mb-1">
                      Network
                    </label>
                    <select
                      value={paySettingsForm.network}
                      onChange={(e) => onNetworkChange(e.target.value)}
                      className="w-full px-3 py-2 text-sm backdrop-blur-md bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="solana" className="bg-gray-800">◎ Solana</option>
                      <option value="base" className="bg-gray-800">🔵 Base</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/90 mb-1">
                      Environment
                    </label>
                    <select
                      value={paySettingsForm.testnet ? 'testnet' : 'mainnet'}
                      onChange={(e) => onEnvironmentChange(e.target.value === 'testnet')}
                      className="w-full px-3 py-2 text-sm backdrop-blur-md bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="mainnet" className="bg-gray-800">
                        {selectedNetwork?.mainnet.name || 'Mainnet'}
                      </option>
                      <option value="testnet" className="bg-gray-800">
                        {selectedNetwork?.testnet.name || 'Testnet'}
                      </option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-white/90 mb-1">
                    Currency
                  </label>
                  <select
                    value={paySettingsForm.currency}
                    onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, currency: e.target.value })}
                    className="w-full px-3 py-2 text-sm backdrop-blur-md bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {availableCurrencies.map(currency => {
                      const currencyInfo = selectedEnvironment?.currencies[currency as keyof typeof selectedEnvironment.currencies];
                      return (
                        <option key={currency} value={currency} className="bg-gray-800">
                          {currency} - {currencyInfo?.name}
                        </option>
                      );
                    })}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-white/90 mb-1">
                    Wallet Address
                  </label>
                  <input
                    type="text"
                    value={paySettingsForm.pay_to}
                    onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, pay_to: e.target.value })}
                    className="w-full px-3 py-2 text-sm backdrop-blur-md bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={
                      paySettingsForm.network === 'solana' 
                        ? "Your Solana wallet address (44 characters)" 
                        : "Your Base/Ethereum wallet address (0x...)"
                    }
                  />
                  <p className="text-xs text-white/60 mt-1">
                    {paySettingsForm.network === 'solana' 
                      ? "Example: 9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM"
                      : "Example: 0x742d35Cc6635C0532925a3b8D2440942deDCB9dC"
                    }
                  </p>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-white/90 mb-1">
                    Amount ({paySettingsForm.currency})
                  </label>
                  <input
                    type="number"
                    step={paySettingsForm.currency === 'USDC' ? '0.01' : paySettingsForm.currency === 'SOL' ? '0.001' : '0.00001'}
                    min="0"
                    value={paySettingsForm.amount}
                    onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-sm backdrop-blur-md bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-white/60 mt-1">
                    {paySettingsForm.currency === 'USDC' && 'Recommended: $0.01 - $1.00'}
                    {paySettingsForm.currency === 'SOL' && 'Recommended: 0.001 - 0.1 SOL'}
                    {paySettingsForm.currency === 'ETH' && 'Recommended: 0.00001 - 0.001 ETH'}
                  </p>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-white/90 mb-1">
                    Description (optional)
                  </label>
                  <input
                    type="text"
                    value={paySettingsForm.description}
                    onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm backdrop-blur-md bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Access fee for..."
                  />
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={onSavePaySettings}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-2 rounded-lg text-sm hover:from-green-600 hover:to-emerald-700 transition-all duration-300 font-semibold"
                  >
                    Save Payment Settings
                  </button>
                  <button
                    onClick={onCancelPaySettings}
                    className="flex-1 backdrop-blur-md bg-white/10 text-white px-3 py-2 rounded-lg text-sm hover:bg-white/20 transition-all duration-300 border border-white/20"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              // Payment Settings Display
              <div className="text-sm text-white/80">
                {profile.paySettings ? (
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="text-white/60 w-20">Network:</span>
                      <span className="flex items-center">
                        {NETWORKS[profile.paySettings.network as keyof typeof NETWORKS]?.icon} 
                        <span className="ml-1">{NETWORKS[profile.paySettings.network as keyof typeof NETWORKS]?.name}</span>
                        <span className="ml-2 px-2 py-0.5 text-xs rounded bg-white/10">
                          {profile.paySettings.testnet 
                            ? NETWORKS[profile.paySettings.network as keyof typeof NETWORKS]?.testnet.name
                            : NETWORKS[profile.paySettings.network as keyof typeof NETWORKS]?.mainnet.name
                          }
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-white/60 w-20">Amount:</span>
                      <span className="font-mono bg-white/10 px-2 py-0.5 rounded">
                        {profile.paySettings.amount} {profile.paySettings.currency}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-white/60 w-20">Address:</span>
                      <span className="font-mono bg-white/10 px-2 py-0.5 rounded text-xs">
                        {profile.paySettings.pay_to.slice(0, 10)}...{profile.paySettings.pay_to.slice(-6)}
                      </span>
                    </div>
                    {profile.paySettings.description && (
                      <div className="flex items-start">
                        <span className="text-white/60 w-20">Note:</span>
                        <span className="flex-1">{profile.paySettings.description}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-white/50 italic text-center py-4">
                    No payment settings configured
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex space-x-3">
            <Link
              href={`/${profile.username}`}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 text-center text-sm font-semibold"
              target="_blank"
            >
              View Profile
            </Link>
            <button
              onClick={onStartEdit}
              className="flex-1 backdrop-blur-md bg-white/10 text-white px-4 py-3 rounded-xl hover:bg-white/20 transition-all duration-300 text-sm border border-white/20"
            >
              Edit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}