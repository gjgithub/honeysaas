import { PriceExtractor, PriceExtractionResult } from "./types"
import { GenericExtractor } from "./generic"

// Domain-specific extractors can be added here
// For MVP, we'll use the generic extractor for all domains
const extractors: PriceExtractor[] = [
  new GenericExtractor(),
]

export async function extractPrice(
  html: string,
  url: string
): Promise<PriceExtractionResult> {
  const urlObj = new URL(url)
  
  // Find the first matching extractor
  const extractor = extractors.find((e) => e.matches(urlObj))
  
  if (!extractor) {
    // Fallback to generic
    return new GenericExtractor().extract(html, urlObj)
  }

  return extractor.extract(html, urlObj)
}

export { PriceExtractor, PriceExtractionResult }

