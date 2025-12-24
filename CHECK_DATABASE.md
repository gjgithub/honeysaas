# How to Check if Your Supabase Database is Running

## Method 1: Supabase Dashboard (Easiest)

1. **Go to your Supabase dashboard**: https://supabase.com/dashboard
2. **Check project status**:
   - ✅ **"Active"** = Database is running
   - ⏳ **"Setting up"** = Wait 2-5 minutes
   - ⚠️ **"Paused"** = Click "Resume" to start it
   - ❌ **"Inactive"** = Project might be paused or deleted

3. **Test with SQL Editor**:
   - Click **SQL Editor** in left sidebar
   - Click **New query**
   - Run: `SELECT version();`
   - If it returns PostgreSQL version → Database is working! ✅

## Method 2: Test Connection Script

Run this command:
```bash
node scripts/test-db-connection.js
```

This will:
- Test the connection using your `.env` file
- Show detailed error messages if it fails
- Tell you exactly what's wrong

## Method 3: Check Connection String

1. **Go to**: Settings → Database
2. **Verify connection string**:
   - Should be from **"Connection string"** section
   - Use **"URI"** tab (not JDBC)
   - Format: `postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres`

3. **Try Connection Pooler** (more reliable):
   - Same page, scroll to **"Connection pooling"** section
   - Copy that connection string instead
   - Uses port **6543** instead of 5432

## Method 4: Using psql (if installed)

If you have PostgreSQL client installed:
```bash
psql "your-connection-string-here"
```

If it connects, you'll see:
```
psql (version)
Type "help" for help.

postgres=>
```

## Common Issues

### ❌ "Can't reach database server"
- **Cause**: Project not initialized or wrong hostname
- **Fix**: Wait 2-5 minutes, or check project status in dashboard

### ❌ "Password authentication failed"
- **Cause**: Wrong password in connection string
- **Fix**: Reset password in Settings → Database, or verify you replaced `[YOUR-PASSWORD]`

### ❌ "Tenant or user not found"
- **Cause**: Wrong connection pooler format
- **Fix**: Use direct connection string instead, or verify pooler format

### ⏳ Project shows "Setting up"
- **Cause**: Supabase is still provisioning your database
- **Fix**: Wait 2-5 minutes, then check again

## Quick Checklist

- [ ] Project status is "Active" in dashboard
- [ ] Connection string copied from correct location (URI tab)
- [ ] Password replaced `[YOUR-PASSWORD]` with actual password
- [ ] Tried SQL Editor query (SELECT version();)
- [ ] Ran test script: `node scripts/test-db-connection.js`

## Once Database is Running

Run these commands:
```bash
npx prisma db push    # Create tables
npm run dev           # Start app
```

