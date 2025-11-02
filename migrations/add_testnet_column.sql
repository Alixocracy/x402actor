-- Add testnet column to pay_settings table if it doesn't exist
ALTER TABLE pay_settings 
ADD COLUMN IF NOT EXISTS testnet BOOLEAN DEFAULT false;

-- Add comment to the column
COMMENT ON COLUMN pay_settings.testnet IS 'Whether to use testnet (true) or mainnet (false)';