"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ShoppingCart, List, TrendingUp } from "lucide-react"

export function Nav() {
  return (
    <nav className="border-b border-purple-100 bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-8 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
            HoneySaaS
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/wishlist">
              <Button variant="ghost" className="hover:bg-purple-50 hover:text-purple-700">
                <List className="mr-2 h-4 w-4" />
                Wishlist
              </Button>
            </Link>
            <Link href="/purchased">
              <Button variant="ghost" className="hover:bg-purple-50 hover:text-purple-700">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Purchased
              </Button>
            </Link>
            <Link href="/discover">
              <Button variant="ghost" className="hover:bg-purple-50 hover:text-purple-700">
                <TrendingUp className="mr-2 h-4 w-4" />
                Discover
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

