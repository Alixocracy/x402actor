#!/usr/bin/env node

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  green: '\x1b[32m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  reset: '\x1b[0m'
};

// Load environment variables
require('dotenv').config({ path: '.env.local' });

async function runMigrations() {
  console.log('🚀 Setting up Supabase database schema...');

  const dbUrl = process.env.SUPABASE_DB_URL;
  
  if (!dbUrl) {
    console.log(`${colors.red}❌ SUPABASE_DB_URL not found in .env.local${colors.reset}`);
    console.log('Please add your Supabase database URL to .env.local');
    process.exit(1);
  }

  console.log(`${colors.green}🔧 Environment configured${colors.reset}`);

  // Create database client
  const client = new Client({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log(`${colors.green}✅ Connected to database${colors.reset}`);

    // Migration files in order
    const migrations = [
      { file: 'supabase/migrations/001_initial_schema.sql', name: 'Initial database schema' },
      { file: 'supabase/migrations/002_rls_policies.sql', name: 'Row Level Security policies' },
      { file: 'supabase/migrations/003_helper_functions.sql', name: 'Database helper functions' }
    ];

    // Run each migration
    for (const migration of migrations) {
      console.log(`${colors.blue}📋 Running: ${migration.name}${colors.reset}`);
      
      try {
        const sqlContent = fs.readFileSync(migration.file, 'utf8');
        await client.query(sqlContent);
        console.log(`${colors.green}✅ Success: ${migration.name}${colors.reset}`);
      } catch (error) {
        console.log(`${colors.red}❌ Failed: ${migration.name}${colors.reset}`);
        console.error(error.message);
        
        // Ask if we should continue
        const readline = require('readline').createInterface({
          input: process.stdin,
          output: process.stdout
        });
        
        const answer = await new Promise(resolve => {
          readline.question('Continue with next migration? (y/n): ', resolve);
        });
        
        readline.close();
        
        if (answer.toLowerCase() !== 'y') {
          process.exit(1);
        }
      }
    }

    // Ask about seed data
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    const seedAnswer = await new Promise(resolve => {
      readline.question('🌱 Do you want to run seed data? (y/n): ', resolve);
    });
    
    readline.close();
    
    if (seedAnswer.toLowerCase() === 'y') {
      console.log(`${colors.blue}📋 Running: Seed data${colors.reset}`);
      try {
        const seedContent = fs.readFileSync('supabase/seed.sql', 'utf8');
        await client.query(seedContent);
        console.log(`${colors.green}✅ Success: Seed data${colors.reset}`);
      } catch (error) {
        console.log(`${colors.red}❌ Failed: Seed data${colors.reset}`);
        console.error(error.message);
      }
    }

    console.log(`${colors.green}🎉 Database setup complete!${colors.reset}`);
    console.log(`${colors.blue}📝 Next steps:${colors.reset}`);
    console.log('1. Your database is ready to use');
    console.log('2. Test the connection: npm run dev');
    console.log('3. Create your first profile at /new');

  } catch (error) {
    console.log(`${colors.red}❌ Database connection failed:${colors.reset}`);
    console.error(error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run the migrations
runMigrations().catch(console.error);