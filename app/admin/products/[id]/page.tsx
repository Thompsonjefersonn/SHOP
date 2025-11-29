"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState, use } from "react"
import { Loader2 } from "lucide-react"
import ProductForm, { Product } from "@/components/product-form"

// Next.js 15 params unwrap
export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { user } = useAuth()
  const router = useRouter()
  
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  const baseUrl = process.env.NEXT_PUBLIC_API_URL

  // 1. Fetch data produk saat halaman dibuka
  useEffect(() => {
 const fetchProduct = async () => {
      if (!baseUrl) return
      try {
        console.log("Fetching ID:", id) // 1. Cek ID yang direquest

        // Pastikan endpointnya benar (/products/ atau /product?id=)
        const res = await fetch(`${baseUrl}/products/${id}`) 
        // ATAU const res = await fetch(`${baseUrl}/product?id=${id}`)
        
        console.log("Status Response:", res.status) // 2. Cek status (200, 404, 403?)

        if (res.ok) {
          const data = await res.json()
          console.log("DATA DARI SERVER:", data) // 3. Cek isi data mentah

          // Logika pengecekan data kosong
          if (!data || Object.keys(data).length === 0) {
             console.error("Data kosong!")
          } else {
             // Perbaikan Potensial:
             // Jika data server terbungkus (misal: data.product), sesuaikan disini
             // Contoh: setProduct(data.product) 
             setProduct(data) 
          }
        } else {
          console.error("Failed to fetch product")
        }
      } catch (error) {
        console.error("Error connecting server", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (user && user.role === "admin") {
      fetchProduct()
    } else if (user && user.role !== "admin") {
      router.push("/")
    }
  }, [id, user, router, baseUrl])

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
      </div>
    )
  }

  if (!product) return null

  // Render Form dengan mode isEdit=true
  return <ProductForm initialData={product} isEdit={true} />
}