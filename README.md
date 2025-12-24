# HoneySaaS - Price Tracker MVP

A price tracking SaaS application built with Next.js, TypeScript, and PostgreSQL.

## Features

- **Price Tracking**: Add items via URL and track their prices over time
- **Price Alerts**: Set target prices and get notified when items drop
- **Price History**: View price charts and statistics
- **Purchase Tracking**: Record purchases and calculate savings
- **Discover**: Find trending price drops and suggestions

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL (Supabase/Neon compatible)
- **Auth**: NextAuth.js with email magic links
- **Email**: Resend
- **Price Extraction**: Cheerio + Playwright for dynamic sites

## Quick Start

1. **Install dependencies** (already done):
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   The `.env` file has been created. Update it with your actual values:
   - Database connection string (PostgreSQL)
   - NextAuth secret (generate with: `openssl rand -base64 32`)
   - Worker secret (generate with: `openssl rand -base64 32`)
   - Email credentials (Resend API key or SMTP)

   Or run: `./scripts/setup-secrets.sh` to generate secrets

3. **Set up database**:
   - **Local**: Install PostgreSQL and create database, then:
     ```bash
     npx prisma db push
     ```
   - **Cloud**: Use Supabase or Neon, update `DATABASE_URL` in `.env`, then:
     ```bash
     npx prisma db push
     ```

4. **Run development server**:
   ```bash
   npm run dev
   ```

5. **Set up background worker**:
   - **Option 1**: Use the Node.js worker script:
     ```bash
     npm run worker
     ```
   - **Option 2**: Use PM2 for production:
     ```bash
     pm2 start scripts/worker.js --name honeysaas-worker
     ```
   - **Option 3**: Set up a cron job (see `SETUP.md` for details)

See `SETUP.md` for detailed setup instructions.

## Project Structure

```
/app
  /api          # API routes
  /auth         # Auth pages
  /item         # Item detail page
  /purchased    # Purchased items page
  /discover     # Discover page
/components     # UI components
/lib
  /price-extractors  # Price extraction logic
  auth.ts            # NextAuth config
  prisma.ts          # Prisma client
/prisma
  schema.prisma      # Database schema
```

## API Endpoints

- `POST /api/items` - Add item to track
- `GET /api/wishlist` - Get wishlist items
- `PATCH /api/user-items/:id` - Update user item
- `GET /api/user-items/:id/history` - Get price history
- `POST /api/user-items/:id/purchase` - Record purchase
- `GET /api/discover` - Get discover suggestions
- `POST /api/worker/run-price-checks` - Run price checks (worker)

## Database Schema

See `prisma/schema.prisma` for the complete schema. Key tables:
- `users` - User accounts
- `items` - Trackable products
- `user_items` - User-specific tracking state
- `price_points` - Price history time series
- `alerts` - Price alerts
- `purchases` - Purchase records

## Development

- Run Prisma Studio: `npm run db:studio`
- Generate Prisma client: `npm run db:generate`
- Push schema changes: `npm run db:push`

## License

MIT

