# Supabase Setup - Quick Guide

## Step-by-Step (Takes 2 minutes)

1. **Go to**: https://supabase.com
2. **Click**: "Start your project" (top right)
3. **Sign up** with GitHub, Google, or email (free)
4. **Click**: "New Project"
5. **Fill in**:
   - Name: `honeysaas` (or anything)
   - Database Password: **Create a strong password** (save this!)
   - Region: Choose closest to you
   - Pricing: Free tier is fine
6. **Click**: "Create new project"
7. **Wait**: ~2 minutes for project to initialize
8. **Go to**: Settings (gear icon) → Database
9. **Scroll down** to "Connection string" section
10. **Click**: "URI" tab
11. **Copy** the connection string (looks like):
    ```
    postgresql://postgres.[ref]:[YOUR-PASSWORD]@aws-0-us-west-1.pooler.supabase.com:6543/postgres
    ```
12. **Important**: Replace `[YOUR-PASSWORD]` with the password you created in step 5
13. **Paste it here** when done!

## What the connection string looks like:

```
postgresql://postgres.abcdefghijklmnop:YOUR_PASSWORD_HERE@aws-0-us-west-1.pooler.supabase.com:6543/postgres
```

## Once you have it:

Just paste it here and I'll configure everything and start the app for you!

