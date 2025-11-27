"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

// --- INTERFACES ---

export interface OrderItem {
  productId: string
  name: string
  quantity: number
  price: number
}

// Struktur Order lengkap (balikan dari Lambda)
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

// Input khusus untuk create order (Frontend tidak perlu kirim items/harga, Lambda yang hitung)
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
  // Fungsi baru: Async dan me-return Promise Order
  placeOrder: (input: PlaceOrderInput) => Promise<Order>
  getOrdersByUserId: (userId: string) => Order[]
  getOrderById: (orderId: string) => Order | undefined
  updateOrderStatus: (orderId: string, status: Order["status"]) => void
}

const OrderContext = createContext<OrderContextType | undefined>(undefined)

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([])

  // Load dari localStorage saat pertama kali buka (agar history tidak hilang saat refresh)
  useEffect(() => {
    const storedOrders = localStorage.getItem("orders")
    if (storedOrders) {
      setOrders(JSON.parse(storedOrders))
    }
  }, [])

  // Simpan ke localStorage setiap kali orders berubah
  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders))
  }, [orders])

  // --- LOGIC UTAMA: HIT API LAMBDA ---
  const placeOrder = async (input: PlaceOrderInput): Promise<Order> => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL

    if (!baseUrl) {
      console.error("NEXT_PUBLIC_API_URL is missing in .env.local")
      throw new Error("Configuration Error: API URL not found")
    }

    try {
      // Kita tambahkan "/order" di sini sesuai request kamu
      const response = await fetch(`${baseUrl}/order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      })

      if (!response.ok) {
        // Coba baca pesan error dari Lambda
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Failed to place order")
      }

      const data = await response.json()
      const newOrder = data.order

      // Update state lokal agar UI langsung menampilkan order baru
      setOrders((prevOrders) => [...prevOrders, newOrder])

      return newOrder
    } catch (error) {
      console.error("Error placing order:", error)
      throw error // Lempar error ke component agar bisa handle loading/alert
    }
  }

  // --- Helpers Lainnya (Tetap Sama) ---

  const getOrdersByUserId = (userId: string) => {
    return orders.filter((order) => order.userId === userId)
  }

  const getOrderById = (orderId: string) => {
    return orders.find((order) => order.id === orderId)
  }

  const updateOrderStatus = (orderId: string, status: Order["status"]) => {
    setOrders((prevOrders) => prevOrders.map((order) => (order.id === orderId ? { ...order, status } : order)))
  }

  return (
    <OrderContext.Provider value={{ orders, placeOrder, getOrdersByUserId, getOrderById, updateOrderStatus }}>
      {children}
    </OrderContext.Provider>
  )
}

export function useOrders() {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error("useOrders must be used within OrderProvider")
  }
  return context
}