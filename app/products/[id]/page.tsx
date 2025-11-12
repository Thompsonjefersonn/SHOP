"use client"

import { useState } from "react"
import { getProductById } from "@/lib/product-data"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Star, ShoppingCart } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import ProductReviews from "@/components/product-reviews"

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = getProductById(params.id)
  const { addToCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <p className="text-neutral-600">Product not found</p>
      </div>
    )
  }

  const handleAddToCart = () => {
    if (!user) {
      router.push("/login")
      return
    }

    addToCart(product.id, quantity, product.price, product.name)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link href="/products" className="text-primary hover:underline mb-8 block">
        ← Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="bg-neutral-100 rounded-lg h-96 flex items-center justify-center">
          <div className="text-center">
            <p className="text-neutral-500">{product.name}</p>
          </div>
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <p className="text-sm text-primary font-semibold mb-2">{product.category}</p>
            <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
            <p className="text-neutral-600 text-lg">{product.description}</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4" fill={i < Math.floor(product.rating) ? "currentColor" : "none"} />
              ))}
            </div>
            <span className="text-sm text-neutral-600">
              {product.rating} ({product.reviews} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="text-3xl font-bold text-primary">${product.price.toFixed(2)}</div>

          {/* Stock Status */}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${product.stock > 10 ? "bg-green-500" : "bg-yellow-500"}`} />
            <span className="text-sm">{product.stock > 10 ? "In Stock" : `Only ${product.stock} left`}</span>
          </div>

          {/* Quantity Selector */}
          <div className="space-y-4">
            <label className="block text-sm font-semibold">Quantity</label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="border border-border rounded px-3 py-2 hover:bg-neutral-50"
              >
                −
              </button>
              <span className="w-8 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="border border-border rounded px-3 py-2 hover:bg-neutral-50"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button onClick={handleAddToCart} size="lg" className="w-full gap-2" disabled={product.stock === 0}>
            <ShoppingCart className="w-5 h-5" />
            {added ? "Added to Cart!" : "Add to Cart"}
          </Button>

          {product.stock === 0 && <p className="text-red-500 text-sm">This product is currently out of stock</p>}

          {/* Product Details */}
          <div className="border-t border-border pt-6 space-y-4">
            <h3 className="font-semibold">Product Details</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li>Free shipping on orders over $50</li>
              <li>30-day money-back guarantee</li>
              <li>1-year manufacturer warranty</li>
              <li>Secure SSL encrypted checkout</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-12 pt-12 border-t border-border">
        <ProductReviews productId={product.id} />
      </div>
    </div>
  )
}
