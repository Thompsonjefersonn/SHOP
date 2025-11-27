"use client"

import type React from "react"

import type { Product } from "@/lib/product-data"
import Link from "next/link"
import Image from "next/image"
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
  const [imgError, setImgError] = useState(false)

  const handleAddToCart = (e: React.MouseEvent  ) => {  
    e.preventDefault()

    if (!user) {
      router.push("/login")
      return
    }

    addToCart(product.id, 1, product.price, product.name)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  // Jika product.image cuma key (mis. 'ergonomic-office-chair.jpeg'),
  // bangun URL penuh. Jika sudah URL penuh, pakai langsung.
  const getImageUrl = (img?: string) => {
    if (!img) return "/placeholder.png" // local fallback
    // deteksi apakah sudah absolute URL
    try {
      const u = new URL(img)
      return u.toString()
    } catch {
      // bukan URL -> anggap sebagai key di bucket
      return `https://shopco-product-images.s3.us-east-1.amazonaws.com/${encodeURIComponent(img)}`
    }
  }

  const imageUrl = getImageUrl(product.image)

  return (
    <Link href={`/products/${product.id}`}>
      <div className="bg-white rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
        {/* Product Image */}
        <div className="relative w-full h-48">
          {!imgError ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              style={{ objectFit: "cover" }}
              className="transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImgError(true)}
            />
          ) : (
            // fallback simple jika gagal load
            <Image
              src="/placeholder.png"
              alt="placeholder"
              fill
              style={{ objectFit: "cover" }}
            />
          )}
        </div>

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
