"use client"

import { useEffect, useMemo, useState } from "react"
import ProductCard from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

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
}

const DEFAULT_CATEGORIES = ["All", "Electronics", "Furniture", "Accessories"]

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedCategory, setSelectedCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")

  // Fetch products dari API saat mount
  useEffect(() => {
    let mounted = true
    const API = process.env.NEXT_PUBLIC_API_URL || ""

    if (!API) {
      setError("API URL not configured (NEXT_PUBLIC_API_URL)")
      setLoading(false)
      return
    }

    setLoading(true)
    fetch(`${API}/products`)
      .then(async (res) => {
        if (!res.ok) {
          const t = await res.text()
          throw new Error(`${res.status} ${res.statusText}: ${t}`)
        }
        return res.json()
      })
      .then((data: Product[] | { body: string }) => {
        // Beberapa konfigurasi API Gateway membungkus response dalam { body: "..." }
        const parsed = Array.isArray(data)
          ? (data as Product[])
          : typeof (data as any).body === "string"
          ? JSON.parse((data as any).body)
          : (data as any)

        if (mounted) {
          setProducts(parsed)
          setError(null)
        }
      })
      .catch((err) => {
        console.error("Fetch products error:", err)
        if (mounted) setError(err.message || "Failed to load products")
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  // derive categories dynamically dari produk (plus "All"), fallback ke DEFAULT_CATEGORIES
  const categories = useMemo(() => {
    if (!products || products.length === 0) return DEFAULT_CATEGORIES
    const cats = Array.from(new Set(products.map((p) => p.category))).sort()
    return ["All", ...cats]
  }, [products])

  const q = searchQuery.trim().toLowerCase()
  const filteredProducts = products.filter((p) => {
    const categoryMatch = selectedCategory === "All" || p.category === selectedCategory
    const searchMatch = q === "" || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    return categoryMatch && searchMatch
  })

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-8">Our Products</h1>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              type="text"
              placeholder="Search products by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-full md:w-96"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-3 mb-8 flex-wrap">
          {categories.map((category) => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              variant={selectedCategory === category ? "default" : "outline"}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Product Count / loading / error */}
        {loading ? (
          <p className="text-neutral-600 mb-6">Loading products…</p>
        ) : error ? (
          <p className="text-red-500 mb-6">Error: {error}</p>
        ) : (
          <p className="text-neutral-600 mb-6">
            Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {!loading && filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-neutral-600">No products found in this category.</p>
        </div>
      )}
    </div>
  )
}
