import { supabase } from './supabase';

/**
 * Client-side authentication utilities
 */
export class AuthClient {
  
  /**
   * Sign up a new user with email and password
   */
  static async signUp(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    
    return { user: data.user, error };
  }

  /**
   * Sign in with email and password
   */
  static async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    return { user: data.user, session: data.session, error };
  }

  /**
   * Sign out the current user
   */
  static async signOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
  }

  /**
   * Get the current session
   */
  static async getSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    return { session, error };
  }

  /**
   * Get the current user
   */
  static async getUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  }

  /**
   * Listen to auth state changes
   */
  static onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  }
}

/**
 * Server-side authentication utilities
 */
export class AuthServer {
  
  /**
   * Get the current user on the server side
   * Note: For server-side auth in Next.js 13+, we'll use middleware and session validation
   */
  static async getUser() {
    try {
      // This will be implemented with proper server-side auth handling
      const { data: { user }, error } = await supabase.auth.getUser();
      return { user, error };
    } catch (error) {
      return { user: null, error };
    }
  }

  /**
   * Get the current session on the server side
   */
  static async getSession() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      return { session, error };
    } catch (error) {
      return { session: null, error };
    }
  }

  /**
   * Check if the user is authenticated
   */
  static async isAuthenticated(): Promise<boolean> {
    const { user } = await this.getUser();
    return !!user;
  }
}

/**
 * Authentication guard for pages that require authentication
 */
export async function requireAuth() {
  const { user, error } = await AuthServer.getUser();
  
  if (error || !user) {
    throw new Error('Authentication required');
  }
  
  return user;
}

/**
 * Optional authentication - returns user if authenticated, null if not
 */
export async function optionalAuth() {
  const { user } = await AuthServer.getUser();
  return user;
}