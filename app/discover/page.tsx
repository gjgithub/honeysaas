"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"
import { TrendingDown } from "lucide-react"

interface DropItem {
  item: {
    id: string
    title: string
    imageUrl: string | null
    canonicalUrl: string
  }
  dropPercent: number
  todayPrice: number
  yesterdayPrice: number
}

interface Suggestion {
  item: {
    id: string
    title: string
    imageUrl: string | null
    canonicalUrl: string
  }
  reason: string
}

interface DiscoverData {
  biggestDrops: DropItem[]
  suggestions: Suggestion[]
}

export default function DiscoverPage() {
  const [data, setData] = useState<DiscoverData>({ biggestDrops: [], suggestions: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDiscover()
  }, [])

  const fetchDiscover = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/discover")
      if (!res.ok) {
        if (res.status === 401) {
          setError("Please sign in to view discover")
          setData({ biggestDrops: [], suggestions: [] })
          setLoading(false)
          return
        }
        throw new Error("Failed to fetch discover")
      }
      const data = await res.json()
      setData(data || { biggestDrops: [], suggestions: [] })
      setError(null)
    } catch (error) {
      console.error("Error fetching discover:", error)
      setError("Failed to load discover")
      setData({ biggestDrops: [], suggestions: [] })
    } finally {
      setLoading(false)
    }
  }

  const handleTrackItem = async (url: string) => {
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })

      if (res.ok) {
        alert("Item added to wishlist!")
        window.location.href = "/wishlist"
      } else {
        const errorData = await res.json()
        if (res.status === 401) {
          alert("Please sign in to track items")
        } else {
          alert(errorData.error || "Failed to track item")
        }
      }
    } catch (error) {
      console.error("Error tracking item:", error)
      alert("Failed to track item")
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-8 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading deals...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Discover Deals</h1>
            <p className="text-muted-foreground">Find the best price drops and recommendations</p>
          </div>
          <Link href="/wishlist">
            <Button variant="outline">← Back to Wishlist</Button>
          </Link>
        </div>

      {error && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-yellow-800">{error}</p>
          <Link href="/auth/signin" className="text-blue-500 hover:underline mt-2 inline-block">
            Sign in to view discover
          </Link>
        </div>
      )}

      <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">Biggest Drops Today</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.biggestDrops && data.biggestDrops.length > 0 ? (
                data.biggestDrops.map((drop) => (
              <Card key={drop.item.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex-1">{drop.item.title}</CardTitle>
                    {drop.item.imageUrl && (
                      <img
                        src={drop.item.imageUrl}
                        alt={drop.item.title}
                        className="w-16 h-16 object-cover rounded ml-2"
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center text-green-600">
                      <TrendingDown className="h-4 w-4 mr-1" />
                      <span className="font-bold">{drop.dropPercent.toFixed(1)}% drop</span>
                    </div>
                    <div className="text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Now:</span>
                        <span className="font-medium">{formatPrice(drop.todayPrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Yesterday:</span>
                        <span className="line-through">{formatPrice(drop.yesterdayPrice)}</span>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleTrackItem(drop.item.canonicalUrl)}
                      className="w-full mt-4"
                    >
                      Track It
                    </Button>
                  </div>
                </CardContent>
              </Card>
                ))
              ) : (
                <p className="text-muted-foreground col-span-full">No significant drops found today.</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Suggestions for You</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.suggestions && data.suggestions.length > 0 ? (
                data.suggestions.map((suggestion, idx) => (
              <Card key={idx}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex-1">{suggestion.item.title}</CardTitle>
                    {suggestion.item.imageUrl && (
                      <img
                        src={suggestion.item.imageUrl}
                        alt={suggestion.item.title}
                        className="w-16 h-16 object-cover rounded ml-2"
                      />
                    )}
                  </div>
                  <CardDescription>{suggestion.reason}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => handleTrackItem(suggestion.item.canonicalUrl)}
                    className="w-full"
                  >
                    Track It
                  </Button>
                </CardContent>
              </Card>
                ))
              ) : (
                <p className="text-muted-foreground col-span-full">No suggestions available.</p>
              )}
            </div>
          </section>
      </div>
      </div>
    </div>
  )
}

