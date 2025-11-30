"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Loader2, Save, Upload } from "lucide-react"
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
  imageKey?: string
}

interface ProductFormProps {
  initialData?: Product // Data awal (untuk mode Edit)
  isEdit?: boolean
}

// helper kecil: selalu return Record<string,string>
function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {}
  try {
    const token = localStorage.getItem("token")
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

// upload helper: XMLHttpRequest untuk progress
function uploadToS3(presignUrl: string, file: File, onProgress?: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", presignUrl)
    xhr.setRequestHeader("Content-Type", file.type)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error("Upload failed: " + xhr.status))
    }
    xhr.onerror = () => reject(new Error("Network error"))
    xhr.send(file)
  })
}

export default function ProductForm({ initialData, isEdit = false }: ProductFormProps) {
  const router = useRouter()
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || ""
  const [isSubmitting, setIsSubmitting] = useState(false)

  // file + preview + progress + imageKey
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<number>(0)
  const [imageKey, setImageKey] = useState<string | undefined>(initialData?.imageKey)

  // State form inisialisasi dengan data lama jika ada
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price ?? "",
    category: initialData?.category || "Electronics",
    stock: initialData?.stock ?? "",
    rating: initialData?.rating ?? "",
    imageUrl: initialData?.imageUrl || "",
  })

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        description: initialData.description || "",
        price: initialData.price ?? "",
        category: initialData.category || "Electronics",
        stock: initialData.stock ?? "",
        rating: initialData.rating ?? "",
        imageUrl: initialData.imageUrl || "",
      })
      setImageKey(initialData.imageKey)
      if (initialData.imageUrl) setPreviewUrl(initialData.imageUrl)
    }
  }, [initialData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null
    setFile(f)
    setUploadProgress(0)
    if (f) {
      setPreviewUrl(URL.createObjectURL(f))
    } else {
      setPreviewUrl(initialData?.imageUrl || null)
    }
  }

  // minta presign ke backend
  async function requestPresign(filename: string, contentType: string) {
    const res = await fetch(`${baseUrl}/presign`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({ filename, contentType })
    })
    if (!res.ok) throw new Error("Presign request failed")
    return res.json() as Promise<{ url: string; key: string }>
  }

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!baseUrl) return alert("API URL Missing")
    setIsSubmitting(true)

    try {
      // 1. Validasi angka (tetap sama)
      const priceNum = Number(formData.price)
      const stockNum = Number(formData.stock)
      const ratingNum = Number(formData.rating)
      
      if (Number.isNaN(priceNum)) throw new Error("Price harus angka")
      // ... validasi lain ...

      // 2. Siapkan variabel untuk Key yang akan dikirim
      // Default-nya ambil dari state (jika tidak ada upload baru)
      let finalKey = imageKey; 

      // 3. Logic Upload
      if (file) {
        const presign = await requestPresign(file.name, file.type)
        await uploadToS3(presign.url, file, (p) => setUploadProgress(p))
        
        // Update variable LOKAL agar bisa dipakai langsung di bawah
        finalKey = presign.key 
        
        // Update state agar UI ikut berubah (untuk render berikutnya)
        setImageKey(presign.key) 
      }

      // 4. Build Payload menggunakan VARIABLE LOKAL (finalKey)
      const payload: any = {
        ...formData,
        price: priceNum,
        stock: Number.isNaN(stockNum) ? 0 : stockNum,
        rating: Number.isNaN(ratingNum) ? 0 : ratingNum,
        imageKey: finalKey || "", // <--- PAKAI finalKey, JANGAN imageKey state
      }

      // Opsional: set imageUrl jika Anda ingin menyimpan URL publik juga
      // if (finalKey) payload.imageUrl = `https://BUCKET.s3.amazonaws.com/${finalKey}`

      console.log("Sending payload:", payload); // Debugging: cek di console browser

      const commonHeaders: Record<string, string> = {
        "Content-Type": "application/json",
        ...getAuthHeaders()
      }

      // 5. Kirim ke Backend (tetap sama)
      let res: Response
      if (isEdit && initialData?.id) {
        res = await fetch(`${baseUrl}/products`, {
          method: "PUT",
          headers: commonHeaders,
          body: JSON.stringify({ id: initialData.id, ...payload })
        })
      } else {
        res = await fetch(`${baseUrl}/products`, {
          method: "POST",
          headers: commonHeaders,
          body: JSON.stringify(payload)
        })
      }

      if (res.ok) {
        router.push("/admin/products")
        router.refresh()
      } else {
        const err = await res.json().catch(() => ({ message: "Unknown error" }))
        alert(`Gagal menyimpan: ${err.message || "Unknown error"}`)
      }
    } catch (err: any) {
      console.error(err)
      alert(err.message || "Terjadi kesalahan")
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
                    <Input type="number" name="price" value={formData.price as any} onChange={handleChange} required step="0.01" />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Stock</label>
                    <Input type="number" name="stock" value={formData.stock as any} onChange={handleChange} required />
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
                    <Input type="number" name="rating" value={formData.rating as any} onChange={handleChange} step="0.1" max="5" />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Image</label>
                <div className="flex items-center gap-3">
                  <input type="file" accept="image/*" onChange={handleFileChange} />
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Upload className="w-4 h-4" />
                    <span>{file ? file.name : (imageKey ? "Using existing image" : "No image selected")}</span>
                  </div>
                </div>

                {previewUrl && (
                  <div className="mt-3">
                    <img src={previewUrl} alt="preview" className="max-h-40 rounded-md border" />
                  </div>
                )}

                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="mt-2">
                    <div className="text-sm">Uploading: {uploadProgress}%</div>
                    <div className="w-full bg-gray-200 rounded h-2 mt-1">
                      <div style={{ width: `${uploadProgress}%` }} className="h-2 bg-primary rounded" />
                    </div>
                  </div>
                )}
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
