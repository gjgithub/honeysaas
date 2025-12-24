#!/bin/bash

echo "🚀 Database Setup Helper"
echo ""
echo "Since PostgreSQL is not installed locally, we'll use Supabase (free cloud database)."
echo ""
echo "Steps:"
echo "1. Go to https://supabase.com and sign up (free)"
echo "2. Create a new project"
echo "3. Go to Settings → Database"
echo "4. Copy the connection string (URI format)"
echo "5. Paste it below when prompted"
echo ""
read -p "Press Enter when you have your Supabase connection string ready..."

echo ""
read -p "Paste your Supabase DATABASE_URL here: " SUPABASE_URL

if [ -z "$SUPABASE_URL" ]; then
  echo "❌ No connection string provided. Exiting."
  exit 1
fi

# Update .env file
if [ -f .env ]; then
  # Use sed to replace DATABASE_URL line
  if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s|^DATABASE_URL=.*|DATABASE_URL=\"$SUPABASE_URL\"|" .env
  else
    # Linux
    sed -i "s|^DATABASE_URL=.*|DATABASE_URL=\"$SUPABASE_URL\"|" .env
  fi
  echo "✅ Updated .env with your database URL"
  echo ""
  echo "Now running: npx prisma db push"
  npx prisma db push
else
  echo "❌ .env file not found"
  exit 1
fi

