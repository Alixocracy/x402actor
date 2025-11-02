-- Update network constraint to support Solana and Base networks
ALTER TABLE pay_settings DROP CONSTRAINT IF EXISTS network_valid;
ALTER TABLE pay_settings ADD CONSTRAINT network_valid CHECK (network IN ('solana', 'base'));

-- Also update currency constraint 
ALTER TABLE pay_settings DROP CONSTRAINT IF EXISTS currency_valid;
ALTER TABLE pay_settings ADD CONSTRAINT currency_valid CHECK (currency IN ('SOL', 'USDC', 'ETH'));
