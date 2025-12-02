"use client"

import { useEffect, useMemo, useState } from "react"
// Asumsi ProductCard, Button, dan Input sudah diimpor dengan benar
import ProductCard from "@/components/product-card" 
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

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

  // --- DATA FETCHING (Dipotong dari useProducts hook untuk contoh ini) ---
  useEffect(() => {
    let mounted = true
    // Catatan: Pastikan NEXT_PUBLIC_API_URL terkonfigurasi di .env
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
    <div className=" mx-auto px-4 py-12 bg-white dark:bg-gray-900 min-h-screen bg-gradient-to-b from-blue-100 to-gray-50">
      <div className="max-w-7xl mx-auto text-center">
        <div className="mb-8">
                <div className="text-center mb-3 py-4 bg-gradient-to-b from-gray-50 to-blue-100 dark:from-gray-800 dark:to-gray-900 rounded-xl shadow-lg">
                    <p className="text-md font-semibold text-indigo-600 dark:text-blue-400 mb-2 uppercase tracking-widest">
                        Discover The Collection
                    </p>
                    <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
                        Explore Our Products
                    </h1>
                    <p className="text-md mt-2 text-gray-600 dark:text-gray-400">
                        Find the perfect product for your needs.
                    </p>
                </div>
                <div className="p-5 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700">
                    
                    <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Filters & Search</h2>
                    
                    <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                        <div className="relative w-full md:w-1/2 order-2 md:order-1"> 
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <Input
                                type="text"
                                placeholder="Search products by name or description..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 w-full h-12 rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:border-indigo-500 focus:ring-indigo-500 text-gray-900 dark:text-white"
                            />
                        </div>
                        <div className="flex gap-2 flex-wrap order-1 md:order-2">
                            {categories.map((category) => (
                                <Button
                                    key={category}
                                    onClick={() => setSelectedCategory(category)}
                                    variant={selectedCategory === category ? "default" : "outline"}
                                    className={selectedCategory === category 
                                        ? "bg-indigo-500 hover:bg-indigo-700 text-white font-semibold shadow-md transition-all duration-200" 
                                        : "text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-gray-700 transition-all duration-200"
                                    }
                                >
                                    {category}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-6 mt-4">
                            <svg className="animate-spin h-6 w-6 text-indigo-600 mr-3" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <p className="text-lg text-indigo-600 dark:text-indigo-400">Loading products…</p>
                        </div>
                    ) : error ? (
                        <div className="p-4 bg-red-100 dark:bg-red-900 border-l-4 border-red-500 text-red-700 dark:text-red-300 mt-6 rounded" role="alert">
                            <p className="font-bold">Fetch Error</p>
                            <p>{error}</p>
                        </div>
                    ) : (
                        <p className="text-md text-gray-700 dark:text-gray-300 mt-4 font-medium text-center md:text-left">
                            Showing <span className="font-bold text-indigo-600 dark:text-indigo-400">{filteredProducts.length}</span> product{filteredProducts.length !== 1 ? "s" : ""} in the <span className="font-bold">{selectedCategory}</span> category.
                        </p>
                    )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              
              {!loading && filteredProducts.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl mt-12 bg-gray-50 dark:bg-gray-800">
                  <p className="text-5xl mb-3">🔎</p>
                  <p className="text-xl font-semibold text-gray-500 dark:text-gray-400 mb-3">No Products Found</p>
                  <p className="text-gray-400 dark:text-gray-500">Try adjusting your category filter or modifying your search query.</p>
                </div>
              )}
      </div>
      
    </div>
  )
}