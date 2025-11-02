-- Function to get profile by username (commonly used for route handling)
CREATE OR REPLACE FUNCTION get_profile_by_username(username_param TEXT)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  username TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ
) 
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT p.id, p.user_id, p.username, p.display_name, p.avatar_url, p.created_at
  FROM profiles p
  WHERE p.username = username_param;
$$;

-- Function to get complete profile with pay settings
CREATE OR REPLACE FUNCTION get_profile_with_pay_settings(username_param TEXT)
RETURNS TABLE (
  profile_id UUID,
  user_id UUID,
  username TEXT,
  display_name TEXT,
  avatar_url TEXT,
  network TEXT,
  currency TEXT,
  pay_to TEXT,
  amount NUMERIC,
  description TEXT,
  is_variable BOOLEAN
) 
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT 
    p.id as profile_id,
    p.user_id,
    p.username,
    p.display_name,
    p.avatar_url,
    ps.network,
    ps.currency,
    ps.pay_to,
    ps.amount,
    ps.description,
    ps.is_variable
  FROM profiles p
  JOIN pay_settings ps ON p.id = ps.profile_id
  WHERE p.username = username_param;
$$;

-- Function to record a payment attempt (nonce generation)
CREATE OR REPLACE FUNCTION create_payment_attempt(
  profile_id_param UUID,
  nonce_param TEXT,
  amount_param NUMERIC,
  network_param TEXT,
  currency_param TEXT
)
RETURNS UUID
LANGUAGE SQL
SECURITY DEFINER
AS $$
  INSERT INTO payments (profile_id, nonce, amount, network, currency, verified)
  VALUES (profile_id_param, nonce_param, amount_param, network_param, currency_param, false)
  RETURNING id;
$$;

-- Function to verify and update payment
CREATE OR REPLACE FUNCTION verify_payment(
  nonce_param TEXT,
  tx_hash_param TEXT,
  payer_param TEXT
)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
AS $$
  WITH updated AS (
    UPDATE payments 
    SET 
      verified = true,
      verified_at = NOW(),
      tx_hash = tx_hash_param,
      payer = payer_param
    WHERE nonce = nonce_param 
    AND verified = false
    AND created_at > NOW() - INTERVAL '5 minutes'  -- 5-minute nonce TTL
    RETURNING id
  )
  SELECT EXISTS(SELECT 1 FROM updated);
$$;

-- Function to get recent verified payments for a profile
CREATE OR REPLACE FUNCTION get_recent_payments(
  username_param TEXT,
  limit_param INT DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  nonce TEXT,
  tx_hash TEXT,
  payer TEXT,
  amount NUMERIC,
  network TEXT,
  currency TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
) 
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT 
    pm.id,
    pm.nonce,
    pm.tx_hash,
    pm.payer,
    pm.amount,
    pm.network,
    pm.currency,
    pm.verified_at,
    pm.created_at
  FROM payments pm
  JOIN profiles p ON pm.profile_id = p.id
  WHERE p.username = username_param 
  AND pm.verified = true
  ORDER BY pm.verified_at DESC
  LIMIT limit_param;
$$;

-- Function to clean up expired nonces (to be called periodically)
CREATE OR REPLACE FUNCTION cleanup_expired_nonces()
RETURNS INT
LANGUAGE SQL
SECURITY DEFINER
AS $$
  WITH deleted AS (
    DELETE FROM payments 
    WHERE verified = false 
    AND created_at < NOW() - INTERVAL '5 minutes'
    RETURNING id
  )
  SELECT COUNT(*)::INT FROM deleted;
$$;