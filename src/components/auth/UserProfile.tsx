'use client';

import { useAuth } from './AuthProvider';
import { useState } from 'react';

interface UserProfileProps {
  showDetails?: boolean;
}

export function UserProfile({ showDetails = true }: UserProfileProps) {
  const { user, signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const handleSignOut = async () => {
    setLoading(true);
    await signOut();
    setLoading(false);
  };

  return (
    <div className="flex items-center space-x-3">
      {showDetails && (
        <div className="text-sm">
          <div className="font-medium text-gray-900">{user.email}</div>
          <div className="text-gray-500">
            {user.user_metadata?.display_name || 'User'}
          </div>
        </div>
      )}
      
      <button
        onClick={handleSignOut}
        disabled={loading}
        className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-md transition-colors disabled:opacity-50"
      >
        {loading ? 'Signing out...' : 'Sign Out'}
      </button>
    </div>
  );
}

export function UserAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const { user } = useAuth();
  
  if (!user) return null;

  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-12 h-12 text-lg'
  };

  const initial = user.email?.[0]?.toUpperCase() || 'U';

  return (
    <div 
      className={`${sizeClasses[size]} bg-blue-600 text-white rounded-full flex items-center justify-center font-medium`}
    >
      {initial}
    </div>
  );
}