# Database Setup Options (No Supabase Needed)

## Option 1: Docker PostgreSQL (Easiest - Recommended) ⭐

If you have Docker installed, this is the fastest way:

```bash
# Start PostgreSQL in Docker
docker run --name honeysaas-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=honeysaas \
  -p 5432:5432 \
  -d postgres:14

# Update .env
DATABASE_URL="postgresql://postgres:password@localhost:5432/honeysaas?schema=public"

# Push schema
npx prisma db push
```

## Option 2: Local PostgreSQL Installation

### macOS:
```bash
# Install PostgreSQL
brew install postgresql@14
brew services start postgresql@14

# Create database
createdb honeysaas

# Update .env
DATABASE_URL="postgresql://$(whoami)@localhost:5432/honeysaas?schema=public"
```

### Linux (Ubuntu/Debian):
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo -u postgres createdb honeysaas

# Update .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/honeysaas?schema=public"
```

## Option 3: Neon (Free Cloud - Easier than Supabase)

1. Go to: https://neon.tech
2. Sign up (free, no credit card)
3. Create project
4. Copy connection string immediately
5. Usually works right away!

## Option 4: Railway (Free Cloud)

1. Go to: https://railway.app
2. Sign up with GitHub
3. Create new project → Add PostgreSQL
4. Copy connection string
5. Usually works immediately

## Option 5: Render (Free Cloud)

1. Go to: https://render.com
2. Sign up
3. Create PostgreSQL database
4. Copy connection string

---

## Quick Setup Script

I can help you set up any of these. Just let me know which one you prefer!

