"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useProducts } from "@/lib/product-context"
import type { Product } from "@/lib/product-data"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

interface ProductFormProps {
  product?: Omit<Product, "reviews">
  isEdit?: boolean
}

export default function ProductForm({ product, isEdit = false }: ProductFormProps) {
  const router = useRouter()
  const { addProduct, updateProduct } = useProducts()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price || 0,
    image: product?.image || "",
    category: product?.category || "Electronics",
    stock: product?.stock || 0,
    rating: product?.rating || 0,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" || name === "stock" || name === "rating" ? Number.parseFloat(value) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (isEdit && product?.id) {
        updateProduct(product.id, formData)
      } else {
        addProduct(formData)
      }
      router.push("/admin/products")
    } catch (error) {
      console.error("Error saving product:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link href="/admin/products" className="flex items-center gap-2 text-accent mb-8 hover:underline">
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      <div>
        <h1 className="text-4xl font-bold mb-2">{isEdit ? "Edit Product" : "Add New Product"}</h1>
        <p className="text-neutral-600 mb-8">{isEdit ? "Update product details" : "Create a new product"}</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-border p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold mb-2">Product Name *</label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g. Premium Wireless Headphones"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-border rounded-md"
            >
              <option>Electronics</option>
              <option>Furniture</option>
              <option>Accessories</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Price ($) *</label>
            <Input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              step="0.01"
              min="0"
              placeholder="0.00"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Stock Quantity *</label>
            <Input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              required
              min="0"
              placeholder="0"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Rating (0-5) *</label>
            <Input
              type="number"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
              required
              min="0"
              max="5"
              step="0.1"
              placeholder="4.5"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Image URL *</label>
            <Input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              required
              placeholder="/product-image.png"
              className="w-full"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            placeholder="Enter product description"
            rows={4}
            className="w-full px-3 py-2 border border-border rounded-md"
          />
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={isSubmitting} className="gap-2">
            {isSubmitting ? "Saving..." : isEdit ? "Update Product" : "Add Product"}
          </Button>
          <Link href="/admin/products">
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
