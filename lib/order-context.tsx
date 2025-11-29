"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { useAuth } from "@/lib/auth-context" 

// --- INTERFACES ---

export interface OrderItem {
  productId: string
  name: string
  quantity: number
  price: number
}

export interface Order {
  id: string
  userId: string
  items: OrderItem[]
  subtotal: number
  shipping: number
  tax: number
  total: number
  status: "pending" | "confirmed" | "shipped" | "delivered"
  shippingAddress: {
    fullName: string
    email: string
    address: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  shippingMethod: "standard" | "express" | "overnight"
  promoCode?: string
  discount?: number
  createdAt: string
}

interface PlaceOrderInput {
  userId: string
  shippingAddress: {
    fullName: string
    email: string
    address: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  shippingMethod: string
  promoCode?: string
}

interface OrderContextType {
  orders: Order[]
  isLoading: boolean 
  placeOrder: (input: PlaceOrderInput) => Promise<Order>
  refreshOrders: () => Promise<void>
  getOrdersByUserId: (userId: string) => Order[]
  getOrderById: (orderId: string) => Order | undefined
  updateOrderStatus: (orderId: string, status: Order["status"]) => void
}

const OrderContext = createContext<OrderContextType | undefined>(undefined)

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const baseUrl = process.env.NEXT_PUBLIC_API_URL

  // --- FUNGSI FETCH DATA (GET) DARI API GATEWAY ---
  const refreshOrders = useCallback(async () => {
    // Jangan fetch kalau belum login atau URL tidak ada
    if (!baseUrl || !user) return

    setIsLoading(true)
    try {
      console.log("Fetching orders from:", `${baseUrl}/order?userId=${user.id}`)
      
      // PENTING: Menggunakan path '/order' sesuai screenshot API Gateway Anda
      const response = await fetch(`${baseUrl}/order?userId=${user.id}`, {
        method: "GET", 
        headers: { "Content-Type": "application/json" },
      })

      if (response.ok) {
        const data = await response.json()
        // Lambda mungkin mengembalikan null jika kosong, jadi kita pastikan jadi array []
        const fetchedOrders = Array.isArray(data) ? data : []
        
        console.log("Orders loaded:", fetchedOrders.length)
        setOrders(fetchedOrders)
        
        // Simpan ke localStorage cuma buat backup kalau user offline/refresh cepat
        localStorage.setItem("orders", JSON.stringify(fetchedOrders))
      } else {
        console.error("Failed to fetch orders, status:", response.status)
      }
    } catch (error) {
      console.error("Error connecting to API:", error)
    } finally {
      setIsLoading(false)
    }
  }, [baseUrl, user])

  // 1. Auto fetch saat user login
  useEffect(() => {
    if (user) {
      refreshOrders()
    } else {
      setOrders([]) // Clear data kalau logout
    }
  }, [user, refreshOrders])

  // 2. Fallback: Load localStorage CUMA kalau state masih kosong (biar gak nge-blink putih)
  useEffect(() => {
    const storedOrders = localStorage.getItem("orders")
    if (storedOrders && orders.length === 0) {
      try {
        setOrders(JSON.parse(storedOrders))
      } catch (e) {
        console.error("Error parsing localstorage", e)
      }
    }
  }, []) 

  // --- FUNGSI PLACE ORDER (POST) ---
  const placeOrder = async (input: PlaceOrderInput): Promise<Order> => {
    if (!baseUrl) throw new Error("API URL missing")

    try {
      // POST ke /order
      const response = await fetch(`${baseUrl}/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Failed to place order")
      }

      const data = await response.json()
      const newOrder = data.order

      // Setelah order sukses, kita update state lokal
      setOrders((prev) => {
        const updated = [...prev, newOrder]
        localStorage.setItem("orders", JSON.stringify(updated))
        return updated
      })
      
      // Optional: Fetch ulang dari server untuk memastikan data sinkron
      // refreshOrders() 

      return newOrder
    } catch (error) {
      console.error("Error placing order:", error)
      throw error
    }
  }

  const getOrdersByUserId = (userId: string) => orders.filter((o) => o.userId === userId)
  const getOrderById = (orderId: string) => orders.find((o) => o.id === orderId)
  
  const updateOrderStatus = (id: string, status: Order["status"]) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
  }

  return (
    <OrderContext.Provider value={{ 
        orders, 
        isLoading, 
        placeOrder, 
        refreshOrders, 
        getOrdersByUserId, 
        getOrderById, 
        updateOrderStatus 
    }}>
      {children}
    </OrderContext.Provider>
  )
}

export function useOrders() {
  const context = useContext(OrderContext)
  if (!context) throw new Error("useOrders must be used within OrderProvider")
  return context
}