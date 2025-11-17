"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { Product } from "./product-data"

interface ProductContextType {
  products: Product[]
  getProductById: (id: string) => Product | undefined
}

const ProductContext = createContext<ProductContextType | undefined>(undefined)

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL

    if (!API) {
      console.error("API URL not configured")
      return
    }

    fetch(`${API}/products`)
      .then(async (res) => {
        const json = await res.json()
        // kalau API gateway mengembalikan { body: "...json string..." }
        const parsed = typeof json.body === "string" ? JSON.parse(json.body) : json
        setProducts(parsed)
      })
      .catch((err) => {
        console.error("Failed to load products:", err)
      })
      .finally(() => setLoading(false))
  }, [])

  const getProductById = (id: string) => products.find((p) => p.id === id)

  return (
    <ProductContext.Provider value={{ products, getProductById }}>
      {!loading && children}
    </ProductContext.Provider>
  )
}

export function useProducts() {
  const ctx = useContext(ProductContext)
  if (!ctx) throw new Error("useProducts must be used within ProductProvider")
  return ctx
}
