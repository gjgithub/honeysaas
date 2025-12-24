"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"

interface Purchase {
  id: string
  purchasePriceCents: number
  purchasedAt: string
  estimatedSavingsCents: number | null
  merchant: string | null
}

interface PurchasedItem {
  id: string
  item: {
    id: string
    title: string
    imageUrl: string | null
  }
  purchase: Purchase | null
}

interface PurchasedData {
  items: PurchasedItem[]
  summary: {
    totalPurchases: number
    totalSavedCents: number
  }
}

export default function PurchasedPage() {
  const [data, setData] = useState<PurchasedData>({ items: [], summary: { totalPurchases: 0, totalSavedCents: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPurchased()
  }, [])

  const fetchPurchased = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/purchased")
      if (!res.ok) {
        if (res.status === 401) {
          setError("Please sign in to view purchased items")
          setData({ items: [], summary: { totalPurchases: 0, totalSavedCents: 0 } })
          setLoading(false)
          return
        }
        throw new Error("Failed to fetch purchased items")
      }
      const data = await res.json()
      setData(data || { items: [], summary: { totalPurchases: 0, totalSavedCents: 0 } })
      setError(null)
    } catch (error) {
      console.error("Error fetching purchased items:", error)
      setError("Failed to load purchased items")
      setData({ items: [], summary: { totalPurchases: 0, totalSavedCents: 0 } })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-8 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading purchased items...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Purchased Items</h1>
            <p className="text-muted-foreground">Your purchase history and savings</p>
          </div>
          <Link href="/wishlist">
            <Button variant="outline">← Back to Wishlist</Button>
          </Link>
        </div>

      {error && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-yellow-800">{error}</p>
          <Link href="/auth/signin" className="text-blue-500 hover:underline mt-2 inline-block">
            Sign in to view your purchased items
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Total Purchases</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.summary.totalPurchases}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Total Saved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {formatPrice(data.summary.totalSavedCents)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {data.items.map((item) => (
          <Card key={item.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{item.item.title}</h3>
                  {item.purchase && (
                    <div className="mt-2 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Purchase Date:</span>
                        <span>{new Date(item.purchase.purchasedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Purchase Price:</span>
                        <span className="font-medium">
                          {formatPrice(item.purchase.purchasePriceCents)}
                        </span>
                      </div>
                      {item.purchase.estimatedSavingsCents !== null && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Estimated Savings:</span>
                          <span className="font-medium text-green-600">
                            {formatPrice(item.purchase.estimatedSavingsCents)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {item.item.imageUrl && (
                  <img
                    src={item.item.imageUrl}
                    alt={item.item.title}
                    className="w-20 h-20 object-cover rounded ml-4"
                  />
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {data.items.length === 0 && (
        <div className="text-center py-20">
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <ShoppingCart className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">No purchases yet</h2>
            <p className="text-muted-foreground mb-6">
              Mark items as purchased to track your savings
            </p>
            <Link href="/wishlist">
              <Button size="lg">View Wishlist</Button>
            </Link>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}

