import { supabase } from './supabase';
import { supabaseAdmin } from './supabase-server';
import { Profile, PaySettings, Payment, ProfileWithPaySettings } from '@/types';
import { generateNonce } from './x402';

/**
 * Database operations for profiles
 */
export class ProfileService {
  
  /**
   * Get profile by username (public access)
   */
  static async getByUsername(username: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();
    
    if (error) return null;
    return data;
  }

  /**
   * Get profile with pay settings by username
   */
  static async getWithPaySettings(username: string): Promise<ProfileWithPaySettings | null> {
    const { data, error } = await supabase
      .rpc('get_profile_with_pay_settings', { username_param: username })
      .single();
    
    if (error) return null;
    return data as ProfileWithPaySettings;
  }

  /**
   * Get profiles by user ID (for dashboard)
   */
  static async getByUserId(userId: string): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) return [];
    return data || [];
  }

  /**
   * Create a new profile (authenticated user)
   */
  static async create(profile: Omit<Profile, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('profiles')
      .insert(profile)
      .select()
      .single();
    
    return { data, error };
  }

  /**
   * Update profile (authenticated user)
   */
  static async update(id: string, updates: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    return { data, error };
  }

  /**
   * Check if username is available
   */
  static async isUsernameAvailable(username: string): Promise<boolean> {
    const { data } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .single();
    
    return !data;
  }
}

/**
 * Database operations for pay settings
 */
export class PaySettingsService {
  
  /**
   * Get pay settings for a profile
   */
  static async getByProfileId(profileId: string): Promise<PaySettings | null> {
    const { data, error } = await supabase
      .from('pay_settings')
      .select('*')
      .eq('profile_id', profileId)
      .single();
    
    if (error) return null;
    return data;
  }

  /**
   * Create or update pay settings
   */
  static async upsert(paySettings: Omit<PaySettings, 'id' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('pay_settings')
      .upsert(paySettings, { onConflict: 'profile_id' })
      .select()
      .single();
    
    return { data, error };
  }
}

/**
 * Database operations for payments
 */
export class PaymentService {
  
  /**
   * Create a payment attempt (generate nonce)
   */
  static async createAttempt({
    profileId,
    amount,
    network,
    currency,
  }: {
    profileId: string;
    amount: number;
    network: string;
    currency: string;
  }): Promise<{ nonce: string; paymentId: string } | null> {
    const nonce = generateNonce();
    
    const { data, error } = await supabaseAdmin
      .rpc('create_payment_attempt', {
        profile_id_param: profileId,
        nonce_param: nonce,
        amount_param: amount,
        network_param: network,
        currency_param: currency,
      })
      .single();
    
    if (error) return null;
    
    return {
      nonce,
      paymentId: data as string,
    };
  }

  /**
   * Verify a payment (called from /api/verify)
   */
  static async verify({
    nonce,
    txHash,
    payer,
  }: {
    nonce: string;
    txHash: string;
    payer: string;
  }): Promise<boolean> {
    const { data, error } = await supabaseAdmin
      .rpc('verify_payment', {
        nonce_param: nonce,
        tx_hash_param: txHash,
        payer_param: payer,
      })
      .single();
    
    if (error) return false;
    return data === true;
  }

  /**
   * Get recent verified payments for a profile
   */
  static async getRecentByUsername(username: string, limit = 10) {
    const { data, error } = await supabase
      .rpc('get_recent_payments', {
        username_param: username,
        limit_param: limit,
      });
    
    if (error) return [];
    return data || [];
  }

  /**
   * Get payment by nonce (for verification)
   */
  static async getByNonce(nonce: string): Promise<Payment | null> {
    const { data, error } = await supabaseAdmin
      .from('payments')
      .select('*')
      .eq('nonce', nonce)
      .single();
    
    if (error) return null;
    return data;
  }

  /**
   * Clean up expired nonces (maintenance function)
   */
  static async cleanupExpiredNonces(): Promise<number> {
    const { data, error } = await supabaseAdmin
      .rpc('cleanup_expired_nonces')
      .single();
    
    if (error) return 0;
    return (data as number) || 0;
  }
}