-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pay_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies

-- Allow public read access for username lookups (needed for profile pages)
CREATE POLICY "Public profiles are viewable by everyone" 
ON profiles FOR SELECT 
USING (true);

-- Users can insert their own profile
CREATE POLICY "Users can create their own profile" 
ON profiles FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile" 
ON profiles FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own profile
CREATE POLICY "Users can delete their own profile" 
ON profiles FOR DELETE 
USING (auth.uid() = user_id);

-- Pay Settings RLS Policies

-- Allow public read access (needed to generate 402 responses)
CREATE POLICY "Public pay_settings are viewable by everyone" 
ON pay_settings FOR SELECT 
USING (true);

-- Users can only modify their own pay settings
CREATE POLICY "Users can manage their own pay_settings" 
ON pay_settings FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = pay_settings.profile_id 
    AND profiles.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = pay_settings.profile_id 
    AND profiles.user_id = auth.uid()
  )
);

-- Payments RLS Policies

-- Allow public read access to verified payments only (for transparency)
CREATE POLICY "Public verified payments are viewable by everyone" 
ON payments FOR SELECT 
USING (verified = true);

-- Profile owners can view all their payments (including unverified)
CREATE POLICY "Profile owners can view all their payments" 
ON payments FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = payments.profile_id 
    AND profiles.user_id = auth.uid()
  )
);

-- Only the application (service role) can insert payments
-- This will be handled by our API endpoints with the service role key
CREATE POLICY "Service role can manage payments" 
ON payments FOR ALL 
USING (auth.jwt()->>'role' = 'service_role')
WITH CHECK (auth.jwt()->>'role' = 'service_role');

-- Grant necessary permissions to authenticated users
GRANT SELECT ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated;

GRANT SELECT ON pay_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON pay_settings TO authenticated;

GRANT SELECT ON payments TO authenticated;

-- Grant permissions to anonymous users for public read access
GRANT SELECT ON profiles TO anon;
GRANT SELECT ON pay_settings TO anon;
GRANT SELECT ON payments TO anon;