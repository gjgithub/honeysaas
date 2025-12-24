# Quick Start Guide

## Option 1: Use Supabase (Recommended - Free & Easy) ⭐

1. **Create Supabase account** (free):
   - Go to https://supabase.com
   - Sign up (free tier is perfect for development)
   - Create a new project

2. **Get database connection string**:
   - In Supabase dashboard, go to: Settings → Database
   - Find "Connection string" section
   - Copy the "URI" connection string (looks like: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres`)
   - Replace `[YOUR-PASSWORD]` with your database password (shown when you created the project)

3. **Update .env file**:
   ```bash
   # Edit .env and replace DATABASE_URL with your Supabase connection string
   nano .env
   ```

4. **Push database schema**:
   ```bash
   npx prisma db push
   ```

5. **Start the app**:
   ```bash
   npm run dev
   ```

## Option 2: Install PostgreSQL Locally

### macOS:
```bash
# Install PostgreSQL
brew install postgresql@14
brew services start postgresql@14

# Create database
createdb honeysaas

# Update .env (already configured for local)
# DATABASE_URL="postgresql://$(whoami)@localhost:5432/honeysaas?schema=public"
```

### Linux (Ubuntu/Debian):
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo -u postgres createdb honeysaas
```

Then update `.env` with your local connection string and run:
```bash
npx prisma db push
npm run dev
```

## Option 3: Use Docker (if you have Docker)

```bash
docker run --name honeysaas-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=honeysaas -p 5432:5432 -d postgres:14

# Update .env:
# DATABASE_URL="postgresql://postgres:password@localhost:5432/honeysaas?schema=public"

npx prisma db push
npm run dev
```

## After Database Setup

1. **Start development server**:
   ```bash
   npm run dev
   ```

2. **In another terminal, start the worker** (optional):
   ```bash
   npm run worker
   ```

3. **Visit**: http://localhost:3000

4. **Sign in**: Enter your email (magic link will be logged to console if Resend isn't configured)

## Troubleshooting

- **Database connection error**: Make sure your DATABASE_URL is correct and database is accessible
- **Email not working**: In development, magic links are logged to console. Check terminal output.
- **Port 3000 in use**: Change port: `PORT=3001 npm run dev`

