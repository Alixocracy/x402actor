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
}

export class ClientPaySettingsService {
  
  /**
   * Create or update pay settings
   */
  static async upsert(paySettings: {
    profile_id: string;
    network: string;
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