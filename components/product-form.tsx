"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Loader2, Save } from "lucide-react"
import Link from "next/link"

// Sesuaikan interface dengan DynamoDB
export interface Product {
  id?: string
  name: string
  description: string
  price: number
  category: string
  stock: number
  rating: number
  imageUrl?: string
}

interface ProductFormProps {
  initialData?: Product // Data awal (untuk mode Edit)
  isEdit?: boolean
}

export default function ProductForm({ initialData, isEdit = false }: ProductFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const baseUrl = process.env.NEXT_PUBLIC_API_URL

  // State form inisialisasi dengan data lama jika ada
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price || "",
    category: initialData?.category || "Electronics",
    stock: initialData?.stock || "",
    rating: initialData?.rating || "",
    imageUrl: initialData?.imageUrl || "",
  })

  // Update form jika initialData berubah (penting saat fetch selesai)
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        description: initialData.description || "",
        price: initialData.price || "",
        category: initialData.category || "Electronics",
        stock: initialData.stock || "",
        rating: initialData.rating || "",
        imageUrl: initialData.imageUrl || "",
      })
    }
  }, [initialData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!baseUrl) return alert("API URL Missing")
    
    setIsSubmitting(true)

    try {
      // Siapkan payload (convert angka)
      const payload = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        rating: Number(formData.rating),
      }

      let res
      if (isEdit && initialData?.id) {
        // === MODE EDIT (PUT) ===
        // Kirim ID di dalam body agar Lambda tahu mana yang diupdate
        res = await fetch(`${baseUrl}/products`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: initialData.id, 
            ...payload
          }),
        })
      } else {
        // === MODE ADD (POST) ===
        res = await fetch(`${baseUrl}/products`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      }

      if (res.ok) {
        router.push("/admin/products")
        router.refresh() // Refresh halaman admin agar data baru muncul
      } else {
        const errorData = await res.json()
        alert(`Gagal menyimpan: ${errorData.message || "Unknown Error"}`)
      }
    } catch (error) {
      console.error(error)
      alert("Terjadi kesalahan koneksi")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link href="/admin/products" className="flex items-center gap-2 text-neutral-500 mb-8 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{isEdit ? "Edit Product" : "Add New Product"}</h1>
        <p className="text-neutral-600">{isEdit ? "Update product details" : "Create a new item in catalog"}</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-border p-8 space-y-6 shadow-sm">
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium mb-1">Product Name</label>
                <Input name="name" value={formData.name} onChange={handleChange} required placeholder="Product Name" />
            </div>
            
            <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange} 
                    required 
                    rows={3}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Price ($)</label>
                    <Input type="number" name="price" value={formData.price} onChange={handleChange} required step="0.01" />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Stock</label>
                    <Input type="number" name="stock" value={formData.stock} onChange={handleChange} required />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Category</label>
                    <select 
                        name="category" 
                        value={formData.category} 
                        onChange={handleChange}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="Electronics">Electronics</option>
                        <option value="Clothing">Clothing</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Home">Home</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Rating (0-5)</label>
                    <Input type="number" name="rating" value={formData.rating} onChange={handleChange} step="0.1" max="5" />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Image URL</label>
                <Input name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." />
            </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
            <Link href="/admin/products"><Button type="button" variant="outline">Cancel</Button></Link>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin w-4 h-4 mr-2"/> : <Save className="w-4 h-4 mr-2"/>}
                {isEdit ? "Update Product" : "Save Product"}
            </Button>
        </div>
      </form>
    </div>
  )
}