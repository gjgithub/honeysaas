#!/bin/bash

# Simple script to run price checks
# Can be called by cron: */5 * * * * /path/to/scripts/run-price-checks.sh
# Make sure to set WORKER_SECRET and APP_URL environment variables

# Load .env if it exists
if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
fi

WORKER_SECRET="${WORKER_SECRET:-your-worker-secret}"
APP_URL="${NEXT_PUBLIC_APP_URL:-${NEXTAUTH_URL:-http://localhost:3000}}"

if [ "$WORKER_SECRET" = "your-worker-secret" ]; then
  echo "ERROR: WORKER_SECRET is not set. Please set it in .env or as an environment variable."
  exit 1
fi

curl -X POST "${APP_URL}/api/worker/run-price-checks" \
  -H "x-worker-secret: ${WORKER_SECRET}" \
  -H "Content-Type: application/json" \
  -w "\nHTTP Status: %{http_code}\n" \
  -s -S

echo ""

