#!/usr/bin/env node

/**
 * Auto-configure script - updates .env and starts the app
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const connectionString = process.argv[2];

if (!connectionString) {
  console.log('❌ Please provide your Supabase connection string');
  console.log('');
  console.log('Usage: node scripts/auto-configure.js "your-connection-string"');
  console.log('');
  console.log('Example:');
  console.log('  node scripts/auto-configure.js "postgresql://postgres.xxx:password@aws-0-us-west-1.pooler.supabase.com:6543/postgres"');
  process.exit(1);
}

const envPath = path.join(process.cwd(), '.env');

if (!fs.existsSync(envPath)) {
  console.log('❌ .env file not found');
  process.exit(1);
}

console.log('🔧 Configuring database...');

// Read .env
let envContent = fs.readFileSync(envPath, 'utf8');

// Update DATABASE_URL
const lines = envContent.split('\n');
const updatedLines = lines.map(line => {
  if (line.startsWith('DATABASE_URL=')) {
    return `DATABASE_URL="${connectionString}"`;
  }
  return line;
});

envContent = updatedLines.join('\n');
fs.writeFileSync(envPath, envContent);

console.log('✅ Database URL updated in .env');
console.log('');
console.log('📊 Pushing database schema...');

try {
  execSync('npx prisma db push', { stdio: 'inherit' });
  console.log('');
  console.log('✅ Database configured successfully!');
  console.log('');
  console.log('🚀 Starting development server...');
  console.log('📧 Note: Magic links will be logged to console if email not configured');
  console.log('');
  console.log('🌐 App will be available at: http://localhost:3000');
  console.log('');
  console.log('Press Ctrl+C to stop the server');
  console.log('');
  
  // Start dev server
  execSync('npm run dev', { stdio: 'inherit' });
} catch (error) {
  if (error.status === 130) {
    // User stopped with Ctrl+C
    console.log('\n👋 Server stopped');
  } else {
    console.log('');
    console.log('❌ Failed to push schema. Please check your connection string.');
    console.log('');
    console.log('Common issues:');
    console.log('  - Make sure you replaced [YOUR-PASSWORD] with your actual password');
    console.log('  - Check that your Supabase project is fully initialized');
    console.log('  - Verify the connection string is correct');
    process.exit(1);
  }
}

