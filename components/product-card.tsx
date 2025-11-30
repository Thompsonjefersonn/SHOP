"use client"

import type React from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Star, ShoppingCart, ImageOff } from "lucide-react" // Tambah icon ImageOff buat fallback
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useState, useMemo } from "react"

// Definisikan type product biar aman
interface Product {
  id: string
  name: string
  description: string
  price: number
  rating: number
  reviews?: number // optional krn kadang null
  stock: number
  image?: string    // Legacy (bisa url, bisa filename)
  imageKey?: string // New Standard (path di s3)
}

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const [added, setAdded] = useState(false)
  const [imgError, setImgError] = useState(false)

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

  // --- LOGIC PENENTUAN GAMBAR (PENTING) ---
  const imageUrl = useMemo(() => {
    // URL Bucket S3 Anda (Hardcode atau ambil dari ENV)
    const S3_BASE = "https://shopco-product-images.s3.us-east-1.amazonaws.com";
    const PLACEHOLDER = "/placeholder.png"; // Pastikan file ini ada di folder public

    // 1. Prioritas Utama: imageKey (Format baru dari upload)
    if (product.imageKey) {
       // Bersihkan slash ganda jika ada
       const cleanKey = product.imageKey.startsWith('/') ? product.imageKey.substring(1) : product.imageKey;
       return `${S3_BASE}/${cleanKey}`;
    }

    // 2. Prioritas Kedua: image (Format lama)
    if (product.image) {
      // Jika stringnya sudah dimulai dengan http/https, berarti itu URL lengkap
      if (product.image.startsWith("http")) {
        return product.image;
      }
      // Jika tidak, asumsikan itu cuma nama file (legacy data)
      return `${S3_BASE}/${product.image}`;
    }

    // 3. Fallback jika tidak ada gambar sama sekali
    return PLACEHOLDER;
  }, [product]);

  return (
    <Link href={`/products/${product.id}`}>
      <div className="bg-white rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col group">
        
        {/* Product Image Area */}
        <div className="relative w-full h-48 bg-gray-100 flex items-center justify-center">
          {!imgError ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImgError(true)}
            />
          ) : (
            // Tampilan jika gambar error/broken link
            <div className="flex flex-col items-center text-neutral-400">
                <ImageOff className="w-8 h-8 mb-1" />
                <span className="text-xs">No Image</span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4 flex flex-col flex-grow space-y-3">
          <h3 className="font-semibold text-lg line-clamp-2 leading-tight">{product.name}</h3>
          
          <p className="text-neutral-600 text-sm line-clamp-2 h-10">
            {product.description || "No description available."}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star 
                key={i} 
                className="w-3 h-3" 
                fill={i < Math.floor(product.rating || 0) ? "#fbbf24" : "none"} 
                stroke={i < Math.floor(product.rating || 0) ? "#fbbf24" : "#9ca3af"}
              />
            ))}
            <span className="text-xs text-neutral-600">({product.reviews || 0})</span>
          </div>

          {/* Price and Stock */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
            <div>
              <p className="text-xl font-bold text-primary">${Number(product.price).toFixed(2)}</p>
              <p className={`text-xs ${product.stock > 10 ? "text-green-600" : "text-yellow-600"}`}>
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </p>
            </div>
            <Button 
                onClick={handleAddToCart} 
                size="sm" 
                variant={added ? "default" : "outline"} 
                className="gap-1 transition-all"
                disabled={product.stock <= 0}
            >
              <ShoppingCart className="w-4 h-4" />
              {added ? "Added" : ""}
            </Button>
          </div>
        </div>
      </div>
    </Link>
  )
}