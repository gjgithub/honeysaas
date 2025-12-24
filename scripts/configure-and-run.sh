#!/bin/bash

# Quick configure and run script
# Usage: ./scripts/configure-and-run.sh "your-database-url-here"

if [ -z "$1" ]; then
  echo "Usage: ./scripts/configure-and-run.sh \"your-database-url-here\""
  echo ""
  echo "Example:"
  echo "  ./scripts/configure-and-run.sh \"postgresql://postgres.xxx:password@aws-0-us-west-1.pooler.supabase.com:6543/postgres\""
  exit 1
fi

DB_URL="$1"

echo "🔧 Configuring database URL..."
# Update .env file
if [[ "$OSTYPE" == "darwin"* ]]; then
  sed -i '' "s|^DATABASE_URL=.*|DATABASE_URL=\"$DB_URL\"|" .env
else
  sed -i "s|^DATABASE_URL=.*|DATABASE_URL=\"$DB_URL\"|" .env
fi

echo "✅ Database URL updated"
echo ""
echo "📊 Pushing database schema..."
npx prisma db push

if [ $? -eq 0 ]; then
  echo ""
  echo "✅ Database configured successfully!"
  echo ""
  echo "🚀 Starting development server..."
  echo "📧 Note: Magic links will be logged to console if email not configured"
  echo ""
  npm run dev
else
  echo ""
  echo "❌ Failed to push schema. Please check your connection string."
  exit 1
fi

