"use client"

import { useEffect, useMemo, useState } from "react"
import ProductCard from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, PackageOpen, Filter } from "lucide-react"

// --- TYPE DEFINITION ---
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
  // --- STATE MANAGEMENT ---
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedCategory, setSelectedCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")

  // --- DATA FETCHING ---
  useEffect(() => {
    let mounted = true
    const API = process.env.NEXT_PUBLIC_API_URL || ""

    if (!API) {
      // Mocking data for UI Preview purpose if API is missing
      // Remove this mock block in production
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

  // --- LOGIKA DERIVED STATE & FILTERING ---
  const categories = useMemo(() => {
    if (!products || products.length === 0) return DEFAULT_CATEGORIES
    const cats = Array.from(new Set(products.map((p) => p.category))).sort()
    return ["All", ...cats]
  }, [products])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      const categoryMatch = selectedCategory === "All" || p.category === selectedCategory
      const searchMatch = q === "" || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      return categoryMatch && searchMatch
    })
  }, [products, selectedCategory, searchQuery])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* HERO SECTION */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
          <div className="inline-flex items-center justify-center p-2 mb-6 bg-indigo-50 dark:bg-indigo-900/30 rounded-full">
            <span className="px-3 py-1 text-xs font-semibold tracking-wide text-indigo-600 dark:text-indigo-400 uppercase rounded-full bg-white dark:bg-slate-800 shadow-sm">
              New Arrivals
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
            Curated Collection
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-slate-600 dark:text-slate-400">
            Discover premium products chosen for quality and style. Find exactly what you need with our smart search.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        {/* CONTROLS SECTION (Floating Card) */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-4 md:p-6 mb-12">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            
            {/* Search Input */}
            <div className="relative w-full md:max-w-md group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 rounded-full border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400 mr-2 flex items-center gap-1">
                  <Filter className="w-4 h-4" /> Filter:
                </span>
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`
                      px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap
                      ${selectedCategory === category
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none transform scale-105"
                        : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 hover:text-slate-900"
                      }
                    `}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          {/* Result Count */}
          {!loading && !error && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400 flex justify-between items-center">
               <span>Showing <strong>{filteredProducts.length}</strong> results</span>
               {searchQuery && <span className="text-indigo-500 cursor-pointer hover:underline" onClick={() => setSearchQuery("")}>Clear search</span>}
            </div>
          )}
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            </div>
            <p className="mt-4 text-slate-500 animate-pulse">Fetching your products...</p>
          </div>
        )}

        {/* ERROR STATE */}
        {error && (
          <div className="max-w-lg mx-auto p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center">
            <p className="text-red-600 dark:text-red-400 font-semibold mb-2">Something went wrong</p>
            <p className="text-red-500 dark:text-red-300 text-sm mb-4">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
              Try Again
            </Button>
          </div>
        )}

        {/* PRODUCTS GRID */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 mb-20">
            {filteredProducts.map((product) => (
              <div key={product.id} className="transition-transform duration-300 hover:-translate-y-1">
                 {/* Pastikan ProductCard Anda mendukung className atau style container yang responsif */}
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 mx-auto max-w-2xl">
            <div className="bg-slate-50 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <PackageOpen className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No products found</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
              We couldn't find any products matching "{searchQuery}" in the {selectedCategory} category.
            </p>
            <Button 
              onClick={() => {setSearchQuery(""); setSelectedCategory("All")}}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-8"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}