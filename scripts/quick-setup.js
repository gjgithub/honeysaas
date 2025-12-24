#!/usr/bin/env node

/**
 * Interactive setup script
 */

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
  console.log('🚀 HoneySaaS Quick Setup\n');
  
  // Check if .env exists
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env file not found');
    process.exit(1);
  }

  // Read current .env
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Check database URL
  const hasValidDb = envContent.includes('supabase.co') || 
                     envContent.includes('neon.tech') ||
                     (envContent.includes('localhost') && process.env.CI !== 'true');
  
  if (!hasValidDb || envContent.includes('user:password@localhost')) {
    console.log('📦 Database Setup Required\n');
    console.log('Options:');
    console.log('1. Supabase (Free, Recommended) - https://supabase.com');
    console.log('2. Neon (Free) - https://neon.tech');
    console.log('3. Local PostgreSQL (requires installation)');
    console.log('4. Skip for now (you can add DATABASE_URL manually later)\n');
    
    const choice = await question('Choose option (1-4): ');
    
    if (choice === '1' || choice === '2') {
      const service = choice === '1' ? 'Supabase' : 'Neon';
      console.log(`\n📝 ${service} Setup Instructions:`);
      console.log(`1. Go to https://${choice === '1' ? 'supabase.com' : 'neon.tech'}`);
      console.log('2. Sign up (free) and create a project');
      console.log('3. Go to Settings → Database');
      console.log('4. Copy the connection string (URI format)');
      console.log('\nPaste your connection string below (or press Enter to skip):');
      
      const dbUrl = await question('DATABASE_URL: ');
      
      if (dbUrl.trim()) {
        // Update DATABASE_URL in .env
        const lines = envContent.split('\n');
        const updatedLines = lines.map(line => {
          if (line.startsWith('DATABASE_URL=')) {
            return `DATABASE_URL="${dbUrl.trim()}"`;
          }
          return line;
        });
        envContent = updatedLines.join('\n');
        fs.writeFileSync(envPath, envContent);
        console.log('✅ Database URL updated!\n');
        
        // Try to push schema
        console.log('📊 Pushing database schema...');
        try {
          execSync('npx prisma db push', { stdio: 'inherit' });
          console.log('✅ Database schema pushed successfully!\n');
        } catch (error) {
          console.log('❌ Failed to push schema. Please check your connection string.\n');
        }
      }
    } else if (choice === '3') {
      console.log('\n📦 Local PostgreSQL Setup:');
      console.log('On macOS, install with: brew install postgresql@14');
      console.log('Then create database: createdb honeysaas');
      console.log('Update DATABASE_URL in .env with: postgresql://$(whoami)@localhost:5432/honeysaas?schema=public\n');
    }
  } else {
    console.log('✅ Database URL appears to be configured\n');
  }

  // Check if we can start the app
  console.log('🎯 Ready to start!\n');
  const start = await question('Start development server now? (y/n): ');
  
  if (start.toLowerCase() === 'y') {
    console.log('\n🚀 Starting development server...\n');
    console.log('📧 Note: Magic links will be logged to console if email is not configured\n');
    console.log('🌐 App will be available at: http://localhost:3000\n');
    
    try {
      execSync('npm run dev', { stdio: 'inherit' });
    } catch (error) {
      // User likely stopped the server
      console.log('\n👋 Server stopped');
    }
  } else {
    console.log('\n💡 To start later, run: npm run dev');
    console.log('💡 To start worker: npm run worker\n');
  }

  rl.close();
}

main().catch(console.error);

