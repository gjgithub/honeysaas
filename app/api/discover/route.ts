import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const user = await requireAuth()

    // Get user's tracked categories and domains
    const userItems = await prisma.userItem.findMany({
      where: { userId: user.id },
      include: {
        item: true,
        category: true,
      },
    })

    const userDomains = [...new Set(userItems.map((ui) => ui.item.domain))]
    const userCategories = userItems
      .map((ui) => ui.category?.name)
      .filter((c): c is string => !!c)

    // Find items with biggest % drop today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    // Get all items with price points today and yesterday
    const allItems = await prisma.item.findMany({
      where: {
        domain: { in: userDomains },
      },
      include: {
        pricePoints: {
          where: {
            observedAt: { gte: yesterday },
          },
          orderBy: { observedAt: "desc" },
        },
      },
    })

    // Calculate drops
    const drops = allItems
      .map((item) => {
        const todayPrices = item.pricePoints.filter(
          (p) => p.observedAt >= today
        )
        const yesterdayPrices = item.pricePoints.filter(
          (p) => p.observedAt >= yesterday && p.observedAt < today
        )

        const todayPrice = todayPrices[0]?.priceCents
        const yesterdayPrice = yesterdayPrices[0]?.priceCents

        if (!todayPrice || !yesterdayPrice || todayPrice >= yesterdayPrice) {
          return null
        }

        const dropPercent = ((yesterdayPrice - todayPrice) / yesterdayPrice) * 100

        return {
          item,
          dropPercent,
          todayPrice,
          yesterdayPrice,
        }
      })
      .filter((d): d is NonNullable<typeof d> => d !== null)
      .sort((a, b) => b.dropPercent - a.dropPercent)
      .slice(0, 10)

    // Simple keyword-based suggestions (MVP)
    const suggestions = allItems
      .filter((item) => {
        // Check if item matches user's categories by keywords
        const itemText = `${item.title} ${item.brand} ${item.model}`.toLowerCase()
        return userCategories.some((cat) =>
          itemText.includes(cat.toLowerCase())
        )
      })
      .slice(0, 10)

    return NextResponse.json({
      biggestDrops: drops,
      suggestions: suggestions.map((item) => ({
        item,
        reason: `Price drop in ${userCategories.find((c) =>
          item.title.toLowerCase().includes(c.toLowerCase())
        ) || "your tracked categories"}`,
      })),
    })
  } catch (error) {
    console.error("Error fetching discover:", error)
    return NextResponse.json(
      { error: "Failed to fetch discover" },
      { status: 500 }
    )
  }
}

