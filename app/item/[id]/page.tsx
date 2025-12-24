"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { formatPrice } from "@/lib/utils"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ExternalLink } from "lucide-react"
import Link from "next/link"

interface PricePoint {
  id: string
  priceCents: number
  currency: string
  observedAt: string
}

interface HistoryData {
  pricePoints: PricePoint[]
  stats: {
    current: number | null
    min: number | null
    max: number | null
    changePercent: number | null
  }
}

export default function ItemPage() {
  const params = useParams()
  const [history, setHistory] = useState<HistoryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [days, setDays] = useState(90)
  const [targetPrice, setTargetPrice] = useState("")
  const [targetEnabled, setTargetEnabled] = useState(true)
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [purchasePrice, setPurchasePrice] = useState("")
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0])

  useEffect(() => {
    fetchHistory()
  }, [params.id, days])

  const fetchHistory = async () => {
    try {
      const res = await fetch(`/api/user-items/${params.id}/history?days=${days}`)
      const data = await res.json()
      setHistory(data)
    } catch (error) {
      console.error("Error fetching history:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateTarget = async () => {
    try {
      const res = await fetch(`/api/user-items/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetPriceCents: targetPrice ? Math.round(parseFloat(targetPrice) * 100) : null,
          targetEnabled,
        }),
      })

      if (res.ok) {
        alert("Target price updated")
      }
    } catch (error) {
      console.error("Error updating target:", error)
    }
  }

  const handlePurchase = async () => {
    if (!purchasePrice) return

    try {
      const res = await fetch(`/api/user-items/${params.id}/purchase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purchasePriceCents: Math.round(parseFloat(purchasePrice) * 100),
          purchasedAt: new Date(purchaseDate).toISOString(),
        }),
      })

      if (res.ok) {
        window.location.href = "/purchased"
      } else {
        const error = await res.json()
        alert(error.error || "Failed to record purchase")
      }
    } catch (error) {
      console.error("Error recording purchase:", error)
      alert("Failed to record purchase")
    }
  }

  if (loading || !history) {
    return <div className="container mx-auto p-8">Loading...</div>
  }

  const chartData = history.pricePoints.map((p) => ({
    date: new Date(p.observedAt).toLocaleDateString(),
    price: p.priceCents / 100,
    fullDate: p.observedAt,
  }))

  return (
    <div className="container mx-auto p-8">
      <Link href="/" className="text-blue-500 hover:underline mb-4 inline-block">
        ← Back to Wishlist
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Price History</CardTitle>
              <CardDescription>
                <div className="flex gap-2 mt-2">
                  <Button
                    variant={days === 30 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setDays(30)}
                  >
                    30d
                  </Button>
                  <Button
                    variant={days === 90 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setDays(90)}
                  >
                    90d
                  </Button>
                  <Button
                    variant={days === 365 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setDays(365)}
                  >
                    365d
                  </Button>
                </div>
              </CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="price" stroke="#8884d8" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground">No price data available</p>
              )}
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Current</div>
                  <div className="text-lg font-bold">
                    {formatPrice(history.stats.current)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Min (30d)</div>
                  <div className="text-lg font-bold">
                    {formatPrice(history.stats.min)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Max (30d)</div>
                  <div className="text-lg font-bold">
                    {formatPrice(history.stats.max)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Change</div>
                  <div className={`text-lg font-bold ${history.stats.changePercent && history.stats.changePercent < 0 ? "text-green-500" : "text-red-500"}`}>
                    {history.stats.changePercent !== null
                      ? `${history.stats.changePercent > 0 ? "+" : ""}${history.stats.changePercent.toFixed(1)}%`
                      : "N/A"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Target Price</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Target Price</label>
                <Input
                  type="number"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  placeholder="29.99"
                  step="0.01"
                  className="mt-1"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="targetEnabled"
                  checked={targetEnabled}
                  onChange={(e) => setTargetEnabled(e.target.checked)}
                />
                <label htmlFor="targetEnabled" className="text-sm">
                  Enable price alerts
                </label>
              </div>
              <Button onClick={handleUpdateTarget}>Update Target</Button>
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Recent Price Points</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {history.pricePoints.slice(0, 10).map((point) => (
                  <div key={point.id} className="flex justify-between text-sm">
                    <span>{new Date(point.observedAt).toLocaleString()}</span>
                    <span className="font-medium">
                      {formatPrice(point.priceCents, point.currency)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardContent className="pt-6">
              <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
                <Button onClick={() => setPurchaseOpen(true)} className="w-full">
                  Mark as Purchased
                </Button>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Record Purchase</DialogTitle>
                    <DialogDescription>
                      Record that you purchased this item
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Purchase Price</label>
                      <Input
                        type="number"
                        value={purchasePrice}
                        onChange={(e) => setPurchasePrice(e.target.value)}
                        placeholder="29.99"
                        step="0.01"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Purchase Date</label>
                      <Input
                        type="date"
                        value={purchaseDate}
                        onChange={(e) => setPurchaseDate(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setPurchaseOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handlePurchase} disabled={!purchasePrice}>
                      Record Purchase
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

