# X402 Client SDK

The X402 Client SDK provides a TypeScript/JavaScript library for integrating with X402.Actor services. It enables developers to discover payment requirements, handle payments, and access protected content using the HTTP 402 Payment Required standard.

## Installation

```bash
npm install @x402actor/client-sdk
```

## Quick Start

```typescript
import X402Client from '@x402actor/client-sdk';
import { createSolanaWalletProvider } from '@x402actor/client-sdk/wallets/solana';

// Initialize client
const client = new X402Client({
  baseUrl: 'https://your-x402-instance.com'
});

// Register wallet provider
const solanaWallet = createSolanaWalletProvider();
client.registerWallet(solanaWallet);

// Access protected content
const result = await client.payAndAccess('username', 'Solana Wallet');

if (result.granted) {
  console.log('Content accessed:', result.content);
} else {
  console.log('Access failed:', result.error);
}
```

## Core Concepts

### X402 Standard
The X402 standard extends HTTP with payment requirements for protected resources. When accessing paid content, servers respond with `402 Payment Required` status and payment metadata.

### Discovery
Before making payments, clients can discover payment requirements via the `.well-known/x402` endpoint:

```typescript
const requirements = await client.discoverPaymentRequirements('username');
console.log('Payment methods:', requirements.paymentMethods);
console.log('Facilitators:', requirements.facilitators);
```

### Payment Flow
The complete payment flow involves:
1. **Discovery** - Get payment requirements
2. **Payment** - Execute payment via wallet
3. **Verification** - Prove payment to access content
4. **Access** - Retrieve protected content

## API Reference

### X402Client

#### Constructor
```typescript
new X402Client(config: X402ClientConfig)
```

**Config Options:**
- `baseUrl` - X402.Actor instance URL
- `timeout` - Request timeout (default: 10000ms)
- `headers` - Custom headers for all requests

#### Methods

##### `discoverPaymentRequirements(username: string)`
Fetches X402 metadata for a username.

```typescript
const requirements = await client.discoverPaymentRequirements('alice');
// Returns X402WellKnownResponse with payment methods and facilitators
```

##### `checkContentAccess(username: string)`
Checks if content requires payment without attempting access.

```typescript
const check = await client.checkContentAccess('alice');
if (check.requiresPayment) {
  console.log('Payment required:', check.requirements);
} else {
  console.log('Content is free');
}
```

##### `makePayment(request: X402PaymentRequest, walletName: string)`
Executes a payment using the specified wallet provider.

```typescript
const paymentRequest = {
  username: 'alice',
  paymentMethod: 'solana',
  amount: '1000000', // 1 USDC
  network: 'solana',
  currency: 'USDC',
  recipient: 'wallet_address'
};

const result = await client.makePayment(paymentRequest, 'Solana Wallet');
```

##### `accessContent(username: string, paymentProof: X402PaymentResult)`
Accesses protected content with payment proof.

```typescript
const access = await client.accessContent('alice', paymentProof);
if (access.granted) {
  console.log(access.content);
}
```

##### `payAndAccess(username: string, walletName: string)`
Complete flow: discovery → payment → access in one call.

```typescript
const result = await client.payAndAccess('alice', 'Solana Wallet');
```

### Event Handling

The client emits events throughout the payment process:

```typescript
client.on('paymentStarted', (request) => {
  console.log('Payment initiated:', request);
});

client.on('paymentCompleted', (result) => {
  console.log('Payment successful:', result.txHash);
});

client.on('paymentFailed', (error, request) => {
  console.log('Payment failed:', error);
});

client.on('accessGranted', (content, username) => {
  console.log(`Access granted for ${username}`);
});

client.on('accessDenied', (reason, username) => {
  console.log(`Access denied for ${username}: ${reason}`);
});
```

### Wallet Providers

#### Solana Wallet Provider
Integrates with Solana wallets (Phantom, Solflare, etc.):

```typescript
import { createSolanaWalletProvider } from '@x402actor/client-sdk/wallets/solana';

const solanaWallet = createSolanaWalletProvider();
client.registerWallet(solanaWallet);

// Check if wallet is available
console.log('Solana wallet available:', solanaWallet.isAvailable);

// Get wallet balance
const balance = await solanaWallet.getBalance('USDC', 'solana');
console.log('USDC balance:', balance);
```

#### Custom Wallet Provider
Implement your own wallet provider:

```typescript
import { X402WalletProvider } from '@x402actor/client-sdk';

class MyWalletProvider implements X402WalletProvider {
  name = 'My Wallet';
  
  get isAvailable(): boolean {
    return typeof window !== 'undefined' && !!window.myWallet;
  }
  
  async connect(): Promise<string> {
    const response = await window.myWallet.connect();
    return response.address;
  }
  
  async sendPayment(request: X402PaymentRequest): Promise<X402PaymentResult> {
    // Implement payment logic
    return {
      success: true,
      txHash: 'transaction_hash',
      nonce: 'payment_nonce'
    };
  }
  
  async getBalance(currency: string, network: string): Promise<string> {
    return window.myWallet.getBalance(currency);
  }
}
```

### Utilities

#### X402Utils
Helper functions for X402 operations:

```typescript
import { X402Utils } from '@x402actor/client-sdk';

// Generate payment nonce
const nonce = X402Utils.generateNonce();

// Format currency amounts
const formatted = X402Utils.formatAmount('1000000', 'USDC'); // "$1.00"

// Parse formatted amounts
const amount = X402Utils.parseAmount('$1.00', 'USDC'); // "1000000"

// Validate well-known response
const isValid = X402Utils.validateWellKnownResponse(response);
```

## Error Handling

The SDK provides detailed error information:

```typescript
try {
  const result = await client.payAndAccess('username', 'wallet');
} catch (error) {
  if (error instanceof X402Error) {
    console.log('X402 Error:', error.code, error.message);
  } else {
    console.log('General error:', error.message);
  }
}
```

## TypeScript Support

The SDK includes comprehensive TypeScript definitions:

```typescript
import {
  X402Client,
  X402ClientConfig,
  X402PaymentRequest,
  X402PaymentResult,
  X402ContentAccess,
  X402WellKnownResponse
} from '@x402actor/client-sdk';
```

## Browser Support

- Modern browsers with ES2018+ support
- WebAssembly support for wallet integrations
- LocalStorage for client-side caching

## React Integration

Example React hook for X402 payments:

```typescript
import { useState, useEffect } from 'react';
import X402Client from '@x402actor/client-sdk';

export function useX402(baseUrl: string) {
  const [client, setClient] = useState<X402Client | null>(null);
  
  useEffect(() => {
    const x402Client = new X402Client({ baseUrl });
    setClient(x402Client);
  }, [baseUrl]);
  
  const payAndAccess = async (username: string, walletName: string) => {
    if (!client) throw new Error('Client not initialized');
    return client.payAndAccess(username, walletName);
  };
  
  return { client, payAndAccess };
}
```

## Examples

See the [examples directory](./examples/) for complete integration examples:

- React app with Solana payments
- Node.js server-side usage  
- Next.js full-stack integration
- Vue.js client implementation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Run `npm test` to ensure all tests pass
5. Submit a pull request

## License

MIT License - see [LICENSE](./LICENSE) for details.