#!/usr/bin/env node

/**
 * X402 Manual Test Script
 * 
 * Tests the X402 payment flow using Node.js fetch API
 */

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3001';

async function makeRequest(url, options = {}) {
  try {
    // Use dynamic import for fetch compatibility
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(url, options);
    return {
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      text: await response.text()
    };
  } catch (error) {
    // Fallback to built-in https module for Node.js compatibility
    const https = require('https');
    const http = require('http');
    const { URL } = require('url');
    
    return new Promise((resolve) => {
      const urlObj = new URL(url);
      const client = urlObj.protocol === 'https:' ? https : http;
      
      const req = client.request({
        hostname: urlObj.hostname,
        port: urlObj.port,
        path: urlObj.pathname + urlObj.search,
        method: options.method || 'GET',
        headers: options.headers || {}
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            text: data
          });
        });
      });
      
      req.on('error', (err) => {
        resolve({ error: err.message });
      });
      
      req.end();
    });
  }
}

async function testWellKnownEndpoint(username = 'test') {
  console.log(`\n🔍 Testing well-known endpoint for user: ${username}`);
  
  const url = `${BASE_URL}/${username}/.well-known/x402`;
  const result = await makeRequest(url, {
    headers: { 'Accept': 'application/json' }
  });
  
  console.log(`Status: ${result.status || 'ERROR'}`);
  
  if (result.status === 200) {
    try {
      const data = JSON.parse(result.text);
      console.log('✅ Well-known endpoint working');
      console.log(`Version: ${data.version}`);
      console.log(`Resource: ${data.resource}`);
      console.log(`Payment Methods: ${data.paymentMethods?.length || 0}`);
      console.log(`Facilitators: ${data.facilitators?.length || 0}`);
      return data;
    } catch (e) {
      console.log('❌ Invalid JSON response');
      return null;
    }
  } else if (result.status === 404) {
    console.log('⚠️  Profile not found - well-known endpoint not available');
    return null;
  } else {
    console.log(`❌ Unexpected status: ${result.status}`);
    console.log(result.text?.substring(0, 200) + '...');
    return null;
  }
}

async function test402Response(username = 'test') {
  console.log(`\n🚫 Testing 402 Payment Required for user: ${username}`);
  
  const url = `${BASE_URL}/${username}`;
  const result = await makeRequest(url);
  
  console.log(`Status: ${result.status || 'ERROR'}`);
  
  if (result.status === 402) {
    console.log('✅ 402 Payment Required working correctly');
    
    // Check for X402 headers
    const acceptHeader = result.headers['accept'];
    if (acceptHeader && acceptHeader.includes('x402')) {
      console.log('✅ X402 Accept header present');
    } else {
      console.log('⚠️  X402 Accept header missing');
    }
    
    return true;
  } else if (result.status === 404) {
    console.log('⚠️  Profile not found - cannot test 402 response');
    return false;
  } else if (result.status === 200) {
    console.log('⚠️  Content accessible without payment (might be free profile)');
    return false;
  } else {
    console.log(`❌ Unexpected status: ${result.status}`);
    console.log(result.text?.substring(0, 200) + '...');
    return false;
  }
}

async function testPaymentVerification(username = 'test') {
  console.log(`\n💳 Testing payment verification for user: ${username}`);
  
  const url = `${BASE_URL}/${username}`;
  const mockHeaders = {
    'X-Payment-Proof': 'mock_tx_' + Date.now().toString(36),
    'X-Payment-Nonce': 'mock_nonce_' + Date.now().toString(36),
    'X-Payment-Method': 'solana',
    'X-Payment-Amount': '1000000',
    'X-Payment-Facilitator': 'payai'
  };
  
  const result = await makeRequest(url, { headers: mockHeaders });
  
  console.log(`Status: ${result.status || 'ERROR'}`);
  
  if (result.status === 200) {
    console.log('✅ Content accessed with payment headers (mock verification passed)');
    return true;
  } else if (result.status === 402) {
    console.log('⚠️  Payment verification failed (expected with mock data)');
    return false;
  } else if (result.status === 404) {
    console.log('⚠️  Profile not found');
    return false;
  } else {
    console.log(`❌ Unexpected status: ${result.status}`);
    return false;
  }
}

async function testLandingPage() {
  console.log(`\n🏠 Testing landing page`);
  
  const result = await makeRequest(BASE_URL);
  
  if (result.status === 200) {
    console.log('✅ Landing page accessible');
    
    if (result.text.includes('X402.Actor')) {
      console.log('✅ Landing page contains X402.Actor branding');
    }
    
    if (result.text.includes('Payment Required')) {
      console.log('✅ Landing page mentions payment functionality');
    }
    
    return true;
  } else {
    console.log(`❌ Landing page failed: ${result.status}`);
    return false;
  }
}

async function testSDKDemo() {
  console.log(`\n🛠️  Testing SDK Demo page`);
  
  const result = await makeRequest(`${BASE_URL}/sdk-demo`);
  
  if (result.status === 200) {
    console.log('✅ SDK Demo page accessible');
    
    if (result.text.includes('X402 Client SDK Demo')) {
      console.log('✅ SDK Demo page has correct title');
    }
    
    return true;
  } else {
    console.log(`❌ SDK Demo page failed: ${result.status}`);
    return false;
  }
}

async function testProfileCreation() {
  console.log(`\n👤 Testing profile creation page`);
  
  const result = await makeRequest(`${BASE_URL}/new`);
  
  if (result.status === 200) {
    console.log('✅ Profile creation page accessible');
    return true;
  } else {
    console.log(`❌ Profile creation page failed: ${result.status}`);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 Starting X402.Actor Integration Tests');
  console.log(`Testing against: ${BASE_URL}`);
  
  const results = {
    landingPage: await testLandingPage(),
    sdkDemo: await testSDKDemo(),
    profileCreation: await testProfileCreation(),
    wellKnown: await testWellKnownEndpoint(),
    payment402: await test402Response(),
    paymentVerification: await testPaymentVerification()
  };
  
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  
  Object.entries(results).forEach(([test, passed]) => {
    const icon = passed ? '✅' : '❌';
    console.log(`${icon} ${test}: ${passed ? 'PASS' : 'FAIL'}`);
  });
  
  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.values(results).length;
  
  console.log(`\n🎯 Overall: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All tests passed! X402.Actor is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the logs above for details.');
  }
  
  return passedTests === totalTests;
}

// Run tests if called directly
if (require.main === module) {
  runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = {
  runAllTests,
  testWellKnownEndpoint,
  test402Response,
  testPaymentVerification,
  testLandingPage,
  testSDKDemo,
  testProfileCreation
};