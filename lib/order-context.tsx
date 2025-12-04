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
  pk?: string
  id: string
  userId: string
  items: OrderItem[]
  subtotal: number
  shipping: number
  tax: number
  total: number
  // Status sudah update support 'cancelled'
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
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

  // --- FUNGSI FETCH DATA (GET) ---
  const refreshOrders = useCallback(async () => {
    if (!baseUrl || !user) return

    setIsLoading(true)
    try {
      // Logic: Admin ambil semua, User ambil punya sendiri
      const url = user.role === "admin"
        ? `${baseUrl.replace(/\/$/, "")}/order`
        : `${baseUrl.replace(/\/$/, "")}/order?userId=${encodeURIComponent(user.id)}`

      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })

      if (response.ok) {
        const text = await response.text()
        let data: any = null
        try {
          data = text ? JSON.parse(text) : null
        } catch (e) {
          console.warn("Response not JSON:", text)
        }

        let fetchedOrders: Order[] = []
        if (Array.isArray(data)) {
          fetchedOrders = data
        } else if (data && Array.isArray(data.orders)) {
          fetchedOrders = data.orders
        } else if (data && Array.isArray(data.Items)) {
          fetchedOrders = data.Items
        } else if (data && data.order) {
           fetchedOrders = [data.order]
        }

        setOrders(fetchedOrders)

        try {
          localStorage.setItem("orders", JSON.stringify(fetchedOrders))
        } catch (e) {}
      } else {
        console.error("Failed to fetch orders, status:", response.status)
      }
    } catch (error) {
      console.error("Error connecting to API:", error)
    } finally {
      setIsLoading(false)
    }
  }, [baseUrl, user])

  // Auto fetch saat login
  useEffect(() => {
    if (user) {
      refreshOrders()
    } else {
      setOrders([])
    }
  }, [user, refreshOrders])

  // Load LocalStorage backup
  useEffect(() => {
    const storedOrders = typeof window !== "undefined" ? localStorage.getItem("orders") : null
    if (storedOrders) {
      try {
        setOrders(JSON.parse(storedOrders))
      } catch (e) {
        console.error("Error parsing stored orders", e)
      }
    }
  }, [])

  // --- PLACE ORDER ---
  const placeOrder = async (input: PlaceOrderInput): Promise<Order> => {
    if (!baseUrl) throw new Error("API URL missing")

    try {
      const response = await fetch(`${baseUrl.replace(/\/$/, "")}/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Failed to place order")
      }

      const data = await response.json()
      const newOrder: Order = data.order || data

      setOrders((prev) => {
        const updated = [...prev, newOrder]
        localStorage.setItem("orders", JSON.stringify(updated))
        return updated
      })

      return newOrder
    } catch (error) {
      console.error("Error placing order:", error)
      throw error
    }
  }

  const getOrdersByUserId = (userId: string) => orders.filter((o) => o.userId === userId)
  
  const getOrderById = (orderId: string) => orders.find((o) => o.id === orderId || o.pk === orderId)

  const updateOrderStatus = (id: string, status: Order["status"]) => {
    setOrders((prev) => prev.map((o) => (o.id === id || o.pk === id ? { ...o, status } : o)))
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