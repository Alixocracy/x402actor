-- Update network constraint to support Solana and Base networks
-- Remove old constraint and add new one with correct network values

ALTER TABLE pay_settings 
DROP CONSTRAINT IF EXISTS network_valid;

ALTER TABLE pay_settings 
ADD CONSTRAINT network_valid CHECK (network IN ('solana', 'base'));

-- Also update currency constraint to match supported currencies
ALTER TABLE pay_settings 
DROP CONSTRAINT IF EXISTS currency_valid;

ALTER TABLE pay_settings 
ADD CONSTRAINT currency_valid CHECK (currency IN ('SOL', 'USDC', 'ETH'));

-- Update payments table network constraint as well
ALTER TABLE payments 
DROP CONSTRAINT IF EXISTS payments_network_check;

-- Add constraint to payments table if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'payments_network_valid' 
        AND table_name = 'payments'
    ) THEN
        ALTER TABLE payments 
        ADD CONSTRAINT payments_network_valid CHECK (network IN ('solana', 'base'));
    END IF;
END $$;

-- Add comment explaining the networks
COMMENT ON COLUMN pay_settings.network IS 'Supported networks: solana (Solana blockchain), base (Base L2 blockchain)';
COMMENT ON COLUMN pay_settings.currency IS 'Supported currencies: SOL (Solana native), USDC (USD Coin), ETH (Ethereum on Base)';