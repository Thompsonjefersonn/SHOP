"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter, useParams } from "next/navigation"
import { useEffect } from "react"
import { useProducts } from "@/lib/product-context"
import ProductForm from "@/components/product-form"

export default function EditProductPage() {
  const { user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const { getProductById } = useProducts()

  const productId = params.id as string
  const product = getProductById(productId)

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "admin") {
    return null
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <p className="text-neutral-600">Product not found</p>
      </div>
    )
  }

  return <ProductForm product={product} isEdit={true} />
}
