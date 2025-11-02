-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Username validation constraints
  CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 50),
  CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_-]+$')
);

-- Create pay_settings table
CREATE TABLE pay_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  network TEXT NOT NULL DEFAULT 'solana',
  currency TEXT NOT NULL DEFAULT 'USDC',
  pay_to TEXT NOT NULL,
  amount NUMERIC(18,6) NOT NULL,
  description TEXT,
  is_variable BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure one pay setting per profile (can be relaxed later for multiple payment methods)
  UNIQUE(profile_id),
  
  -- Validation constraints
  CONSTRAINT amount_positive CHECK (amount > 0),
  CONSTRAINT network_valid CHECK (network IN ('solana', 'ethereum', 'bitcoin')),
  CONSTRAINT currency_valid CHECK (currency IN ('USDC', 'SOL', 'ETH', 'BTC'))
);

-- Create payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  nonce TEXT NOT NULL,
  tx_hash TEXT,
  payer TEXT,
  amount NUMERIC(18,6) NOT NULL,
  network TEXT NOT NULL,
  currency TEXT NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Prevent duplicate nonce usage per profile
  UNIQUE(profile_id, nonce),
  
  -- Validation constraints
  CONSTRAINT amount_positive CHECK (amount > 0),
  CONSTRAINT verified_consistency CHECK (
    (verified = TRUE AND verified_at IS NOT NULL AND tx_hash IS NOT NULL) OR
    (verified = FALSE)
  )
);

-- Create indexes for performance
CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_pay_settings_profile_id ON pay_settings(profile_id);
CREATE INDEX idx_payments_profile_id ON payments(profile_id);
CREATE INDEX idx_payments_nonce ON payments(nonce);
CREATE INDEX idx_payments_verified ON payments(verified);
CREATE INDEX idx_payments_created_at ON payments(created_at);

-- Function to automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for pay_settings updated_at
CREATE TRIGGER update_pay_settings_updated_at
  BEFORE UPDATE ON pay_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();