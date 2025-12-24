import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth()
    const searchParams = req.nextUrl.searchParams
    const days = parseInt(searchParams.get("days") || "90")

    const userItem = await prisma.userItem.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    })

    if (!userItem) {
      return NextResponse.json(
        { error: "User item not found" },
        { status: 404 }
      )
    }

    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)

    const pricePoints = await prisma.pricePoint.findMany({
      where: {
        itemId: userItem.itemId,
        observedAt: { gte: cutoffDate },
      },
      orderBy: { observedAt: "asc" },
    })

    // Dedupe: if same price within 30 minutes, keep only one
    const deduped: typeof pricePoints = []
    for (const point of pricePoints) {
      const lastPoint = deduped[deduped.length - 1]
      if (
        !lastPoint ||
        point.priceCents !== lastPoint.priceCents ||
        point.observedAt.getTime() - lastPoint.observedAt.getTime() > 30 * 60 * 1000
      ) {
        deduped.push(point)
      }
    }

    return NextResponse.json({
      pricePoints: deduped,
      stats: {
        current: deduped[deduped.length - 1]?.priceCents || null,
        min: deduped.length > 0 ? Math.min(...deduped.map((p) => p.priceCents)) : null,
        max: deduped.length > 0 ? Math.max(...deduped.map((p) => p.priceCents)) : null,
        changePercent: deduped.length >= 2
          ? ((deduped[deduped.length - 1].priceCents - deduped[0].priceCents) / deduped[0].priceCents) * 100
          : null,
      },
    })
  } catch (error) {
    console.error("Error fetching price history:", error)
    return NextResponse.json(
      { error: "Failed to fetch price history" },
      { status: 500 }
    )
  }
}

