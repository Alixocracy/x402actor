'use client';

/**
 * X402 Client SDK Demo Page
 * 
 * Demonstrates how to use the X402 client SDK for accessing protected content
 */

import { useState, useEffect } from 'react';
import X402Client, { X402Utils } from '@/lib/x402-client';
import { createSolanaWalletProvider } from '@/lib/wallets/solana';
import { X402ContentAccess, X402PaymentRequest } from '@/types/client';
import { X402WellKnownResponse } from '@/types/x402';

export default function X402SDKDemo() {
  const [client, setClient] = useState<X402Client | null>(null);
  const [username, setUsername] = useState('test');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [logs, setLogs] = useState<string[]>([]);

  // Initialize client
  useEffect(() => {
    const x402Client = new X402Client({
      baseUrl: window.location.origin // Use current domain
    });

    // Register Solana wallet
    const solanaWallet = createSolanaWalletProvider();
    x402Client.registerWallet(solanaWallet);

    // Set up event listeners
    x402Client.on('paymentStarted', (request) => {
      addLog(`Payment started: ${JSON.stringify(request, null, 2)}`);
    });

    x402Client.on('paymentCompleted', (result) => {
      addLog(`Payment completed: ${JSON.stringify(result, null, 2)}`);
    });

    x402Client.on('paymentFailed', (error) => {
      addLog(`Payment failed: ${error}`);
    });

    x402Client.on('accessGranted', (content, username) => {
      addLog(`Access granted for ${username}`);
    });

    x402Client.on('accessDenied', (reason, username) => {
      addLog(`Access denied for ${username}: ${reason}`);
    });

    setClient(x402Client);
  }, []);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const clearLogs = () => {
    setLogs([]);
    setResult(null);
  };

  const testDiscovery = async () => {
    if (!client) return;
    
    setLoading(true);
    try {
      addLog(`Attempting discovery for username: ${username}`);
      addLog(`Base URL: ${client.clientConfig.baseUrl}`);
      
      const result = await client.discoverPaymentRequirements(username);
      setResult(result);
      addLog(`Discovery successful: Found payment requirements`);
      addLog(`Payment methods: ${result.paymentMethods?.map(p => p.method).join(', ') || 'None'}`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      addLog(`Discovery failed: ${errorMsg}`);
      
      // Provide helpful suggestions
      if (errorMsg.includes('not found') || errorMsg.includes('404')) {
        addLog('Suggestion: Create a profile with this username first in the dashboard.');
      } else if (errorMsg.includes('Load failed') || errorMsg.includes('CORS')) {
        addLog('Suggestion: Check CORS configuration and ensure the server is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  const testAccessCheck = async () => {
    if (!client) return;
    
    setLoading(true);
    try {
      addLog(`Checking content access for: ${username}`);
      const access = await client.checkContentAccess(username);
      setResult(access);
      addLog(`Access check complete. Requires payment: ${access.requiresPayment}`);
    } catch (error) {
      addLog(`Access check error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testFullFlow = async () => {
    if (!client) return;
    
    setLoading(true);
    try {
      addLog(`Starting full payment flow for: ${username}`);
      const access = await client.payAndAccess(username, 'Solana Wallet');
      setResult(access);
      
      if (access.granted) {
        addLog('Full flow successful - content accessed!');
      } else {
        addLog(`Full flow failed: ${access.error}`);
      }
    } catch (error) {
      addLog(`Full flow error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            X402 Client SDK Demo
          </h1>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Username to test:
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter username"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <button
              onClick={testDiscovery}
              disabled={loading || !client}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              Test Discovery
            </button>
            
            <button
              onClick={testAccessCheck}
              disabled={loading || !client}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400"
            >
              Test Access Check
            </button>
            
            <button
              onClick={testFullFlow}
              disabled={loading || !client}
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400"
            >
              Test Full Flow
            </button>
          </div>

          <div className="mb-4">
            <button
              onClick={clearLogs}
              className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600"
            >
              Clear Logs
            </button>
          </div>

          {loading && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-blue-800">Processing...</p>
            </div>
          )}

          {/* Logs */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-2">Event Logs:</h2>
            <div className="bg-gray-900 text-green-400 p-4 rounded-md h-64 overflow-y-auto font-mono text-sm">
              {logs.length === 0 ? (
                <p className="text-gray-500">No logs yet. Click a test button to start.</p>
              ) : (
                logs.map((log, index) => (
                  <div key={index}>{log}</div>
                ))
              )}
            </div>
          </div>

          {/* Result */}
          {result && (
            <div>
              <h2 className="text-lg font-semibold mb-2">Last Result:</h2>
              <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto text-sm">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}

          {/* SDK Info */}
          <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-md">
            <h3 className="font-semibold mb-2">About this Demo:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• <strong>Discovery:</strong> Fetches X402 metadata from /.well-known/x402</li>
              <li>• <strong>Access Check:</strong> Attempts to access content and checks if payment is required</li>
              <li>• <strong>Full Flow:</strong> Complete end-to-end: discovery → payment → content access</li>
              <li>• <strong>Mock Payments:</strong> Uses simulated Solana wallet transactions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}