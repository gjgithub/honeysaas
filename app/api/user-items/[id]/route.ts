import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateUserItemSchema = z.object({
  categoryId: z.string().uuid().nullable().optional(),
  targetPriceCents: z.number().int().positive().nullable().optional(),
  targetEnabled: z.boolean().optional(),
  notes: z.string().nullable().optional(),
  status: z.enum(["WISHLIST", "PURCHASED", "ARCHIVED"]).optional(),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth()
    const body = await req.json()
    const data = updateUserItemSchema.parse(body)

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

    const updated = await prisma.userItem.update({
      where: { id: params.id },
      data: {
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.targetPriceCents !== undefined && { targetPriceCents: data.targetPriceCents }),
        ...(data.targetEnabled !== undefined && { targetEnabled: data.targetEnabled }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.status !== undefined && { status: data.status }),
      },
      include: {
        item: true,
        category: true,
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error("Error updating user item:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json(
      { error: "Failed to update user item" },
      { status: 500 }
    )
  }
}

