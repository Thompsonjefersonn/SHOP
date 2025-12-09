"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Loader2, Save, Upload } from "lucide-react"
import Link from "next/link"
import { fetchAuthSession } from "aws-amplify/auth" // ✅ FIX 1: Import Amplify Auth

// Sesuaikan interface dengan DynamoDB
export interface Product {
  id?: string
  name: string
  description: string
  price: number
  category: string
  stock: number
  rating: number
  image?: string    // Ini URL lengkap (https://...)
  imageKey?: string // Ini nama file di S3 (products/...)
}

interface ProductFormProps {
  initialData?: Product
  isEdit?: boolean
}

// ✅ FIX 2: Helper Auth diganti pakai Amplify
const getToken = async () => {
  try {
    const session = await fetchAuthSession()
    const token = session.tokens?.idToken?.toString()
    return token
  } catch (err) {
    console.error("Auth session missing", err)
    return null
  }
}

// Helper Upload ke S3 (Tetap pakai XMLHttpRequest biar ada progress bar)
function uploadToS3(presignUrl: string, file: File, contentType: string, onProgress?: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", presignUrl)
    // PENTING: Content-Type harus sama persis dengan yang direquest saat presign
    xhr.setRequestHeader("Content-Type", contentType) 

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error("Upload failed: " + xhr.status))
    }
    xhr.onerror = () => reject(new Error("Network error during upload"))
    xhr.send(file)
  })
}

export default function ProductForm({ initialData, isEdit = false }: ProductFormProps) {
  const router = useRouter()
  // Pastikan ambil URL dari env, dan buang slash di akhir kalau ada
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "")
  
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Upload State
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<number>(0)
  
  // Kita simpan URL dan Key dari data awal
  const [finalImageUrl, setFinalImageUrl] = useState<string | undefined>(initialData?.image)
  const [finalImageKey, setFinalImageKey] = useState<string | undefined>(initialData?.imageKey)

  // Form State
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price ?? "",
    category: initialData?.category || "Electronics",
    stock: initialData?.stock ?? "",
    rating: initialData?.rating ?? "",
  })

  // Set initial preview
  useEffect(() => {
    if (initialData?.image) {
      setPreviewUrl(initialData.image)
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
      setPreviewUrl(initialData?.image || null)
    }
  }

  // ✅ FIX 3: Request Presign ke endpoint /upload yang benar
  async function requestPresign(fileName: string, fileType: string) {
    const token = await getToken()
    
    // Panggil Lambda UploadService
    const res = await fetch(`${baseUrl}/upload`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        // Jangan lupa header auth kalau API Gateway filternya nyala
        ...(token ? { Authorization: `Bearer ${token}` } : {}) 
      },
      body: JSON.stringify({ fileName, fileType })
    })

    if (!res.ok) throw new Error("Gagal meminta URL Upload")
    
    // Return sesuai response Lambda UploadService: { uploadUrl, imageUrl }
    return res.json() as Promise<{ uploadUrl: string; imageUrl: string }>
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!baseUrl) return alert("API URL Missing in .env")
    setIsSubmitting(true)

    try {
      const token = await getToken()
      if (!token) throw new Error("Anda harus login")

      // 1. Validasi Angka
      const priceNum = Number(formData.price)
      const stockNum = Number(formData.stock)
      const ratingNum = Number(formData.rating)
      
      if (Number.isNaN(priceNum)) throw new Error("Price harus angka")

      // 2. Logic Upload Gambar (Jika ada file baru)
      let currentImageUrl = finalImageUrl;
      let currentImageKey = finalImageKey;

      if (file) {
        // A. Minta URL
        const presignData = await requestPresign(file.name, file.type)
        
        // B. Upload ke S3
        await uploadToS3(presignData.uploadUrl, file, file.type, (p) => setUploadProgress(p))
        
        // C. Update variable lokal
        currentImageUrl = presignData.imageUrl
        // Key bisa kita ekstrak dari URL atau biarkan null kalau gak butuh tracking ketat
        // Contoh URL: https://bucket.s3.../products/123-sepatu.jpg
        // currentImageKey = ... (opsional)
      }

      // 3. Siapkan Payload untuk ProductService
      const payload: any = {
        ...formData,
        price: priceNum,
        stock: Number.isNaN(stockNum) ? 0 : stockNum,
        rating: Number.isNaN(ratingNum) ? 0 : ratingNum,
        reviews: initialData?.rating || 0, // Pertahankan review count
        image: currentImageUrl || "", // ✅ FIX 4: Kirim 'image' (URL) bukan Key
      }

      console.log("Sending payload:", payload);

      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }

      // 4. Kirim ke Backend
      let res: Response
      if (isEdit && initialData?.id) {
        // PUT
        res = await fetch(`${baseUrl}/products`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ id: initialData.id, ...payload })
        })
      } else {
        // POST
        res = await fetch(`${baseUrl}/products`, {
          method: "POST",
          headers,
          body: JSON.stringify(payload)
        })
      }

      if (res.ok) {
        router.push("/admin/products")
        router.refresh()
      } else {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || "Gagal menyimpan produk")
      }

    } catch (err: any) {
      console.error(err)
      alert(err.message || "Terjadi kesalahan")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link href="/admin/products" className="flex items-center gap-2 text-neutral-500 mb-8 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{isEdit ? "Edit Product" : "Add New Product"}</h1>
        <p className="text-neutral-600">{isEdit ? "Update product details" : "Create a new item in catalog"}</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-border p-8 space-y-8 shadow-sm">
        
        {/* Basic Info */}
        <div className="grid gap-6">
            <div>
                <label className="block text-sm font-semibold mb-2">Product Name</label>
                <Input name="name" value={formData.name} onChange={handleChange} required placeholder="Sony WH-1000XM5" />
            </div>
            
            <div>
                <label className="block text-sm font-semibold mb-2">Description</label>
                <textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange} 
                    required 
                    rows={4}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
            </div>
        </div>

        {/* Pricing & Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-semibold mb-2">Price ($)</label>
                <Input type="number" name="price" value={formData.price as any} onChange={handleChange} required placeholder="4500000" />
            </div>
            <div>
                <label className="block text-sm font-semibold mb-2">Stock</label>
                <Input type="number" name="stock" value={formData.stock as any} onChange={handleChange} required placeholder="10" />
            </div>
            <div>
                <label className="block text-sm font-semibold mb-2">Category</label>
                <select 
                    name="category" 
                    value={formData.category} 
                    onChange={handleChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                >
                    <option value="Electronics">Electronics</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Home">Home</option>
                    <option value="Books">Books</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-semibold mb-2">Rating (Initial)</label>
                <Input type="number" name="rating" value={formData.rating as any} onChange={handleChange} step="0.1" max="5" placeholder="0.0" />
            </div>
        </div>

        {/* Image Upload Section */}
        <div className="border-t pt-6">
            <label className="block text-sm font-semibold mb-4">Product Image</label>
            
            <div className="flex flex-col sm:flex-row gap-6 items-start">
                {/* Upload Area */}
                <div className="flex-1 w-full">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 text-gray-400 mb-2" />
                            <p className="text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-gray-500">SVG, PNG, JPG or GIF (MAX. 2MB)</p>
                        </div>
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    </label>

                    {/* Progress Bar */}
                    {uploadProgress > 0 && uploadProgress < 100 && (
                        <div className="mt-3">
                            <div className="flex justify-between text-xs mb-1">
                                <span>Uploading...</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Preview Area */}
                <div className="w-32 h-32 flex-shrink-0 bg-gray-100 rounded-lg border flex items-center justify-center overflow-hidden">
                    {previewUrl ? (
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-xs text-gray-400">No image</span>
                    )}
                </div>
            </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
            <Link href="/admin/products">
                <Button type="button" variant="outline" className="px-6">Cancel</Button>
            </Link>
            <Button type="submit" disabled={isSubmitting} className="px-6 bg-black text-white hover:bg-gray-800">
                {isSubmitting ? <Loader2 className="animate-spin w-4 h-4 mr-2"/> : <Save className="w-4 h-4 mr-2"/>}
                {isEdit ? "Update Product" : "Save Product"}
            </Button>
        </div>

      </form>
    </div>
  )
}