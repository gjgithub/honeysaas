import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const user = await requireAuth()

    const userItems = await prisma.userItem.findMany({
      where: {
        userId: user.id,
        status: "PURCHASED",
      },
      include: {
        item: true,
        purchases: {
          orderBy: { purchasedAt: "desc" },
          take: 1,
        },
      },
      orderBy: { updatedAt: "desc" },
    })

    // Calculate totals
    const totalSaved = userItems.reduce((sum, ui) => {
      const purchase = ui.purchases[0]
      return sum + (purchase?.estimatedSavingsCents || 0)
    }, 0)

    return NextResponse.json({
      items: userItems.map((ui) => ({
        ...ui,
        purchase: ui.purchases[0] || null,
      })),
      summary: {
        totalPurchases: userItems.length,
        totalSavedCents: totalSaved,
      },
    })
  } catch (error) {
    console.error("Error fetching purchased items:", error)
    return NextResponse.json(
      { error: "Failed to fetch purchased items" },
      { status: 500 }
    )
  }
}

