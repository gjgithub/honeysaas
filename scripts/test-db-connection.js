#!/usr/bin/env node

/**
 * Test database connection
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testConnection() {
  console.log('🔍 Testing database connection...\n');
  
  try {
    // Try a simple query
    await prisma.$queryRaw`SELECT 1 as test`;
    console.log('✅ Database connection successful!');
    console.log('✅ Your database is running and accessible\n');
    
    // Try to get database version
    const result = await prisma.$queryRaw`SELECT version()`;
    console.log('📊 Database info:');
    console.log(result[0]?.version || 'Connected');
    console.log('');
    
    return true;
  } catch (error) {
    console.log('❌ Database connection failed!\n');
    console.log('Error details:');
    console.log(error.message);
    console.log('');
    
    if (error.message.includes("Can't reach database server")) {
      console.log('💡 Possible issues:');
      console.log('   1. Supabase project might not be fully initialized');
      console.log('   2. Check project status in Supabase dashboard');
      console.log('   3. Verify connection string in .env file');
      console.log('   4. Try using Connection Pooler string instead');
    } else if (error.message.includes("password authentication failed")) {
      console.log('💡 Password authentication failed:');
      console.log('   1. Check if password in connection string is correct');
      console.log('   2. Make sure you replaced [YOUR-PASSWORD] with actual password');
    } else if (error.message.includes("does not exist")) {
      console.log('💡 Database does not exist:');
      console.log('   1. Verify database name in connection string');
      console.log('   2. Check Supabase project settings');
    }
    
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

testConnection().then(success => {
  process.exit(success ? 0 : 1);
});

