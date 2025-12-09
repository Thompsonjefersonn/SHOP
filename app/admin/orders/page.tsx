"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useOrders, type Order } from "@/lib/order-context" 
import { useRouter } from "next/navigation"
import { Loader2, Truck, CheckCircle, Package, ArrowLeft, RefreshCw, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { fetchAuthSession } from "aws-amplify/auth" // ✅ TAMBAHAN: Import ini

export default function AdminOrdersPage() {
  const { user } = useAuth()
  const router = useRouter()
  
  const { orders, isLoading, refreshOrders, updateOrderStatus } = useOrders()
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const baseUrl = process.env.NEXT_PUBLIC_API_URL

  // 1. Proteksi
  useEffect(() => {
    if (!user) return 
    if (user.role !== "admin") {
      router.push("/")
    }
  }, [user, router])

  // 2. Refresh optional
  useEffect(() => {
    if (user?.role === "admin") {
      refreshOrders()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) 

  // --- LOGIC UPDATE STATUS (DIPERBAIKI) ---
  const handleUpdateStatus = async (orderId: string, newStatus: Order["status"]) => {
    // 1. Cari dulu data order lengkapnya dari list yang ada
    // Kita butuh userId dan createdAt yang tersembunyi di object ini
    const targetOrder = orders.find(o => o.id === orderId || o.pk === orderId)

    if (!targetOrder) {
        alert("Error: Data order tidak ditemukan di browser")
        return
    }

    const confirmMessage = newStatus === 'cancelled' 
      ? "⚠️ DANGER: Are you sure you want to CANCEL this order?"
      : `Mark order as ${newStatus}?`

    if (!confirm(confirmMessage)) return
    if (!baseUrl) return

    setUpdatingId(orderId)
    
    try {
      // 2. Ambil Token Auth
      const session = await fetchAuthSession()
      const token = session.tokens?.idToken?.toString()

      // 3. Kirim Request
      const res = await fetch(`${baseUrl.replace(/\/$/, "")}/order`, {
        method: "PUT",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` // Sertakan token biar aman
        },
        // 🔥 INI PERBAIKAN UTAMANYA:
        // Lambda butuh 3 data ini, bukan cuma orderId
        body: JSON.stringify({
          userId: targetOrder.userId,       // <-- AMBIL DARI targetOrder
          createdAt: targetOrder.createdAt, // <-- AMBIL DARI targetOrder
          status: newStatus                 // <-- Status Baru
        })
      })

      if (res.ok) {
        // Update Context langsung (realtime feel)
        updateOrderStatus(orderId, newStatus)
      } else {
        const err = await res.json().catch(() => ({}))
        alert(`Failed: ${err.message || "Unknown error"}`)
      }
    } catch (error) {
      console.error(error)
      alert("Connection error")
    } finally {
      setUpdatingId(null)
    }
  }

  // --- UI (Tidak ada perubahan di bawah sini) ---
  if (isLoading && orders.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
        <p className="text-neutral-500">Loading Orders...</p>
      </div>
    )
  }

  if (!user || user.role !== "admin") return null

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
            <Link href="/admin" className="text-sm text-neutral-500 hover:text-primary mb-2 inline-flex items-center">
                <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold">Manage Orders</h1>
            <p className="text-neutral-600">View and update customer orders</p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => refreshOrders()}
          disabled={isLoading}
        >
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <RefreshCw className="w-4 h-4 mr-2" />}
            Refresh
        </Button>
      </div>
      
      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr>
                <th className="p-4 font-semibold text-neutral-600">Order ID</th>
                <th className="p-4 font-semibold text-neutral-600">Customer</th>
                <th className="p-4 font-semibold text-neutral-600">Date</th>
                <th className="p-4 font-semibold text-neutral-600">Total</th>
                <th className="p-4 font-semibold text-neutral-600">Status</th>
                <th className="p-4 font-semibold text-neutral-600 min-w-[220px]">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
                {orders.length === 0 ? (
                    <tr>
                        <td colSpan={6} className="p-16 text-center">
                            <Package className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-neutral-900">No orders found</h3>
                        </td>
                    </tr>
                ) : (
                    orders
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((order) => (
                <tr key={order.id || order.pk} className="hover:bg-neutral-50 transition-colors">
                    <td className="p-4 font-mono font-medium">
                        {/* Ganti Link ini kalau belum ada page detail */}
                        <span className="text-neutral-700">
                            #{order.id ? order.id.slice(0, 8) : "N/A"}
                        </span>
                    </td>
                    <td className="p-4">
                        <div className="font-medium">{order.shippingAddress?.fullName || "Guest"}</div>
                        <div className="text-xs text-neutral-500">{order.shippingAddress?.city}</div>
                    </td>
                    <td className="p-4 text-neutral-600">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "-"}
                    </td>
                    <td className="p-4 font-semibold">
                        $ {Number(order.total).toLocaleString("id-ID")}
                    </td>
                    <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                            ${order.status === 'delivered' ? 'bg-green-100 text-green-800 border border-green-200' : 
                            order.status === 'shipped' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                            order.status === 'confirmed' ? 'bg-blue-100 text-blue-800 border border-blue-200' : 
                            order.status === 'cancelled' ? 'bg-red-100 text-red-800 border border-red-200' :
                            'bg-yellow-100 text-yellow-800 border border-yellow-200'}`}>
                            {order.status}
                        </span>
                    </td>
                    <td className="p-4">
                    <div className="flex gap-2 items-center">
                        
                        {/* -- Pending Action: Confirm OR Cancel -- */}
                        {order.status === 'pending' && (
                            <>
                                <Button 
                                    size="sm" 
                                    className="h-8 bg-blue-600 hover:bg-blue-700 text-white"
                                    onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                                    disabled={updatingId === order.id}
                                >
                                    {updatingId === order.id ? <Loader2 className="w-3 h-3 animate-spin"/> : "Confirm"}
                                </Button>
                                <Button 
                                    size="sm" variant="outline"
                                    className="h-8 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                                    onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                                    disabled={updatingId === order.id}
                                >
                                    <XCircle className="w-4 h-4"/>
                                </Button>
                            </>
                        )}

                        {/* -- Confirmed Action: Ship -- */}
                        {order.status === 'confirmed' && (
                            <Button 
                                size="sm" 
                                className="h-8 bg-purple-600 hover:bg-purple-700 text-white"
                                onClick={() => handleUpdateStatus(order.id, 'shipped')}
                                disabled={updatingId === order.id}
                            >
                                {updatingId === order.id ? <Loader2 className="w-3 h-3 animate-spin"/> : <><Truck className="w-3 h-3 mr-1"/> Ship</>}
                            </Button>
                        )}

                        {/* -- Shipped Action: Deliver -- */}
                        {order.status === 'shipped' && (
                            <Button 
                                size="sm" 
                                className="h-8 bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => handleUpdateStatus(order.id, 'delivered')}
                                disabled={updatingId === order.id}
                            >
                                {updatingId === order.id ? <Loader2 className="w-3 h-3 animate-spin"/> : <><CheckCircle className="w-3 h-3 mr-1"/> Complete</>}
                            </Button>
                        )}
                        
                        {/* -- Delivered State -- */}
                        {order.status === 'delivered' && (
                             <span className="text-xs text-neutral-400 flex items-center font-medium">
                                <CheckCircle className="w-3 h-3 mr-1"/> Done
                             </span>
                        )}

                        {/* -- Cancelled State -- */}
                        {order.status === 'cancelled' && (
                             <span className="text-xs text-red-400 flex items-center font-medium">
                                <XCircle className="w-3 h-3 mr-1"/> Cancelled
                             </span>
                        )}

                    </div>
                    </td>
                </tr>
                )))}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  )
}