"use client"

import { use, useEffect, useState } from "react" // 👈 Penting: import 'use'
import { useOrders } from "@/lib/order-context"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { ArrowLeft, Package, MapPin, CreditCard, Calendar, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

// Definisikan tipe props untuk params sebagai Promise
interface PageProps {
  params: Promise<{ id: string }>
}

export default function AdminOrderDetailPage({ params }: PageProps) {
  // 1. UNWRAP PARAMS MENGGUNAKAN React.use()
  // Ini solusi utama untuk error yang kamu alami
  const { id } = use(params)

  const { getOrderById, refreshOrders, isLoading: contextLoading } = useOrders()
  const { user } = useAuth()
  const router = useRouter()
  
  // Kita cari order berdasarkan ID yang sudah di-unwrap
  const order = getOrderById(id)

  // State lokal untuk handle loading refresh jika data belum ada
  const [isInitializing, setIsInitializing] = useState(true)

  // 2. Logic: Kalau di-refresh (F5), data context mungkin kosong.
  // Kita panggil refreshOrders() biar data masuk.
  useEffect(() => {
    const initData = async () => {
      if (!order) {
        await refreshOrders()
      }
      setIsInitializing(false)
    }
    
    if (user?.role === "admin") {
      initData()
    }
  }, [id, user, refreshOrders, order])

  // Proteksi Admin
  if (user && user.role !== "admin") {
    router.push("/")
    return null
  }

  // Tampilan Loading
  if (contextLoading || isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Tampilan Not Found
  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <h1 className="text-2xl font-bold">Order Not Found</h1>
        <p className="text-neutral-500">Could not find order #{id}</p>
        <Link href="/admin/orders">
          <Button>Back to List</Button>
        </Link>
      </div>
    )
  }

  // --- TAMPILAN DETAIL ORDER ---
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header & Back Button */}
      <div className="mb-8">
        <Link 
          href="/admin/orders" 
          className="inline-flex items-center text-sm text-neutral-500 hover:text-primary mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Orders
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              Order #{order.id.slice(0, 8)}
              <span className={`px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-wide
                  ${order.status === 'delivered' ? 'bg-green-100 text-green-800' : 
                  order.status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                  order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' : 
                  order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'}`}>
                  {order.status}
              </span>
            </h1>
            <p className="text-neutral-500 mt-1">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Kolom Kiri: Item List */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-semibold flex items-center gap-2">
              <Package className="w-4 h-4" /> Order Items
            </div>
            <div className="divide-y divide-neutral-100">
              {order.items.map((item, index) => (
                <div key={index} className="p-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-neutral-900">{item.name}</p>
                    <p className="text-sm text-neutral-500">Qty: {item.quantity} x ${item.price}</p>
                  </div>
                  <p className="font-semibold">${(item.quantity * item.price).toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="p-4 bg-neutral-50 border-t border-neutral-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Shipping</span>
                <span>${order.shipping.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Tax</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-neutral-200">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Customer Info */}
        <div className="space-y-6">
          
          {/* Customer Details */}
          <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2 text-neutral-700">
              <User className="w-4 h-4" /> Customer
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-neutral-500 text-xs uppercase font-bold">Name</p>
                <p>{order.shippingAddress.fullName}</p>
              </div>
              <div>
                <p className="text-neutral-500 text-xs uppercase font-bold">Email</p>
                <p>{order.shippingAddress.email}</p>
              </div>
              <div>
                <p className="text-neutral-500 text-xs uppercase font-bold">User ID</p>
                <p className="font-mono text-xs bg-neutral-100 p-1 rounded inline-block">{order.userId}</p>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2 text-neutral-700">
              <MapPin className="w-4 h-4" /> Shipping Address
            </h3>
            <div className="text-sm text-neutral-600 leading-relaxed">
              <p>{order.shippingAddress.address}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>

          {/* Shipping Method */}
          <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-6">
             <h3 className="font-semibold mb-4 flex items-center gap-2 text-neutral-700">
              <Calendar className="w-4 h-4" /> Method
            </h3>
            <p className="text-sm capitalize">{order.shippingMethod} Shipping</p>
          </div>

        </div>
      </div>
    </div>
  )
}