# Setup Guide

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- Resend account (for email) or SMTP credentials

## Step-by-Step Setup

### 1. Environment Variables

The `.env` file has been created with placeholder values. Update it with your actual credentials:

```bash
# Edit .env file
nano .env  # or use your preferred editor
```

**Required variables:**
- `DATABASE_URL` - Your PostgreSQL connection string
- `NEXTAUTH_SECRET` - Generate a random secret: `openssl rand -base64 32`
- `WORKER_SECRET` - Generate a random secret for worker endpoint protection

**Optional (for email):**
- `RESEND_API_KEY` - Get from https://resend.com/api-keys
- Or configure SMTP settings

### 2. Database Setup

#### Option A: Local PostgreSQL

1. Install PostgreSQL if not already installed:
   ```bash
   # macOS
   brew install postgresql
   brew services start postgresql
   
   # Linux
   sudo apt-get install postgresql
   sudo systemctl start postgresql
   ```

2. Create database:
   ```bash
   createdb honeysaas
   # Or using psql:
   psql postgres
   CREATE DATABASE honeysaas;
   \q
   ```

3. Update `.env`:
   ```
   DATABASE_URL="postgresql://your_username:your_password@localhost:5432/honeysaas?schema=public"
   ```

4. Push schema:
   ```bash
   npx prisma db push
   ```

#### Option B: Supabase (Cloud)

1. Create account at https://supabase.com
2. Create a new project
3. Go to Settings > Database
4. Copy the connection string (use the "Connection pooling" or "Direct connection" URI)
5. Update `.env` with the connection string
6. Push schema:
   ```bash
   npx prisma db push
   ```

#### Option C: Neon (Cloud)

1. Create account at https://neon.tech
2. Create a new project
3. Copy the connection string
4. Update `.env` with the connection string
5. Push schema:
   ```bash
   npx prisma db push
   ```

### 3. Email Configuration

#### Using Resend (Recommended)

1. Sign up at https://resend.com
2. Get your API key from https://resend.com/api-keys
3. Add to `.env`:
   ```
   RESEND_API_KEY="re_xxxxxxxxxxxxx"
   EMAIL_FROM="noreply@yourdomain.com"
   ```
   Note: You need to verify your domain in Resend to send emails.

#### Using SMTP

Update `.env` with your SMTP credentials:
```
SMTP_HOST="smtp.example.com"
SMTP_PORT="465"
SMTP_USER="your-email@example.com"
SMTP_PASSWORD="your-password"
EMAIL_FROM="your-email@example.com"
```

### 4. Generate NextAuth Secret

```bash
openssl rand -base64 32
```

Add the output to `.env` as `NEXTAUTH_SECRET`.

### 5. Start Development Server

```bash
npm run dev
```

The app will be available at http://localhost:3000

### 6. Set Up Background Worker

The background worker checks prices on a schedule. You have several options:

#### Option A: Simple Cron Job (Local/Server)

1. Make the script executable:
   ```bash
   chmod +x scripts/run-price-checks.sh
   ```

2. Add to crontab (runs every 5 minutes):
   ```bash
   crontab -e
   # Add this line:
   */5 * * * * cd /path/to/HoneySaaS && ./scripts/run-price-checks.sh
   ```

3. Update the script with your `WORKER_SECRET` and `APP_URL`

#### Option B: Node.js Script (Better for production)

Use the provided `scripts/worker.js` script with a process manager like PM2:

```bash
# Install PM2
npm install -g pm2

# Start worker
pm2 start scripts/worker.js --name honeysaas-worker

# Make it restart on boot
pm2 startup
pm2 save
```

#### Option C: Trigger.dev (Recommended for production)

1. Sign up at https://trigger.dev
2. Create a new project
3. Set up a scheduled trigger to call `/api/worker/run-price-checks` every 5 minutes
4. Configure the `x-worker-secret` header

#### Option D: Vercel Cron (If deploying to Vercel)

Add to `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/worker/run-price-checks",
    "schedule": "*/5 * * * *"
  }]
}
```

And set `WORKER_SECRET` in Vercel environment variables.

## Verification

1. Start the dev server: `npm run dev`
2. Visit http://localhost:3000
3. Sign in with your email (check console for magic link if Resend isn't configured)
4. Add an item to track
5. Verify the database has tables: `npx prisma studio`

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check connection string format
- Ensure database exists

### Email Not Sending
- Check Resend API key is correct
- Verify domain is verified in Resend
- Check console logs for errors
- In development, magic links are logged to console

### Worker Not Running
- Verify `WORKER_SECRET` matches in `.env` and worker script
- Check worker endpoint is accessible
- Review server logs for errors

## Next Steps

- Add more price extractors for specific domains
- Set up monitoring and logging
- Configure production deployment
- Set up CI/CD pipeline

