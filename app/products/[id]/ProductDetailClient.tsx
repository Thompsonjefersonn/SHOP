"use client"

import React, { useEffect, useState } from "react"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Star, ShoppingCart } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import ProductReviews from "@/components/product-reviews"
import Image from "next/image"

type Product = {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  stock: number
  rating: number
  reviews: number
  currency?: string
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()

  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    let mounted = true

    const getImageUrl = (img?: string) => {
      if (!img) return "/placeholder.png"
      try {
        const u = new URL(img)
        return u.toString()
      } catch {
        // bukan absolute URL -> anggap key di bucket
        return `https://shopco-product-images.s3.us-east-1.amazonaws.com/${encodeURIComponent(img)}`
      }
    }

    const loadImage = async () => {
      if (!product?.image) {
        if (mounted) setImageSrc("/placeholder.png")
        return
      }

      // kalau product.image sudah absolute URL -> pakai langsung
      try {
        new URL(product.image)
        if (mounted) setImageSrc(product.image)
        return
      } catch {
        // bukan absolute -> default ke S3 public url dulu
      }

      // Jika kamu pakai presigned URL (S3 private), uncomment bagian fetch presigned URL.
      // Fallback: langsung pakai S3 public URL via getImageUrl
      try {
        // contoh: fetch presigned url dari API route (app/api/s3-url)
        // const res = await fetch(`/api/s3-url?key=${encodeURIComponent(product.image)}`)
        // if (res.ok) {
        //   const json = await res.json()
        //   if (mounted) setImageSrc(json.url ?? getImageUrl(product.image))
        //   return
        // }
        // kalau tidak menggunakan presigned atau request gagal -> gunakan public URL
        if (mounted) setImageSrc(getImageUrl(product.image))
      } catch (err) {
        console.error("Error getting image url:", err)
        if (mounted) setImageSrc(getImageUrl(product.image))
      }
    }

    loadImage()
    return () => { mounted = false }
  }, [product?.image])

  const handleAddToCart = (e?: React.MouseEvent) => {
    if (e) e.preventDefault()
    if (!user) { router.push("/login"); return }
    addToCart(product.id, quantity, product.price, product.name)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const formatPrice = (p?: number, currency?: string) => {
    if (p == null) return "-"
    try {
      const cur = currency || "IDR"
      return new Intl.NumberFormat("id-ID", { style: "currency", currency: cur }).format(p)
    } catch {
      return p.toString()
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link href="/products" className="text-primary hover:underline mb-8 block">← Back to Products</Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="bg-neutral-100 rounded-lg h-96 flex items-center justify-center overflow-hidden relative">
          {!imgError && imageSrc ? (
            <Image
              src={imageSrc}
              alt={product.name}
              fill
              style={{ objectFit: "cover" }}
              className="transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImgError(true)}
            />
          ) : (
            <Image
              src="/placeholder.png"
              alt="placeholder"
              fill
              style={{ objectFit: "cover" }}
            />
          )}
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-sm text-primary font-semibold mb-2">{product.category}</p>
            <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
            <p className="text-neutral-600 text-lg">{product.description}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4" fill={i < Math.floor(product.rating) ? "currentColor" : "none"} />
              ))}
            </div>
            <span className="text-sm text-neutral-600">{product.rating} ({product.reviews} reviews)</span>
          </div>

          <div className="text-3xl font-bold text-primary">{formatPrice(product.price, product.currency)}</div>

          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${product.stock > 10 ? "bg-green-500" : "bg-yellow-500"}`} />
            <span className="text-sm">{product.stock > 10 ? "In Stock" : `Only ${product.stock} left`}</span>
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-semibold">Quantity</label>
            <div className="flex items-center gap-4">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="border border-border rounded px-3 py-2 hover:bg-neutral-50">−</button>
              <span className="w-8 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="border border-border rounded px-3 py-2 hover:bg-neutral-50">+</button>
            </div>
          </div>

          <Button onClick={handleAddToCart} size="lg" className="w-full gap-2" disabled={product.stock === 0}>
            <ShoppingCart className="w-5 h-5" />
            {added ? "Added to Cart!" : "Add to Cart"}
          </Button>

          {product.stock === 0 && <p className="text-red-500 text-sm">This product is currently out of stock</p>}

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
