import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const purchaseSchema = z.object({
  purchasePriceCents: z.number().int().positive(),
  purchasedAt: z.string().datetime(),
  merchant: z.string().optional(),
  orderRef: z.string().optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth()
    const body = await req.json()
    const data = purchaseSchema.parse(body)

    const userItem = await prisma.userItem.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
      include: {
        item: {
          include: {
            pricePoints: {
              orderBy: { observedAt: "desc" },
              take: 14, // Last 14 days for reference
            },
          },
        },
      },
    })

    if (!userItem) {
      return NextResponse.json(
        { error: "User item not found" },
        { status: 404 }
      )
    }

    // Calculate estimated savings
    // Reference price = max(last 14d median, or last_seen before drop)
    let referencePrice = userItem.lastSeenPriceCents || null
    
    if (userItem.item.pricePoints.length > 0) {
      const prices = userItem.item.pricePoints.map((p) => p.priceCents)
      prices.sort((a, b) => a - b)
      const median = prices[Math.floor(prices.length / 2)]
      
      if (!referencePrice || median < referencePrice) {
        referencePrice = median
      }
    }

    const estimatedSavingsCents = referencePrice
      ? Math.max(0, referencePrice - data.purchasePriceCents)
      : null

    // Create purchase record
    const purchase = await prisma.purchase.create({
      data: {
        userItemId: userItem.id,
        purchasePriceCents: data.purchasePriceCents,
        purchasedAt: new Date(data.purchasedAt),
        estimatedSavingsCents,
        merchant: data.merchant,
        orderRef: data.orderRef,
      },
    })

    // Update user item status
    await prisma.userItem.update({
      where: { id: params.id },
      data: { status: "PURCHASED" },
    })

    return NextResponse.json(purchase)
  } catch (error) {
    console.error("Error recording purchase:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json(
      { error: "Failed to record purchase" },
      { status: 500 }
    )
  }
}

