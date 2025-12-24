import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const user = await requireAuth()

    // Get categories
    const categories = await prisma.category.findMany({
      where: { userId: user.id },
      orderBy: { sortOrder: "asc" },
    })

    // Get wishlist items
    const userItems = await prisma.userItem.findMany({
      where: {
        userId: user.id,
        status: "WISHLIST",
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
      orderBy: { createdAt: "desc" },
    })

    // Calculate price deltas vs 7 days ago
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const itemsWithDeltas = await Promise.all(
      userItems.map(async (userItem) => {
        const latestPrice = userItem.item.pricePoints[0]
        const price7dAgo = await prisma.pricePoint.findFirst({
          where: {
            itemId: userItem.itemId,
            observedAt: { lte: sevenDaysAgo },
          },
          orderBy: { observedAt: "desc" },
        })

        const delta = latestPrice && price7dAgo
          ? latestPrice.priceCents - price7dAgo.priceCents
          : null
        const deltaPercent = latestPrice && price7dAgo && price7dAgo.priceCents > 0
          ? ((delta! / price7dAgo.priceCents) * 100)
          : null

        return {
          ...userItem,
          latestPrice: latestPrice ? {
            priceCents: latestPrice.priceCents,
            currency: latestPrice.currency,
            observedAt: latestPrice.observedAt,
          } : null,
          priceDelta: delta,
          priceDeltaPercent: deltaPercent,
        }
      })
    )

    return NextResponse.json({
      categories,
      items: itemsWithDeltas,
    })
  } catch (error) {
    console.error("Error fetching wishlist:", error)
    return NextResponse.json(
      { error: "Failed to fetch wishlist" },
      { status: 500 }
    )
  }
}

