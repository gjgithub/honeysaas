import { extractPrice } from "./price-extractors"
import { chromium } from "playwright"

const CACHE_TTL = 60 * 60 * 1000 // 1 hour
const cache = new Map<string, { data: any; timestamp: number }>()

export async function fetchPriceData(url: string): Promise<{
  title?: string
  imageUrl?: string
  priceCents: number | null
  currency?: string
  inStock?: boolean
  html?: string
}> {
  // Check cache
  const cacheKey = `${url}:${new Date().toISOString().slice(0, 13)}` // Cache by hour
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }

  try {
    // Try simple fetch first
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const html = await response.text()
    const result = await extractPrice(html, url)

    // Cache the result
    cache.set(cacheKey, {
      data: { ...result, html },
      timestamp: Date.now(),
    })

    return { ...result, html }
  } catch (error) {
    // If fetch fails, try with Playwright for dynamic sites
    console.log(`Fetch failed for ${url}, trying Playwright...`)
    
    try {
      const browser = await chromium.launch({ headless: true })
      const page = await browser.newPage()
      await page.goto(url, { waitUntil: "networkidle" })
      const html = await page.content()
      await browser.close()

      const result = await extractPrice(html, url)
      
      cache.set(cacheKey, {
        data: { ...result, html },
        timestamp: Date.now(),
      })

      return { ...result, html }
    } catch (playwrightError) {
      console.error(`Failed to fetch ${url}:`, playwrightError)
      throw new Error(`Failed to fetch price data: ${playwrightError}`)
    }
  }
}

