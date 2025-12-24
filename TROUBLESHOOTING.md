# Database Connection Troubleshooting

## Current Issue
Cannot connect to Supabase database. Let's verify a few things:

## Steps to Verify

### 1. Check Supabase Project Status
- Go to your Supabase dashboard
- Make sure the project shows "Active" status
- If it says "Setting up" or "Paused", wait a few minutes

### 2. Verify Connection String Location
In Supabase dashboard:
1. Go to **Settings** (gear icon) → **Database**
2. Scroll to **Connection string** section
3. Make sure you're on the **URI** tab (not JDBC, not Session mode)
4. The format should be:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```

### 3. Check Password
- Make sure you replaced `[YOUR-PASSWORD]` with your actual password
- The password is shown when you create the project, or you can reset it in Settings → Database

### 4. Try Connection Pooler (Recommended)
Sometimes the direct connection doesn't work, but the pooler does:

1. In Supabase dashboard: Settings → Database
2. Look for **Connection pooling** section
3. Copy the connection string from there
4. It should look like:
   ```
   postgresql://postgres.xxxxx:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```

### 5. Test Connection
You can test the connection using:
```bash
psql "your-connection-string-here"
```

Or use a tool like pgAdmin or DBeaver to test the connection.

## Alternative: Use Supabase SQL Editor
1. Go to Supabase dashboard → SQL Editor
2. Run: `SELECT version();`
3. If this works, your database is ready, just need the right connection string

## Once You Have the Correct Connection String
Update `.env` file and run:
```bash
npx prisma db push
npm run dev
```

