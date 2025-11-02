#!/bin/bash

# Supabase Database Setup Script
# This script sets up the complete database schema for x402.actor

echo "🚀 Setting up Supabase database schema..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if psql is installed
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL client (psql) is not installed.${NC}"
    echo "Please install PostgreSQL client:"
    echo "macOS: brew install postgresql"
    echo "Ubuntu: sudo apt install postgresql-client"
    exit 1
fi

# Function to run SQL file
run_sql_file() {
    local file=$1
    local description=$2
    
    echo -e "${BLUE}📋 Running: $description${NC}"
    
    if psql "$SUPABASE_DB_URL" -f "$file" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Success: $description${NC}"
    else
        echo -e "${RED}❌ Failed: $description${NC}"
        echo "Trying to run SQL file directly..."
        psql "$SUPABASE_DB_URL" -f "$file"
        return 1
    fi
}

# Load environment variables from .env.local if it exists
if [[ -f ".env.local" ]]; then
    export $(grep -v '^#' .env.local | xargs)
    echo -e "${GREEN}🔧 Loaded environment from .env.local${NC}"
fi

# Check if environment variables are set
if [[ -z "$SUPABASE_DB_URL" ]]; then
    echo -e "${RED}❌ SUPABASE_DB_URL environment variable is not set${NC}"
    echo "Please set your Supabase database URL in .env.local:"
    echo "SUPABASE_DB_URL='postgresql://postgres:[password]@[host]:5432/postgres'"
    exit 1
fi

# Run migrations in order
echo -e "${BLUE}📊 Running database migrations...${NC}"

# Migration files
MIGRATIONS=(
    "supabase/migrations/001_initial_schema.sql:Initial database schema"
    "supabase/migrations/002_rls_policies.sql:Row Level Security policies"
    "supabase/migrations/003_helper_functions.sql:Database helper functions"
)

# Run each migration
for migration in "${MIGRATIONS[@]}"; do
    IFS=':' read -r file description <<< "$migration"
    
    if [[ -f "$file" ]]; then
        if ! run_sql_file "$file" "$description"; then
            echo -e "${RED}❌ Migration failed: $description${NC}"
            echo "You may need to run migrations manually or check for existing tables."
            read -p "Continue with next migration? (y/n): " -n 1 -r
            echo
            if [[ ! $REPLY =~ ^[Yy]$ ]]; then
                exit 1
            fi
        fi
    else
        echo -e "${RED}❌ Migration file not found: $file${NC}"
        exit 1
    fi
done

# Optional: Run seed data
read -p "🌱 Do you want to run seed data? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if [[ -f "supabase/seed.sql" ]]; then
        run_sql_file "supabase/seed.sql" "Seed data"
    else
        echo -e "${RED}❌ Seed file not found${NC}"
    fi
fi

echo -e "${GREEN}🎉 Database setup complete!${NC}"
echo -e "${BLUE}📝 Next steps:${NC}"
echo "1. Update your .env.local file with Supabase credentials"
echo "2. Test the connection: npm run dev"
echo "3. Create your first profile at /new"