"use client"

import type React from "react"

import type { Product } from "@/lib/product-data"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Star, ShoppingCart } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const [added, setAdded] = useState(false)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()

    if (!user) {
      router.push("/login")
      return
    }

    addToCart(product.id, 1, product.price, product.name)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <Link href={`/products/${product.id}`}>
      <div className="bg-white rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
        {/* Product Image */}
        <div className="bg-neutral-100 h-48 flex items-center justify-center text-neutral-400">{product.name}</div>

        {/* Product Info */}
        <div className="p-4 flex flex-col flex-grow space-y-3">
          <h3 className="font-semibold text-lg line-clamp-2">{product.name}</h3>

          <p className="text-neutral-600 text-sm line-clamp-2">{product.description}</p>

          {/* Rating */}
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3 h-3" fill={i < Math.floor(product.rating) ? "currentColor" : "none"} />
            ))}
            <span className="text-xs text-neutral-600">({product.reviews})</span>
          </div>

          {/* Price and Stock */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
            <div>
              <p className="text-xl font-bold text-primary">${product.price.toFixed(2)}</p>
              <p className={`text-xs ${product.stock > 10 ? "text-green-600" : "text-yellow-600"}`}>
                {product.stock > 10 ? `${product.stock} in stock` : `${product.stock} left`}
              </p>
            </div>
            <Button onClick={handleAddToCart} size="sm" variant={added ? "default" : "outline"} className="gap-1">
              <ShoppingCart className="w-4 h-4" />
              {added ? "✓" : ""}
            </Button>
          </div>
        </div>
      </div>
    </Link>
  )
}
