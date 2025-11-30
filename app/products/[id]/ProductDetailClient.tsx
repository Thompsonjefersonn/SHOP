"use client"

import React, { useState } from "react"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Star, ShoppingCart, ImageOff } from "lucide-react" // Tambah icon ImageOff
import Link from "next/link"
import { useRouter } from "next/navigation"
import ProductReviews from "@/components/product-reviews"
import Image from "next/image"

type Product = {
  id: string
  name: string
  description: string
  price: number
  image: string // Sudah pasti URL lengkap (dari server)
  category: string
  stock: number
  rating: number
  reviews: number
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [imgError, setImgError] = useState(false)
  
  const { addToCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()

  const handleAddToCart = (e?: React.MouseEvent) => {
    if (e) e.preventDefault()
    if (!user) { router.push("/login"); return }
    
    addToCart(product.id, quantity, product.price, product.name)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  // FORMATTER: Ubah ke Dollar (USD)
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2
    }).format(amount)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link href="/products" className="text-primary hover:underline mb-8 inline-block">
        ← Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* IMAGE SECTION */}
        <div className="bg-neutral-50 rounded-lg h-96 flex items-center justify-center overflow-hidden relative border border-neutral-200">
          {!imgError ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority // Biar loading cepet karena ini gambar utama
              style={{ objectFit: "contain" }} // 'contain' biar gambar gak kepotong
              className="p-4"
              sizes="(max-width: 768px) 100vw, 50vw"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex flex-col items-center text-neutral-400">
                <ImageOff className="w-12 h-12 mb-2"/>
                <span>Image not available</span>
            </div>
          )}
        </div>

        {/* INFO SECTION */}
        <div className="space-y-6">
          <div>
            <p className="text-sm text-primary font-semibold mb-2 uppercase tracking-wide">{product.category}</p>
            <h1 className="text-4xl font-bold mb-4 text-gray-900">{product.name}</h1>
            <p className="text-neutral-600 text-lg leading-relaxed">{product.description}</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star 
                    key={i} 
                    className="w-5 h-5" 
                    fill={i < Math.floor(product.rating) ? "#fbbf24" : "none"} 
                    stroke={i < Math.floor(product.rating) ? "#fbbf24" : "#9ca3af"}
                />
              ))}
            </div>
            <span className="text-sm text-neutral-600 font-medium">
                {product.rating} ({product.reviews} reviews)
            </span>
          </div>

          {/* Price (USD) */}
          <div className="text-3xl font-bold text-primary">
            {formatCurrency(product.price)}
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${product.stock > 10 ? "bg-green-500" : product.stock > 0 ? "bg-yellow-500" : "bg-red-500"}`} />
            <span className="text-sm font-medium">
                {product.stock > 10 
                    ? "In Stock" 
                    : product.stock > 0 
                    ? `Low Stock: Only ${product.stock} left` 
                    : "Out of Stock"}
            </span>
          </div>

          {/* Quantity Selector */}
          {product.stock > 0 && (
            <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">Quantity</label>
                <div className="flex items-center gap-4">
                <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                    className="w-10 h-10 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100 font-bold"
                >
                    −
                </button>
                <span className="w-8 text-center font-semibold text-lg">{quantity}</span>
                <button 
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} 
                    className="w-10 h-10 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100 font-bold"
                >
                    +
                </button>
                </div>
            </div>
          )}

          {/* Add To Cart Button */}
          <Button 
            onClick={handleAddToCart} 
            size="lg" 
            className="w-full gap-2 text-lg h-12" 
            disabled={product.stock === 0}
          >
            <ShoppingCart className="w-5 h-5" />
            {added ? "Added to Cart!" : product.stock === 0 ? "Out of Stock" : "Add to Cart"}
          </Button>

          {/* Additional Info */}
          <div className="border-t border-gray-200 pt-6 space-y-3">
            <ul className="space-y-2 text-sm text-neutral-600">
              <li className="flex items-center gap-2">✓ Free shipping on orders over $50</li>
              <li className="flex items-center gap-2">✓ 30-day money-back guarantee</li>
              <li className="flex items-center gap-2">✓ Secure SSL encrypted checkout</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-16 pt-12 border-t border-gray-200">
        <ProductReviews productId={product.id} />
      </div>
    </div>
  )
}