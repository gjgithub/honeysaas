export interface PriceExtractionResult {
  title?: string
  imageUrl?: string
  priceCents: number | null
  currency?: string
  inStock?: boolean
}

export interface PriceExtractor {
  matches(url: URL): boolean
  extract(html: string, url: URL): Promise<PriceExtractionResult>
}

