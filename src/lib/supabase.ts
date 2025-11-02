import { createClient } from '@supabase/supabase-js';

// Client-side Supabase client (uses NEXT_PUBLIC_ variables)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Make sure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.');
}

// Client for browser-side operations with RLS
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;