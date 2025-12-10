"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, ArrowLeft, Loader2, RefreshCw } from "lucide-react"
import Link from "next/link"

// Interface Product sesuai dengan database DynamoDB
interface Product {
  id: string
  name: string
  description?: string
  price: number
  category: string
  stock: number
  rating: number
  image?: string
  imageUrl?: string
}

export default function AdminProductsPage() {
  const { user } = useAuth()
  const router = useRouter()

  // State lokal
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [initialized, setInitialized] = useState(false)



  // Base URL dari env
  const baseUrl = typeof window !== "undefined" ? process.env.NEXT_PUBLIC_API_URL : undefined

  // Helper header constant (jika butuh tambahan header, tambahkan di sini)
  const defaultHeaders = { "Content-Type": "application/json" }

  // --- FETCH ALL PRODUCTS (GET) ---
  const fetchProducts = useCallback(async (signal?: AbortSignal) => {
    if (!baseUrl) {
      console.warn("NEXT_PUBLIC_API_URL not defined")
      setProducts([])
      setIsLoading(false)
      setInitialized(true)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch(`${baseUrl}/products`, {
        method: "GET",
        headers: defaultHeaders,
        signal,
      })

      if (!res.ok) {
        const text = await res.text().catch(() => "")
        console.error("Fetch products failed:", res.status, res.statusText, text)
        setProducts([])
        setError(`Failed to fetch products: ${res.status} ${res.statusText}`)
        return
      }

      const data = await res.json().catch(() => null)
      setProducts(Array.isArray(data) ? data : [])
    } catch (err: any) {
      if (err?.name === "AbortError") {
        console.log("Fetch products aborted")
        return
      }
      console.error("Error connecting to server while fetching products:", err)
      setProducts([])
      setError("Error connecting to server")
    } finally {
      setIsLoading(false)
      setInitialized(true)
    }
  }, [baseUrl])

  // --- DELETE PRODUCT (DELETE) ---
  const handleDeleteProduct = async (id: string) => {
    if (!baseUrl) {
      alert("API base URL is not configured")
      return
    }

    if (!confirm("Are you sure you want to delete this product? This action cannot be undone.")) return

    setIsDeleting(id)
    try {
      // Prefer using path param /products/{id}
      const endpoint = `${baseUrl}/products?id=${encodeURIComponent(id)}`
      // If your API expects ?id=, uncomment the next line and comment the previous:
      // const endpoint = `${baseUrl}/products?id=${encodeURIComponent(id)}`

      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: defaultHeaders,
      })

      if (!res.ok) {
        const text = await res.text().catch(() => "")
        console.error("Delete failed:", res.status, res.statusText, text)
        const parsed = (() => {
          try { return JSON.parse(text) } catch { return null }
        })()
        alert(`Failed to delete: ${parsed?.message || text || res.statusText}`)
        return
      }

      // update UI
      setProducts(prev => prev.filter(p => p.id !== id))
    } catch (err) {
      console.error("Error deleting product:", err)
      alert("Error deleting product")
    } finally {
      setIsDeleting(null)
    }
  }

  // Load data saat pertama kali buka (hanya untuk admin)
  useEffect(() => {
    if (!user) return
    if (user.role !== "admin") {
      router.push("/")
      return
    }

    const ac = new AbortController()
    fetchProducts(ac.signal)

    return () => {
      ac.abort()
    }
  }, [user, router, fetchProducts])

  // helper manual refresh
  const onRefresh = async () => {
    const ac = new AbortController()
    await fetchProducts(ac.signal)
  }

  if (!user || user.role !== "admin") return null

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link href="/admin" className="text-sm text-neutral-500 hover:text-primary mb-2 inline-flex items-center">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Link>
          <h1 className="text-4xl font-bold mb-2">Products</h1>
          <p className="text-neutral-600">Manage your product catalog (Database Mode)</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onRefresh} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
          <Link href="/admin/products-new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded p-3 bg-red-50 text-red-700 border border-red-100">
          {error}
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-lg border border-border overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="animate-spin w-8 h-8 text-primary" />
          </div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-border bg-neutral-50">
              <tr>
                <th className="text-left py-3 px-6 font-semibold text-sm">Product</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Category</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Price</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Stock</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Rating</th>
                <th className="text-right py-3 px-6 font-semibold text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-neutral-500">
                    No products found in database. Start by adding a new product.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-neutral-600 truncate max-w-[200px]">
                          {product.description ? product.description.substring(0, 50) + "..." : ""}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm">
                      <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                        {product.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-semibold">${Number(product.price).toFixed(2)}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          product.stock > 20 ? "bg-green-100 text-green-800" :
                          product.stock > 0 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm">⭐ {product.rating || 0}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/admin/products/${product.id}`}>
                          <Button variant="outline" size="sm" className="gap-2 bg-transparent h-8">
                            <Edit className="w-3.5 h-3.5" />
                            Edit
                          </Button>
                        </Link>

                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2 text-red-600 bg-transparent hover:bg-red-50 hover:text-red-700 border-red-200 h-8"
                          onClick={() => handleDeleteProduct(product.id)}
                          disabled={isDeleting === product.id}
                        >
                          {isDeleting === product.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
