# Database Schema Documentation

## Overview

The X402.Actor database uses PostgreSQL (via Supabase) with three main tables: `profiles`, `pay_settings`, and `payments`. Row Level Security (RLS) is enabled to ensure proper access control.

## Tables

### `profiles`
User profile information and public profile data.

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Constraints:**
- `username` must be 3-50 characters, alphanumeric with hyphens/underscores only
- One profile per user_id

**RLS Policies:**
- ✅ Public read access (needed for profile pages)
- ✅ Users can CRUD their own profiles

### `pay_settings`
Payment configuration for each profile.

```sql
CREATE TABLE pay_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  network TEXT NOT NULL DEFAULT 'solana',
  currency TEXT NOT NULL DEFAULT 'USDC',
  pay_to TEXT NOT NULL,
  amount NUMERIC(18,6) NOT NULL,
  description TEXT,
  is_variable BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Constraints:**
- One pay setting per profile (unique on profile_id)
- Amount must be positive
- Network must be in: solana, ethereum, bitcoin
- Currency must be in: USDC, SOL, ETH, BTC

**RLS Policies:**
- ✅ Public read access (needed for 402 responses)
- ✅ Users can manage their own settings

### `payments`
Payment records and verification status.

```sql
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
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Constraints:**
- Unique nonce per profile (prevents replay attacks)
- Amount must be positive
- Verified payments must have tx_hash and verified_at

**RLS Policies:**
- ✅ Public read access to verified payments only
- ✅ Profile owners can view all their payments
- ✅ Service role can insert/update payments

## Helper Functions

### `get_profile_by_username(username_param TEXT)`
Returns profile data by username.

### `get_profile_with_pay_settings(username_param TEXT)`
Returns combined profile and payment settings data.

### `create_payment_attempt(...)`
Creates a new unverified payment record with nonce.

### `verify_payment(nonce_param TEXT, tx_hash_param TEXT, payer_param TEXT)`
Marks a payment as verified if nonce is valid and within TTL.

### `get_recent_payments(username_param TEXT, limit_param INT)`
Returns recent verified payments for a profile.

### `cleanup_expired_nonces()`
Removes unverified payments older than 5 minutes.

## Indexes

Performance indexes are created for:
- `profiles.username` (primary lookup)
- `profiles.user_id` (auth queries)
- `pay_settings.profile_id` (joins)
- `payments.profile_id` (profile queries)
- `payments.nonce` (verification lookups)
- `payments.verified` (filtering)
- `payments.created_at` (time-based queries)

## Security Model

### Row Level Security (RLS)

1. **Public Data**: Profiles and pay_settings are publicly readable (required for X402 functionality)
2. **User Data**: Users can only modify their own profiles and pay settings
3. **Payment Data**: 
   - Public can see verified payments only (transparency)
   - Profile owners see all their payments
   - Service role manages payment verification

### Access Patterns

- **Anonymous**: Read profiles, pay_settings, verified payments
- **Authenticated Users**: CRUD own profile/settings, read own payments
- **Service Role**: Full payment management for verification API

## Usage Examples

### Get profile with pay settings
```typescript
const profile = await ProfileService.getWithPaySettings('alice');
```

### Create payment attempt
```typescript
const { nonce } = await PaymentService.createAttempt({
  profileId: 'uuid',
  amount: 1.00,
  network: 'solana',
  currency: 'USDC'
});
```

### Verify payment
```typescript
const verified = await PaymentService.verify({
  nonce: 'uuid',
  txHash: 'transaction-hash',
  payer: 'payer-address'
});
```

## Migration Commands

```bash
# Setup complete database
npm run db:setup

# Reset database (development)
npm run db:reset

# Run migrations only
npm run db:migrate
```