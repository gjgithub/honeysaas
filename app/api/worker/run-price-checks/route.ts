import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { fetchPriceData } from "@/lib/price-fetcher"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: NextRequest) {
  // Check worker secret
  const secret = req.headers.get("x-worker-secret")
  if (secret !== process.env.WORKER_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const now = new Date()
    
    // Get items due for checking
    const dueItems = await prisma.userItem.findMany({
      where: {
        status: "WISHLIST",
        OR: [
          { nextCheckAt: { lte: now } },
          { nextCheckAt: null },
        ],
      },
      include: {
        item: true,
        user: true,
      },
      take: 50, // Process in batches
    })

    const results = []

    for (const userItem of dueItems) {
      try {
        // Fetch current price
        const priceData = await fetchPriceData(userItem.item.canonicalUrl)

        if (priceData.priceCents === null) {
          // No price found, skip
          continue
        }

        // Check for duplicate (same price within 30 minutes)
        const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000)
        const recentPrice = await prisma.pricePoint.findFirst({
          where: {
            itemId: userItem.itemId,
            priceCents: priceData.priceCents,
            observedAt: { gte: thirtyMinutesAgo },
          },
        })

        if (recentPrice) {
          // Skip duplicate
          continue
        }

        // Create price point
        await prisma.pricePoint.create({
          data: {
            itemId: userItem.itemId,
            priceCents: priceData.priceCents,
            currency: priceData.currency || "USD",
            inStock: priceData.inStock,
            source: "SCRAPE",
          },
        })

        // Update user item
        const frequencyMs = userItem.checkFrequencyMinutes * 60 * 1000
        const jitter = frequencyMs * 0.1 * (Math.random() * 2 - 1) // ±10% jitter
        const nextCheckAt = new Date(now.getTime() + frequencyMs + jitter)

        await prisma.userItem.update({
          where: { id: userItem.id },
          data: {
            lastSeenPriceCents: priceData.priceCents,
            lastSeenAt: now,
            lastCheckedAt: now,
            nextCheckAt,
          },
        })

        // Check if target price reached
        if (
          userItem.targetEnabled &&
          userItem.targetPriceCents &&
          priceData.priceCents <= userItem.targetPriceCents
        ) {
          // Create alert (deduped by date bucket)
          const dateBucket = now.toISOString().split("T")[0]
          const dedupeKey = `${userItem.id}:${dateBucket}:${priceData.priceCents}`

          const existingAlert = await prisma.alert.findUnique({
            where: { dedupeKey },
          })

          if (!existingAlert) {
            const alert = await prisma.alert.create({
              data: {
                userItemId: userItem.id,
                triggerPriceCents: priceData.priceCents,
                dedupeKey,
                deliveryStatus: "PENDING",
              },
            })

            // Send email notification
            try {
              if (resend && userItem.user.email) {
                await resend.emails.send({
                  from: process.env.EMAIL_FROM || "noreply@honeysaas.com",
                  to: userItem.user.email,
                  subject: `Price Alert: ${userItem.item.title}`,
                  html: `
                    <h1>Price Alert!</h1>
                    <p>The price for <strong>${userItem.item.title}</strong> has dropped to ${(priceData.priceCents / 100).toFixed(2)} ${priceData.currency || "USD"}</p>
                    <p>Your target price was: ${userItem.targetPriceCents ? (userItem.targetPriceCents / 100).toFixed(2) : "N/A"}</p>
                    <p><a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/item/${userItem.id}">View Item</a></p>
                  `,
                })

                await prisma.alert.update({
                  where: { id: alert.id },
                  data: { deliveryStatus: "SENT" },
                })
              }
            } catch (emailError) {
              console.error("Failed to send email:", emailError)
              await prisma.alert.update({
                where: { id: alert.id },
                data: { deliveryStatus: "FAILED" },
              })
            }
          }
        }

        results.push({
          userItemId: userItem.id,
          status: "success",
          priceCents: priceData.priceCents,
        })
      } catch (error) {
        console.error(`Error processing user item ${userItem.id}:`, error)
        results.push({
          userItemId: userItem.id,
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        })
      }
    }

    return NextResponse.json({
      processed: results.length,
      results,
    })
  } catch (error) {
    console.error("Error running price checks:", error)
    return NextResponse.json(
      { error: "Failed to run price checks" },
      { status: 500 }
    )
  }
}

