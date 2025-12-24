import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(cents: number | null | undefined, currency: string = "USD"): string {
  if (cents === null || cents === undefined) return "N/A"
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100)
}

export function normalizeUrl(url: string): string {
  try {
    const urlObj = new URL(url)
    // Remove common tracking parameters
    const paramsToRemove = [
      "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
      "ref", "source", "affiliate_id", "affid", "awc", "clickid"
    ]
    paramsToRemove.forEach(param => urlObj.searchParams.delete(param))
    
    // Normalize path (remove trailing slash)
    urlObj.pathname = urlObj.pathname.replace(/\/$/, "")
    
    return urlObj.toString()
  } catch {
    return url
  }
}

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

