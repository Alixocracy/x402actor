-- Seed data for development and testing
-- Note: This assumes you have test users set up in Supabase Auth

-- Insert example profiles (replace user_ids with actual test user UUIDs)
INSERT INTO profiles (user_id, username, display_name, avatar_url) VALUES
  ('00000000-0000-0000-0000-000000000001', 'alice', 'Alice Cooper', 'https://example.com/alice.jpg'),
  ('00000000-0000-0000-0000-000000000002', 'bob', 'Bob Builder', 'https://example.com/bob.jpg'),
  ('00000000-0000-0000-0000-000000000003', 'charlie', 'Charlie Brown', NULL)
ON CONFLICT (username) DO NOTHING;

-- Insert pay settings for the example profiles
INSERT INTO pay_settings (profile_id, network, currency, pay_to, amount, description) 
SELECT 
  p.id,
  'solana',
  'USDC',
  CASE p.username
    WHEN 'alice' THEN 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
    WHEN 'bob' THEN 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
    WHEN 'charlie' THEN 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
  END,
  CASE p.username
    WHEN 'alice' THEN 1.00
    WHEN 'bob' THEN 5.00
    WHEN 'charlie' THEN 2.50
  END,
  CASE p.username
    WHEN 'alice' THEN 'Support Alice''s content creation'
    WHEN 'bob' THEN 'Premium development tutorials'
    WHEN 'charlie' THEN 'Coffee fund for late-night coding'
  END
FROM profiles p
WHERE p.username IN ('alice', 'bob', 'charlie')
ON CONFLICT (profile_id) DO NOTHING;

-- Insert some example verified payments
INSERT INTO payments (profile_id, nonce, tx_hash, payer, amount, network, currency, verified, verified_at)
SELECT 
  p.id,
  uuid_generate_v4()::text,
  '5j7k8l9m0n1o2p3q4r5s6t7u8v9w0x1y2z3a4b5c6d7e8f9g0h1i2j3k4l5m6n7o8p9q',
  'SomeRandomPayerAddress123',
  ps.amount,
  ps.network,
  ps.currency,
  true,
  NOW() - INTERVAL '1 day' + (random() * INTERVAL '24 hours')
FROM profiles p
JOIN pay_settings ps ON p.id = ps.profile_id
WHERE p.username IN ('alice', 'bob')
ON CONFLICT DO NOTHING;

-- Add a few more payments with different timestamps
INSERT INTO payments (profile_id, nonce, tx_hash, payer, amount, network, currency, verified, verified_at)
SELECT 
  p.id,
  uuid_generate_v4()::text,
  encode(gen_random_bytes(32), 'hex'),
  'AnotherPayerAddress456',
  ps.amount * 0.5, -- Half amount payment
  ps.network,
  ps.currency,
  true,
  NOW() - INTERVAL '3 hours'
FROM profiles p
JOIN pay_settings ps ON p.id = ps.profile_id
WHERE p.username = 'alice'
ON CONFLICT DO NOTHING;