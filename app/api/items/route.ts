import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"
import { normalizeUrl, extractDomain } from "@/lib/utils"
import { fetchPriceData } from "@/lib/price-fetcher"
import { z } from "zod"

const createItemSchema = z.object({
  url: z.string().url().optional(),
  searchQuery: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  targetPriceCents: z.number().int().positive().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    const body = await req.json()
    const data = createItemSchema.parse(body)

    if (!data.url && !data.searchQuery) {
      return NextResponse.json(
        { error: "Either url or searchQuery is required" },
        { status: 400 }
      )
    }

    // For MVP, we only support URL tracking
    if (!data.url) {
      return NextResponse.json(
        { error: "URL tracking only for MVP" },
        { status: 400 }
      )
    }

    const normalizedUrl = normalizeUrl(data.url)
    const domain = extractDomain(normalizedUrl)

    // Find or create item
    let item = await prisma.item.findFirst({
      where: { canonicalUrl: normalizedUrl },
    })

    if (!item) {
      // Fetch price data
      const priceData = await fetchPriceData(normalizedUrl)

      item = await prisma.item.create({
        data: {
          canonicalUrl: normalizedUrl,
          domain,
          title: priceData.title || "Unknown Product",
          imageUrl: priceData.imageUrl,
        },
      })

      // Create initial price point
      if (priceData.priceCents !== null) {
        await prisma.pricePoint.create({
          data: {
            itemId: item.id,
            priceCents: priceData.priceCents,
            currency: priceData.currency || "USD",
            inStock: priceData.inStock,
            source: "SCRAPE",
          },
        })
      }
    }

    // Create or update user_item
    const userItem = await prisma.userItem.upsert({
      where: {
        userId_itemId: {
          userId: user.id,
          itemId: item.id,
        },
      },
      create: {
        userId: user.id,
        itemId: item.id,
        categoryId: data.categoryId,
        targetPriceCents: data.targetPriceCents,
        status: "WISHLIST",
        buyUrl: normalizedUrl,
        nextCheckAt: new Date(Date.now() + 360 * 60 * 1000), // 6 hours
      },
      update: {
        categoryId: data.categoryId,
        targetPriceCents: data.targetPriceCents,
        buyUrl: normalizedUrl,
      },
      include: {
        item: {
          include: {
            pricePoints: {
              orderBy: { observedAt: "desc" },
              take: 1,
            },
          },
        },
        category: true,
      },
    })

    // Get latest price
    const latestPrice = await prisma.pricePoint.findFirst({
      where: { itemId: item.id },
      orderBy: { observedAt: "desc" },
    })

    return NextResponse.json({
      item: {
        ...userItem.item,
        latestPrice: latestPrice ? {
          priceCents: latestPrice.priceCents,
          currency: latestPrice.currency,
          observedAt: latestPrice.observedAt,
        } : null,
      },
      userItem: {
        ...userItem,
        lastSeenPriceCents: latestPrice?.priceCents || null,
      },
    })
  } catch (error) {
    console.error("Error creating item:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    const errorMessage = error instanceof Error ? error.message : "Failed to create item"
    return NextResponse.json(
      { error: errorMessage, details: error instanceof Error ? error.stack : undefined },
      { status: 500 }
    )
  }
}

