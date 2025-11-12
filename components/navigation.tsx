"use client"

import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { useCart } from "@/lib/cart-context"
import { ShoppingCart, LogOut, LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Navigation() {
  const { user, logout } = useAuth()
  const { getTotalItems } = useCart()

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-primary">
          ShopHub
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/products" className="text-sm hover:text-primary transition-colors">
            Shop
          </Link>

          {user && (
            <Link href="/tracking" className="text-sm hover:text-primary transition-colors">
              Track Orders
            </Link>
          )}

          {user?.role === "admin" && (
            <Link href="/admin" className="text-sm hover:text-primary transition-colors">
              Admin
            </Link>
          )}

          <Link href="/cart" className="relative">
            <ShoppingCart className="w-5 h-5" />
            {getTotalItems() > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {getTotalItems()}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm">{user.name}</span>
              <Button onClick={logout} variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button size="sm" className="flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
