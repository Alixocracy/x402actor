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
  currency: string;
  pay_to: string;
  amount: number;
  description?: string;
  is_variable: boolean;
}

interface ProfileWithPaySettings extends Profile {
  paySettings?: PaySettings;
}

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
    currency: 'SOL',
    pay_to: '',
    amount: 0.001,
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
        currency: profile.paySettings.currency,
        pay_to: profile.paySettings.pay_to,
        amount: profile.paySettings.amount,
        description: profile.paySettings.description || '',
        is_variable: profile.paySettings.is_variable
      });
    } else {
      setPaySettingsForm({
        network: 'solana',
        currency: 'SOL',
        pay_to: '',
        amount: 0.001,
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Your Profiles</h2>
          <p className="text-gray-600">Manage your X402 payable profile pages</p>
        </div>
        <Link
          href="/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Create New Profile
        </Link>
      </div>

      {/* Profiles List */}
      {profiles.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="mx-auto w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No profiles yet</h3>
          <p className="text-gray-600 mb-6">Create your first payable profile to get started</p>
          <Link
            href="/new"
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
          >
            Create Your First Profile
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
  );
}

interface ProfileCardProps {
  profile: ProfileWithPaySettings;
  isEditing: boolean;
  isEditingPaySettings: boolean;
  editForm: { display_name: string; username: string };
  paySettingsForm: {
    network: string;
    currency: string;
    pay_to: string;
    amount: number;
    description: string;
    is_variable: boolean;
  };
  onEditFormChange: (form: { display_name: string; username: string }) => void;
  onPaySettingsFormChange: (form: any) => void;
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
  onStartEdit, 
  onStartEditPaySettings,
  onSave, 
  onSavePaySettings,
  onCancel,
  onCancelPaySettings
}: ProfileCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      {isEditing ? (
        // Edit mode
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              type="text"
              value={editForm.username}
              onChange={(e) => onEditFormChange({ ...editForm, username: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Display Name
            </label>
            <input
              type="text"
              value={editForm.display_name}
              onChange={(e) => onEditFormChange({ ...editForm, display_name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Your display name"
            />
          </div>
          <div className="flex space-x-2">
            <button
              onClick={onSave}
              className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Save
            </button>
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-300 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        // View mode
        <div>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {profile.display_name || profile.username}
              </h3>
              <p className="text-sm text-gray-600">@{profile.username}</p>
            </div>
            <button
              onClick={onStartEdit}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          </div>
          
          <div className="space-y-2 mb-4">
            <p className="text-sm text-gray-600">
              Created: {new Date(profile.created_at).toLocaleDateString()}
            </p>
            <p className="text-sm">
              <span className="text-gray-600">URL: </span>
              <Link
                href={`/${profile.username}`}
                className="text-blue-600 hover:underline font-mono"
                target="_blank"
              >
                /{profile.username}
              </Link>
            </p>
          </div>
          
          {/* Payment Settings Section */}
          <div className="mb-4 p-3 bg-gray-50 rounded-md">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-900">Payment Settings</h4>
              {!isEditingPaySettings && (
                <button
                  onClick={onStartEditPaySettings}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  {profile.paySettings ? 'Edit' : 'Configure'}
                </button>
              )}
            </div>
            
            {isEditingPaySettings ? (
              // Payment Settings Edit Form
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Network
                    </label>
                    <select
                      value={paySettingsForm.network}
                      onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, network: e.target.value })}
                      className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="solana">Solana</option>
                      <option value="ethereum">Ethereum</option>
                      <option value="bitcoin">Bitcoin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Currency
                    </label>
                    <input
                      type="text"
                      value={paySettingsForm.currency}
                      onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, currency: e.target.value })}
                      className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="SOL, USDC, ETH..."
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Wallet Address
                  </label>
                  <input
                    type="text"
                    value={paySettingsForm.pay_to}
                    onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, pay_to: e.target.value })}
                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Your wallet address..."
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Amount
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={paySettingsForm.amount}
                    onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, amount: parseFloat(e.target.value) })}
                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Description (optional)
                  </label>
                  <input
                    type="text"
                    value={paySettingsForm.description}
                    onChange={(e) => onPaySettingsFormChange({ ...paySettingsForm, description: e.target.value })}
                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Access fee for..."
                  />
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={onSavePaySettings}
                    className="flex-1 bg-green-600 text-white px-2 py-1 rounded text-xs hover:bg-green-700 transition-colors"
                  >
                    Save Payment Settings
                  </button>
                  <button
                    onClick={onCancelPaySettings}
                    className="flex-1 bg-gray-300 text-gray-700 px-2 py-1 rounded text-xs hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              // Payment Settings Display
              <div className="text-xs text-gray-600">
                {profile.paySettings ? (
                  <div className="space-y-1">
                    <div><span className="font-medium">Network:</span> {profile.paySettings.network}</div>
                    <div><span className="font-medium">Currency:</span> {profile.paySettings.currency}</div>
                    <div><span className="font-medium">Amount:</span> {profile.paySettings.amount}</div>
                    <div><span className="font-medium">Address:</span> {profile.paySettings.pay_to.slice(0, 10)}...</div>
                    {profile.paySettings.description && (
                      <div><span className="font-medium">Description:</span> {profile.paySettings.description}</div>
                    )}
                  </div>
                ) : (
                  <div className="text-gray-400 italic">No payment settings configured</div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex space-x-2">
            <Link
              href={`/${profile.username}`}
              className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 transition-colors text-center text-sm"
              target="_blank"
            >
              View Profile
            </Link>
            <button
              onClick={onStartEdit}
              className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-200 transition-colors text-sm"
            >
              Edit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}