'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { ClientProfileService, ClientPaySettingsService } from '@/lib/database-client';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/ToastProvider';

export default function ProfileCreationForm() {
  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();
  
  const [formData, setFormData] = useState({
    username: '',
    displayName: '',
    payTo: '',
    amount: '1.00',
    description: '',
    network: 'solana',
    currency: 'USDC'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      const errorMessage = 'You must be logged in to create a profile';
      setError(errorMessage);
      addToast({
        type: 'error',
        title: 'Authentication Required',
        message: errorMessage
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Validate username availability
      const isAvailable = await ClientProfileService.isUsernameAvailable(formData.username);
      
      if (!isAvailable) {
        const errorMessage = 'Username is already taken';
        setError(errorMessage);
        addToast({
          type: 'error',
          title: 'Username Unavailable',
          message: `The username "${formData.username}" is already taken. Please choose another.`
        });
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
        const errorMessage = profileError?.message || 'Failed to create profile';
        setError(errorMessage);
        addToast({
          type: 'error',
          title: 'Profile Creation Failed',
          message: errorMessage
        });
        setLoading(false);
        return;
      }

      // Create pay settings
      const { error: payError } = await ClientPaySettingsService.upsert({
        profile_id: profile.id,
        network: formData.network,
        currency: formData.currency,
        pay_to: formData.payTo,
        amount: parseFloat(formData.amount),
        description: formData.description || undefined,
        is_variable: false
      });

      if (payError) {
        const errorMessage = payError.message || 'Failed to create payment settings';
        setError(errorMessage);
        addToast({
          type: 'error',
          title: 'Payment Settings Failed',
          message: errorMessage
        });
        setLoading(false);
        return;
      }

      setSuccess(true);
      addToast({
        type: 'success',
        title: 'Profile Created Successfully!',
        message: `Your profile is now live at /${formData.username}`
      });
      
      // Redirect to profile after 2 seconds
      setTimeout(() => {
        router.push(`/${formData.username}`);
      }, 2000);

    } catch (err) {
      const errorMessage = 'An unexpected error occurred';
      setError(errorMessage);
      addToast({
        type: 'error',
        title: 'Unexpected Error',
        message: errorMessage
      });
      console.error('Profile creation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="text-green-600 text-6xl mb-4">✅</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Profile Created Successfully!
        </h3>
        <p className="text-gray-600 mb-4">
          Your profile is now available at:
        </p>
        <p className="font-mono text-blue-600 text-lg mb-4">
          https://x402.actor/{formData.username}
        </p>
        <p className="text-gray-500">
          Redirecting you to your profile page...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Username */}
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
          Username *
        </label>
        <div className="flex items-center">
          <span className="text-gray-500 bg-gray-50 border border-r-0 border-gray-300 px-3 py-2 rounded-l-md">
            x402.actor/
          </span>
          <input
            type="text"
            name="username"
            id="username"
            required
            value={formData.username}
            onChange={handleInputChange}
            className="flex-1 border border-gray-300 px-3 py-2 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="your-username"
            pattern="[a-zA-Z0-9_-]+"
            minLength={3}
            maxLength={50}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          3-50 characters, letters, numbers, hyphens and underscores only
        </p>
      </div>

      {/* Display Name */}
      <div>
        <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-2">
          Display Name
        </label>
        <input
          type="text"
          name="displayName"
          id="displayName"
          value={formData.displayName}
          onChange={handleInputChange}
          className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Your Name"
        />
      </div>

      {/* Payment Settings */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Settings</h3>
        
        {/* Network & Currency */}
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="network" className="block text-sm font-medium text-gray-700 mb-2">
              Network *
            </label>
            <select
              name="network"
              id="network"
              required
              value={formData.network}
              onChange={handleInputChange}
              className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="solana">Solana</option>
              <option value="ethereum">Ethereum</option>
              <option value="bitcoin">Bitcoin</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">
              Currency *
            </label>
            <select
              name="currency"
              id="currency"
              required
              value={formData.currency}
              onChange={handleInputChange}
              className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="USDC">USDC</option>
              <option value="SOL">SOL</option>
              <option value="ETH">ETH</option>
              <option value="BTC">BTC</option>
            </select>
          </div>
        </div>

        {/* Pay To Address */}
        <div className="mb-4">
          <label htmlFor="payTo" className="block text-sm font-medium text-gray-700 mb-2">
            Payment Address *
          </label>
          <input
            type="text"
            name="payTo"
            id="payTo"
            required
            value={formData.payTo}
            onChange={handleInputChange}
            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            placeholder="Enter your wallet address"
          />
          <p className="text-xs text-gray-500 mt-1">
            Your {formData.network} wallet address where payments will be sent
          </p>
        </div>

        {/* Amount */}
        <div className="mb-4">
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
            Price *
          </label>
          <div className="flex items-center">
            <input
              type="number"
              name="amount"
              id="amount"
              required
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleInputChange}
              className="flex-1 border border-gray-300 px-3 py-2 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <span className="text-gray-700 bg-gray-50 border border-l-0 border-gray-300 px-3 py-2 rounded-r-md">
              {formData.currency}
            </span>
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Payment Description
          </label>
          <textarea
            name="description"
            id="description"
            rows={3}
            value={formData.description}
            onChange={handleInputChange}
            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="What are visitors paying for? (e.g., 'Access premium content')"
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Creating Profile...' : 'Create Profile'}
      </button>
    </form>
  );
}