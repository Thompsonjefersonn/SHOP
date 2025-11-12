"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { useProducts } from "@/lib/product-context"

export default function AdminProductsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { products, deleteProduct } = useProducts()

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "admin") {
    return null
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Products</h1>
          <p className="text-neutral-600">Manage your product catalog</p>
        </div>
        <Link href="/admin/products-new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg border border-border overflow-hidden">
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
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-border hover:bg-neutral-50">
                <td className="py-4 px-6">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-neutral-600">{product.description.substring(0, 50)}...</p>
                  </div>
                </td>
                <td className="py-4 px-6 text-sm">{product.category}</td>
                <td className="py-4 px-6 font-semibold">${product.price.toFixed(2)}</td>
                <td className="py-4 px-6">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      product.stock > 20 ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td className="py-4 px-6 text-sm">⭐ {product.rating}</td>
                <td className="py-4 px-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/admin/products/${product.id}`}>
                      <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                        <Edit className="w-4 h-4" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 text-red-600 bg-transparent hover:bg-red-50"
                      onClick={() => deleteProduct(product.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
