# Neon Setup - Quick Guide

## Step-by-Step (Takes 2 minutes)

1. **Go to**: https://neon.tech
2. **Click**: "Sign Up" (top right)
3. **Sign up** with:
   - GitHub (easiest)
   - Google
   - Or email
4. **Click**: "Create a project"
5. **Fill in**:
   - Project name: `honeysaas` (or anything)
   - Region: Choose closest to you
   - PostgreSQL version: 14 or 15 (both work)
6. **Click**: "Create project"
7. **Copy connection string** - It's shown immediately on the project page!
   - Look for "Connection string" section
   - Click "Copy" button
   - Format: `postgresql://user:password@ep-xxx-xxx.region.aws.neon.tech/neondb`
8. **Paste it here** and I'll configure everything!

## What the connection string looks like:

```
postgresql://neondb_owner:npg_xxxxxxxxxxxx@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
```

## Once you have it:

Just paste the connection string here and I'll:
- ✅ Update .env automatically
- ✅ Push database schema
- ✅ Start the development server

That's it! 🎉

