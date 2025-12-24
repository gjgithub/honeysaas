#!/usr/bin/env node

/**
 * Background worker script for price checks
 * Run this with a process manager like PM2 or as a cron job
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') })

const WORKER_SECRET = process.env.WORKER_SECRET
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000'
const INTERVAL_MINUTES = parseInt(process.env.WORKER_INTERVAL_MINUTES || '5')

if (!WORKER_SECRET) {
  console.error('ERROR: WORKER_SECRET is not set in environment variables')
  process.exit(1)
}

async function runPriceChecks() {
  const url = `${APP_URL}/api/worker/run-price-checks`
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'x-worker-secret': WORKER_SECRET,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`HTTP ${response.status}: ${error}`)
    }

    const result = await response.json()
    console.log(`[${new Date().toISOString()}] Price checks completed:`, {
      processed: result.processed,
      success: result.results?.filter(r => r.status === 'success').length || 0,
      errors: result.results?.filter(r => r.status === 'error').length || 0,
    })
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error running price checks:`, error.message)
  }
}

// Run immediately on start
runPriceChecks()

// Then run on interval
const intervalMs = INTERVAL_MINUTES * 60 * 1000
setInterval(runPriceChecks, intervalMs)

console.log(`Worker started. Running every ${INTERVAL_MINUTES} minutes.`)
console.log(`Target: ${APP_URL}/api/worker/run-price-checks`)

// Keep process alive
process.on('SIGINT', () => {
  console.log('\nWorker shutting down...')
  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log('\nWorker shutting down...')
  process.exit(0)
})

