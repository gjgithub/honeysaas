"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { formatPrice } from "@/lib/utils"
import { Plus, ExternalLink, TrendingDown, TrendingUp } from "lucide-react"
import Link from "next/link"
import { AddCategoryDialog } from "./components/add-category-dialog"

interface Category {
  id: string
  name: string
}

interface WishlistItem {
  id: string
  item: {
    id: string
    title: string
    imageUrl: string | null
    canonicalUrl: string
  }
  targetPriceCents: number | null
  lastSeenPriceCents: number | null
  lastCheckedAt: string | null
  latestPrice: {
    priceCents: number
    currency: string
    observedAt: string
  } | null
  priceDelta: number | null
  priceDeltaPercent: number | null
  category: Category | null
}

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<{ categories: Category[]; items: WishlistItem[] }>({ categories: [], items: [] })
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addItemOpen, setAddItemOpen] = useState(false)
  const [url, setUrl] = useState("")
  const [targetPrice, setTargetPrice] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetchWishlist()
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories")
      if (res.ok) {
        const data = await res.json()
        setCategories(data)
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  const fetchWishlist = async () => {
    try {
      setLoading(true)
      console.log("Fetching wishlist...")
      const res = await fetch("/api/wishlist")
      console.log("Wishlist response status:", res.status)
      if (!res.ok) {
        if (res.status === 401) {
          setError("Please sign in to view your wishlist")
          setWishlist({ categories: [], items: [] })
          setLoading(false)
          return
        }
        const errorText = await res.text()
        console.error("Wishlist fetch error:", errorText)
        throw new Error("Failed to fetch wishlist")
      }
      const data = await res.json()
      console.log("Wishlist data received:", data)
      setWishlist(data || { categories: [], items: [] })
      setError(null)
    } catch (error) {
      console.error("Error fetching wishlist:", error)
      setError("Failed to load wishlist")
      setWishlist({ categories: [], items: [] })
    } finally {
      console.log("Setting loading to false")
      setLoading(false)
    }
  }

  const handleAddItem = async () => {
    if (!url.trim()) return

    setAdding(true)
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          targetPriceCents: targetPrice ? Math.round(parseFloat(targetPrice) * 100) : undefined,
          categoryId: selectedCategory || undefined,
        }),
      })

      if (res.ok) {
        setUrl("")
        setTargetPrice("")
        setSelectedCategory("")
        setAddItemOpen(false)
        fetchWishlist()
        fetchCategories() // Refresh categories in case new one was created
      } else {
        const errorData = await res.json()
        const errorMessage = errorData.error || "Failed to add item"
        if (typeof errorMessage === "string") {
          alert(errorMessage)
        } else if (Array.isArray(errorMessage)) {
          alert(errorMessage.map((e: any) => e.message || JSON.stringify(e)).join(", "))
        } else {
          alert(JSON.stringify(errorMessage))
        }
      }
    } catch (error) {
      console.error("Error adding item:", error)
      alert("Failed to add item")
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-8 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading your wishlist...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="container mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">My Wishlist</h1>
            <p className="text-gray-600 text-lg">Track prices and never miss a deal</p>
          </div>
        <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Item to Track</DialogTitle>
              <DialogDescription>
                Paste a URL to start tracking its price
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">URL</label>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/product"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Target Price (optional)</label>
                <Input
                  type="number"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  placeholder="29.99"
                  className="mt-1"
                  step="0.01"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-sm font-medium">Category (optional)</label>
                  <AddCategoryDialog onCategoryAdded={fetchCategories} />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddItemOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddItem} disabled={adding || !url.trim()}>
                {adding ? "Adding..." : "Add Item"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-yellow-800">{error}</p>
          <Link href="/auth/signin" className="text-blue-500 hover:underline mt-2 inline-block">
            Sign in to view your wishlist
          </Link>
        </div>
      )}

      {wishlist.items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {wishlist.items.map((item) => {
            const currentPrice = item.latestPrice?.priceCents || item.lastSeenPriceCents
            const isOnTarget = item.targetPriceCents && currentPrice && currentPrice <= item.targetPriceCents
            const isAboveTarget = item.targetPriceCents && currentPrice && currentPrice > item.targetPriceCents

            return (
            <Card key={item.id} className="hover:shadow-xl border-2 hover:border-purple-300 transition-all duration-300 bg-white">
              <CardHeader>
                <div className="flex items-start gap-4">
                  {item.item.imageUrl && (
                    <img
                      src={item.item.imageUrl}
                      alt={item.item.title}
                      className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg line-clamp-2 mb-1">{item.item.title}</CardTitle>
                    {item.category && (
                      <span className="inline-block px-2 py-1 text-xs bg-primary/10 text-primary rounded-full">
                        {item.category.name}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="pb-3 border-b">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-muted-foreground">Current Price</span>
                        <span className="text-2xl font-bold text-primary">
                          {formatPrice(currentPrice, item.latestPrice?.currency)}
                        </span>
                      </div>
                      {item.priceDeltaPercent !== null && (
                        <div className="flex items-center text-sm mt-1">
                          {item.priceDeltaPercent < 0 ? (
                            <TrendingUp className="h-4 w-4 text-red-500 mr-1" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
                          )}
                          <span className={item.priceDeltaPercent < 0 ? "text-red-500" : "text-green-500"}>
                            {Math.abs(item.priceDeltaPercent).toFixed(1)}% vs 7d ago
                          </span>
                        </div>
                      )}
                    </div>
                    {item.targetPriceCents && (
                      <div className="pb-3 border-b">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-muted-foreground">Target Price</span>
                          <span className="text-lg font-semibold">{formatPrice(item.targetPriceCents)}</span>
                        </div>
                        <div className="mt-2">
                          {isOnTarget && (
                            <span className="inline-flex items-center px-3 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                              ✓ On Target
                            </span>
                          )}
                          {isAboveTarget && (
                            <span className="inline-flex items-center px-3 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                              Above Target
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    {item.lastCheckedAt && (
                      <div className="text-xs text-muted-foreground">
                        Last checked: {new Date(item.lastCheckedAt).toLocaleDateString()}
                      </div>
                    )}
                    <div className="flex gap-2 pt-2">
                      <Link href={`/item/${item.id}`} className="flex-1">
                        <Button variant="outline" className="w-full">
                          View History
                        </Button>
                      </Link>
                      <a href={item.item.canonicalUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="default" size="icon">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <Plus className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">
              {error ? "Sign in to view your wishlist" : "Your wishlist is empty"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {error 
                ? "Please sign in to start tracking prices" 
                : "Start tracking prices by adding your first item"}
            </p>
            {!error && (
              <Button onClick={() => setAddItemOpen(true)} size="lg">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Item
              </Button>
            )}
            {error && (
              <Link href="/auth/signin">
                <Button size="lg">Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  )
}

