"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { Product } from "./product-data"
import { products as defaultProducts } from "./product-data"

interface ProductContextType {
  products: Product[]
  addProduct: (product: Omit<Product, "id" | "reviews">) => void
  updateProduct: (id: string, product: Omit<Product, "id" | "reviews">) => void
  deleteProduct: (id: string) => void
  getProductById: (id: string) => Product | undefined
}

const ProductContext = createContext<ProductContextType | undefined>(undefined)

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Load products from localStorage on mount
  useEffect(() => {
    const storedProducts = localStorage.getItem("products")
    if (storedProducts) {
      setProducts(JSON.parse(storedProducts))
    } else {
      setProducts(defaultProducts)
      localStorage.setItem("products", JSON.stringify(defaultProducts))
    }
    setIsLoaded(true)
  }, [])

  // Save products to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("products", JSON.stringify(products))
    }
  }, [products, isLoaded])

  const addProduct = (newProduct: Omit<Product, "id" | "reviews">) => {
    const id = Date.now().toString()
    const product: Product = {
      ...newProduct,
      id,
      reviews: [],
    }
    setProducts((prev) => [...prev, product])
  }

  const updateProduct = (id: string, updatedData: Omit<Product, "id" | "reviews">) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updatedData,
            }
          : p,
      ),
    )
  }

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }

  const getProductById = (id: string) => {
    return products.find((p) => p.id === id)
  }

  return (
    <ProductContext.Provider value={{ products, addProduct, updateProduct, deleteProduct, getProductById }}>
      {children}
    </ProductContext.Provider>
  )
}

export function useProducts() {
  const context = useContext(ProductContext)
  if (!context) {
    throw new Error("useProducts must be used within ProductProvider")
  }
  return context
}
