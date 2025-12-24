import * as cheerio from "cheerio"
import { PriceExtractor, PriceExtractionResult } from "./types"

export class GenericExtractor implements PriceExtractor {
  matches(url: URL): boolean {
    return true // Generic extractor matches all URLs
  }

  async extract(html: string, url: URL): Promise<PriceExtractionResult> {
    const $ = cheerio.load(html)
    
    let title: string | undefined
    let imageUrl: string | undefined
    let priceCents: number | null = null
    let currency = "USD"
    let inStock: boolean | undefined

    // Try to extract from JSON-LD structured data
    const jsonLdScripts = $('script[type="application/ld+json"]')
    for (let i = 0; i < jsonLdScripts.length; i++) {
      try {
        const json = JSON.parse($(jsonLdScripts[i]).html() || "{}")
        if (json["@type"] === "Product" || json["@type"] === "http://schema.org/Product") {
          title = json.name || title
          imageUrl = json.image?.[0] || json.image || imageUrl
          
          if (json.offers) {
            const offer = Array.isArray(json.offers) ? json.offers[0] : json.offers
            if (offer.price) {
              priceCents = this.parsePrice(offer.price, offer.priceCurrency || currency)
              currency = offer.priceCurrency || currency
              inStock = offer.availability === "http://schema.org/InStock" || 
                       offer.availability === "https://schema.org/InStock" ||
                       offer.availability?.includes("InStock")
            }
          }
        }
      } catch (e) {
        // Continue to next script
      }
    }

    // Try OpenGraph meta tags
    if (!title) {
      title = $('meta[property="og:title"]').attr("content") || 
              $('meta[name="title"]').attr("content") ||
              $("title").text()
    }
    
    if (!imageUrl) {
      imageUrl = $('meta[property="og:image"]').attr("content") ||
                 $('meta[name="image"]').attr("content")
    }

    // Try to find price in common patterns if not found yet
    if (priceCents === null) {
      // Look for common price selectors
      const priceSelectors = [
        '[itemprop="price"]',
        '.price',
        '.product-price',
        '[data-price]',
        '.cost',
        '.amount',
      ]
      
      for (const selector of priceSelectors) {
        const priceText = $(selector).first().text().trim()
        if (priceText) {
          const parsed = this.parsePrice(priceText, currency)
          if (parsed !== null) {
            priceCents = parsed
            break
          }
        }
      }
    }

    // Try to detect stock status
    if (inStock === undefined) {
      const stockText = $('body').text().toLowerCase()
      inStock = !stockText.includes("out of stock") && 
                !stockText.includes("unavailable") &&
                !stockText.includes("sold out")
    }

    return {
      title: title?.trim(),
      imageUrl,
      priceCents,
      currency,
      inStock,
    }
  }

  private parsePrice(price: string | number, currency: string = "USD"): number | null {
    if (typeof price === "number") {
      return Math.round(price * 100)
    }

    // Remove currency symbols and extract number
    const cleaned = price
      .replace(/[^\d.,]/g, "")
      .replace(/,/g, "")
      .replace(/\./g, ".")
    
    const match = cleaned.match(/(\d+\.?\d*)/)
    if (match) {
      const value = parseFloat(match[1])
      return Math.round(value * 100)
    }

    return null
  }
}

