/**
 * Client-side database operations via API routes
 * This avoids importing server-side Supabase client in client components
 */

export class ClientProfileService {
  
  /**
   * Create a new profile (client-side)
   */
  static async create(profile: {
    user_id: string;
    username: string;
    display_name?: string;
    avatar_url?: string;
  }) {
    const response = await fetch('/api/profiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(profile)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return { data: null, error: { message: data.error } };
    }
    
    return { data, error: null };
  }

  /**
   * Check if username is available
   */
  static async isUsernameAvailable(username: string): Promise<boolean> {
    const response = await fetch(`/api/profiles/check-username?username=${encodeURIComponent(username)}`);
    const data = await response.json();
    return data.available;
  }

  /**
   * Get profiles for current user
   */
  static async getUserProfiles() {
    const response = await fetch('/api/profiles');
    const data = await response.json();
    
    if (!response.ok) {
      return { data: [], error: { message: data.error } };
    }
    
    return { data, error: null };
  }

  /**
   * Update a profile
   */
  static async update(id: string, updates: {
    username?: string;
    display_name?: string;
    avatar_url?: string;
  }) {
    const response = await fetch(`/api/profiles/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return { data: null, error: { message: data.error } };
    }
    
    return { data, error: null };
  }
}

export class ClientPaySettingsService {
  
  /**
   * Create or update pay settings
   */
  static async upsert(paySettings: {
    profile_id: string;
    network: string;
    testnet?: boolean;
    currency: string;
    pay_to: string;
    amount: number;
    description?: string;
    is_variable: boolean;
  }) {
    const response = await fetch('/api/pay-settings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paySettings)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return { data: null, error: { message: data.error } };
    }
    
    return { data, error: null };
  }
}