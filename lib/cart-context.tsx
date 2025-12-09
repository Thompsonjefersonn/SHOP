"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { useAuth } from "@/lib/auth-context"
import { fetchAuthSession } from "aws-amplify/auth"
import { useRouter } from "next/navigation"

export interface CartItem {
  productId: string
  quantity: number
  price: number
  name: string
  image?: string | null
}

interface AddToCartResult {
  ok: boolean
  message?: string
}

interface CartContextType {
  items: CartItem[]
  loading: boolean
  adding: Record<string, boolean>
  addToCart: (productId: string, quantity: number, price?: number, name?: string, image?: string) => Promise<AddToCartResult>
  removeFromCart: (productId: string) => Promise<void>
  updateQuantity: (productId: string, newQuantity: number) => Promise<void>
  clearCart: () => Promise<void>
  getTotalPrice: () => number
  getTotalItems: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const LOCAL_KEY = "shophub_cart_v1"
const PENDING_KEY = "shophub_pending_add_v1"

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState<Record<string, boolean>>({})
  const { user } = useAuth()
  const router = useRouter()

  // Pastikan URL API sudah benar
  const BASE_URL = process.env.NEXT_PUBLIC_API_URL
  const API_URL = BASE_URL ? `${BASE_URL}/cart` : ""

  // --- HELPER: GET TOKEN ---
  const getToken = async () => {
    try {
      const session = await fetchAuthSession()
      // Gunakan idToken untuk identitas user (Cognito Sub)
      const idToken = session?.tokens?.idToken?.toString()
      return idToken ?? null
    } catch (error) {
      console.warn("⚠️ Gagal mengambil sesi auth", error)
      return null
    }
  }

  // --- LOCAL STORAGE HELPERS ---
  const saveLocal = (nextItems: CartItem[]) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(nextItems))
    }
  }

  const restoreLocal = (): CartItem[] => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(LOCAL_KEY)
      return raw ? JSON.parse(raw) : []
    }
    return []
  }

  // --- 1. FETCH CART ---
  const fetchCart = useCallback(async () => {
    // Jika user belum terinisialisasi (masih loading), jangan lakukan apa-apa
    if (user === undefined) return

    // Jika user null (Logout/Guest), pakai data lokal saja
    if (!user) {
      setItems(restoreLocal())
      return
    }

    setLoading(true)
    try {
      const token = await getToken()
      if (!token) {
        setLoading(false)
        return
      }

      // 🔥 FIX 1: Tambahkan 'Bearer ' di Authorization
      const res = await fetch(API_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`, 
        },
      })

      if (res.ok) {
        const data = await res.json()
        // Handle struktur response AWS Lambda Proxy
        let cartData: CartItem[] = []
        
        // Cek variasi bentuk response body
        if (Array.isArray(data)) cartData = data
        else if (data?.items && Array.isArray(data.items)) cartData = data.items
        else if (typeof data === 'string') {
             // Kadang body ter-stringify dua kali di Lambda
             const parsed = JSON.parse(data);
             cartData = parsed.items || [];
        }

        setItems(cartData)
        saveLocal(cartData)
      } else {
        console.warn("Fetch cart failed:", res.status)
      }
    } catch (error) {
      console.error("🔥 Failed to fetch cart:", error)
    } finally {
      setLoading(false)
    }
  }, [user, API_URL])

  // Initial Load
  useEffect(() => {
    setItems(restoreLocal())
  }, [])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  // --- PROCESS PENDING (Setelah Login) ---
  useEffect(() => {
    const processPending = async () => {
      if (!user) return
      
      const rawPending = localStorage.getItem(PENDING_KEY)
      if (!rawPending) return

      const pendingList = JSON.parse(rawPending)
      if (!Array.isArray(pendingList) || pendingList.length === 0) return

      console.log("Processing pending items...", pendingList)
      const token = await getToken()

      if (token) {
        try {
          // Format payload agar sesuai dengan Backend
          const itemsToSend = pendingList.map(p => ({
            productId: p.productId,
            quantity: p.quantity,
            price: p.price,
            name: p.name,
            image: p.image
          }))

          await fetch(API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`, // 🔥 FIX
            },
            body: JSON.stringify({ items: itemsToSend }),
          })
          
          // Bersihkan pending & refresh cart
          localStorage.removeItem(PENDING_KEY)
          await fetchCart()
        } catch (e) {
          console.error("Failed to sync pending items", e)
        }
      }
    }

    processPending()
  }, [user, API_URL, fetchCart])

  // --- 2. ADD TO CART ---
  const addToCart = async (productId: string, quantity: number, price = 0, name = "Product", image?: string): Promise<AddToCartResult> => {
    console.log(`➕ Adding: ${name}`)
    
    const token = await getToken()

    // 🛑 Logic: Jika tidak login, simpan ke pending & Redirect
    if (!token) {
      console.log("User not logged in, redirecting...")
      const pendingItem = { productId, quantity, price, name, image, ts: Date.now() }
      
      const currentPending = localStorage.getItem(PENDING_KEY)
      const list = currentPending ? JSON.parse(currentPending) : []
      list.push(pendingItem)
      localStorage.setItem(PENDING_KEY, JSON.stringify(list))

      // Update UI Optimistic (biar user merasa sudah nambah)
      setItems(prev => {
        const existing = prev.find(p => p.productId === productId)
        const next = existing
          ? prev.map(p => p.productId === productId ? { ...p, quantity: p.quantity + quantity } : p)
          : [...prev, { productId, quantity, price, name, image }]
        saveLocal(next)
        return next
      })

      const nextUrl = typeof window !== "undefined" ? window.location.pathname : "/"
      router.push(`/login?next=${encodeURIComponent(nextUrl)}`)
      
      return { ok: false, message: "Redirecting to login" }
    }

    // ✅ Logic: User Logged In
    
    // 1. Optimistic UI Update
    setAdding(prev => ({ ...prev, [productId]: true }))
    setItems(prev => {
      const existing = prev.find(p => p.productId === productId)
      const next = existing
        ? prev.map(p => p.productId === productId ? { ...p, quantity: p.quantity + quantity } : p)
        : [...prev, { productId, quantity, price, name, image }]
      saveLocal(next)
      return next
    })

    try {
      // 2. Kirim ke Backend
      const payload = {
        items: [{
          productId,
          quantity,
          price,
          name,
          image
        }]
      }

      console.log("📤 Sending to Backend:", JSON.stringify(payload))

      // 🔥 FIX: Pastikan Authorization pakai Bearer
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`, 
        },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`)
      }

      // Optional: Update dengan data fresh dari server (jika perlu)
      // const data = await res.json() 
      
      return { ok: true }

    } catch (error: any) {
      console.error("❌ Error saving cart:", error)
      // Rollback UI jika gagal (opsional, tapi disarankan)
      await fetchCart() 
      return { ok: false, message: error.message }
    } finally {
      setAdding(prev => ({ ...prev, [productId]: false }))
    }
  }

  // --- 3. REMOVE & UPDATE ---
  // (Logic sama, hanya pastikan header Authorization pakai Bearer)

  const removeFromCart = async (productId: string) => {
    setItems(prev => {
      const next = prev.filter(item => item.productId !== productId)
      saveLocal(next)
      return next
    })

    const token = await getToken()
    if (token) {
      fetch(`${API_URL}?productId=${encodeURIComponent(productId)}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }, // 🔥 FIX
      }).catch(console.error)
    }
  }

// --- 4. UPDATE QUANTITY (REVISI: Pake Method PUT) ---
  const updateQuantity = async (productId: string, newQuantity: number) => {
    // 1. Validasi: Kalau 0 atau kurang, anggap sebagai Remove
    if (newQuantity <= 0) return removeFromCart(productId)

    // 2. Optimistic UI Update (Update tampilan duluan)
    setItems(prev => {
      const next = prev.map(p => p.productId === productId ? { ...p, quantity: newQuantity } : p)
      saveLocal(next)
      return next
    })

    const token = await getToken()
    
    // 3. Logic: Logged In User -> Tembak API PUT
    if (token) {
      try {
        const res = await fetch(API_URL, {
          method: "PUT", // 🔥 Pakai PUT, bukan POST
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          // Payload simpel sesuai Lambda PUT kita
          body: JSON.stringify({ productId, quantity: newQuantity }),
        })

        if (!res.ok) throw new Error("Gagal update quantity di server")
        
      } catch (error) {
        console.error("Failed to update quantity:", error)
        // Opsional: Revert balik kalau gagal (fetchCart ulang)
        fetchCart()
      }
    } else {
      // 4. Logic: Guest User (Update Pending List di Local Storage)
      const currentPending = localStorage.getItem(PENDING_KEY)
      if (currentPending) {
         let list = JSON.parse(currentPending)
         // Cari item di pending list dan update angkanya
         list = list.map((p: any) => p.productId === productId ? { ...p, quantity: newQuantity } : p)
         localStorage.setItem(PENDING_KEY, JSON.stringify(list))
      }
    }
  }

  const clearCart = async () => {
    setItems([])
    saveLocal([])
    const token = await getToken()
    if (token) {
      fetch(API_URL, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }, // 🔥 FIX
      }).catch(console.error)
    }
  }

  const getTotalPrice = () => items.reduce((t, i) => t + (i.price * i.quantity), 0)
  const getTotalItems = () => items.reduce((t, i) => t + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, loading, adding, addToCart, removeFromCart, updateQuantity, clearCart, getTotalPrice, getTotalItems }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart must be used within CartProvider")
  return context
}