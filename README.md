# X402.Actor 🎭💰

**Payable Profile Pages using HTTP 402 Payment Required Standard**

X402.Actor is a Next.js application that implements the HTTP 402 Payment Required standard for creating payable profile pages. Users can create profiles that require micropayments to access, powered by Solana/USDC payments through PayAI facilitator integration.

## 🚀 Features

### Core X402 Implementation
- **HTTP 402 Middleware**: Edge middleware that intercepts username routes and generates 402 Payment Required responses
- **Payment Discovery**: `.well-known/x402` endpoints for payment requirement discovery
- **Nonce-based Security**: Cryptographic nonces prevent replay attacks
- **Payment Verification**: Integration with PayAI facilitator for payment proof validation

### User Experience
- **Profile Creation**: Simple form to create payable profiles with payment settings
- **Authentication**: Supabase Auth integration for user management
- **Dashboard**: User dashboard for managing profiles and payment settings
- **Client SDK**: TypeScript SDK for integrating X402 payments into external applications

### Payment System
- **Solana Integration**: Native support for SOL and USDC payments on Solana
- **Flexible Pricing**: Set custom amounts for profile access
- **Payment History**: Track payments and access grants
- **Mock Wallet Support**: Simulated wallet integration for testing

## 🛠️ Installation

### 1. Clone and Setup
```bash
git clone https://github.com/Alixocracy/x402actor.git
cd x402actor
npm install
```

### 2. Environment Configuration
Create `.env.local` file:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# PayAI Configuration (for production)
PAYAI_API_URL=https://api.payai.io
PAYAI_API_KEY=your_payai_api_key

# Application Configuration
NEXTAUTH_SECRET=your_random_secret_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Database Setup
Run the Supabase migrations:

```bash
# Initialize Supabase (if not already done)
npx supabase init

# Link to your project
npx supabase link --project-ref your_project_ref

# Run migrations
npx supabase db push
```

### 4. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📖 Usage Guide

### Creating a Payable Profile

1. **Sign Up/Login**: Visit `/auth/login` to create an account
2. **Create Profile**: Go to `/new` to create your payable profile
3. **Set Payment Settings**: Configure your Solana address and payment amount
4. **Share Your Profile**: Your profile will be available at `/{username}`

### Accessing Paid Content

1. **Visit Profile**: Navigate to any username route (e.g., `/alice`)
2. **Payment Required**: You'll receive a 402 Payment Required response
3. **Make Payment**: Use a Solana wallet to pay the required amount
4. **Access Content**: After payment verification, content becomes accessible

### X402 Discovery

Query payment requirements before paying:
```bash
curl https://your-domain.com/alice/.well-known/x402
```

## 🧩 Client SDK

Use the X402 Client SDK to integrate payments into your applications:

```typescript
import X402Client from './src/lib/x402-client';
import { createSolanaWalletProvider } from './src/lib/wallets/solana';

// Initialize client
const client = new X402Client({
  baseUrl: 'https://your-x402-instance.com'
});

// Register wallet
const solanaWallet = createSolanaWalletProvider();
client.registerWallet(solanaWallet);

// Complete payment flow
const result = await client.payAndAccess('username', 'Solana Wallet');

if (result.granted) {
  console.log('Content accessed:', result.content);
} else {
  console.log('Access failed:', result.error);
}
```

See the [SDK Documentation](./docs/CLIENT_SDK.md) for complete API reference.

## 🚀 Deployment

Deploy to Vercel with one click or set up your environment variables and deploy manually.

### Environment Variables for Production
```bash
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key
SUPABASE_URL=your_production_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_production_service_role_key
PAYAI_API_URL=https://api.payai.io
PAYAI_API_KEY=your_production_payai_key
NEXTAUTH_SECRET=your_production_secret
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

## 🧪 Testing

### Manual Testing
- Test profile creation at `/new`
- Test SDK demo at `/sdk-demo`  
- Test payment flow with test profiles

### X402 Flow Testing
```bash
# Test X402 discovery
curl http://localhost:3000/testuser/.well-known/x402

# Test 402 response
curl http://localhost:3000/testuser
```

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs) - Next.js features and API
- [Supabase Documentation](https://supabase.com/docs) - Database and authentication
- [X402 Specification](https://github.com/x402/spec) - HTTP 402 Payment Required standard
- [SDK Documentation](./docs/CLIENT_SDK.md) - Client SDK API reference

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
