# 🚀 Quick Start - Follow These Steps

## Step 1: Get Database Connection String (2 minutes)

**Option A: Supabase (Recommended - Free)**
1. Go to https://supabase.com
2. Click "Start your project" → Sign up (free)
3. Create a new project (name it "honeysaas" or anything)
4. Wait 2 minutes for project to initialize
5. Go to: **Settings** → **Database**
6. Scroll to "Connection string" section
7. Find "URI" tab
8. Copy the connection string (looks like: `postgresql://postgres.[ref]:[password]@aws-0-us-west-1.pooler.supabase.com:6543/postgres`)
9. **Important**: Replace `[YOUR-PASSWORD]` with your actual database password (shown when you created the project, or reset it in Settings → Database)

**Option B: Neon (Alternative - Free)**
1. Go to https://neon.tech
2. Sign up and create a project
3. Copy the connection string from the dashboard

## Step 2: Update .env File

Open `.env` file and replace this line:
```
DATABASE_URL="postgresql://user:password@localhost:5432/honeysaas?schema=public"
```

With your Supabase/Neon connection string:
```
DATABASE_URL="postgresql://postgres.xxxxx:your-password@aws-0-us-west-1.pooler.supabase.com:6543/postgres"
```

## Step 3: Push Database Schema

```bash
npx prisma db push
```

## Step 4: Start the App

```bash
npm run dev
```

Visit: http://localhost:3000

---

## Or Use the Interactive Setup

```bash
npm run setup
```

This will guide you through the process interactively.

---

## Already Have a Connection String?

Just update `.env` and run:
```bash
npx prisma db push && npm run dev
```

