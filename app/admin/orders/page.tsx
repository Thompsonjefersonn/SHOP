"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Loader2, Truck, CheckCircle, Package, ArrowLeft, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

// Interface agar TypeScript tidak protes
interface Order {
  id: string
  userId: string
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
  total: number
  createdAt: string
  shippingAddress: {
    fullName: string
    email: string
    address: string
    city: string
  }
  items: any[]
}

export default function AdminOrdersPage() {
  const { user } = useAuth()
  const router = useRouter()
  
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const baseUrl = process.env.NEXT_PUBLIC_API_URL

  // --- 1. FETCH ALL ORDERS ---
  const fetchAllOrders = async () => {
    // Jangan set loading true kalau ini refresh di background (opsional)
    // setIsLoading(true) 
    
    if (!baseUrl) return

    try {
      // Panggil GET /order (Tanpa ID = Admin Mode di Lambda kita)
      const res = await fetch(`${baseUrl}/order`, { 
          method: "GET",
          headers: { "Content-Type": "application/json" }
      })
      
      if (res.ok) {
        const data = await res.json()
        setOrders(Array.isArray(data) ? data : [])
      } else {
        console.error("Failed to fetch orders")
      }
    } catch (error) {
      console.error("Error fetching orders", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Initial Load
  useEffect(() => {
    if (user && user.role === "admin") {
      fetchAllOrders()
    } else if (user && user.role !== "admin") {
      // Redirect kalau bukan admin
      router.push("/")
    } else {
        // Handle loading auth state...
    }
  }, [user, baseUrl, router])


  // --- 2. UPDATE STATUS FUNCTION ---
  // Fungsi ini membutuhkan Lambda 'update-order' dan method PUT di API Gateway
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    if (!confirm(`Are you sure you want to change status to ${newStatus}?`)) return

    setUpdatingId(orderId)
    try {
      const res = await fetch(`${baseUrl}/order`, {
        method: "PUT", // Method PUT untuk update
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderId,
          status: newStatus
        })
      })

      if (res.ok) {
        // Update state lokal secara optimistik (tanpa fetch ulang biar cepat)
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o))
      } else {
        const err = await res.json()
        alert(`Failed: ${err.message || "Unknown error"}`)
      }
    } catch (error) {
      console.error(error)
      alert("Connection error")
    } finally {
      setUpdatingId(null)
    }
  }

  // --- 3. LOADING STATE ---
  if (isLoading) {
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
      <div className="flex items-center justify-between mb-8">
        <div>
            <Link href="/admin" className="text-sm text-neutral-500 hover:text-primary mb-2 inline-flex items-center">
                <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold">Manage Orders</h1>
            <p className="text-neutral-600">View and update customer orders</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { setIsLoading(true); fetchAllOrders(); }}>
            <RefreshCw className="w-4 h-4 mr-2" /> Refresh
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
                <th className="p-4 font-semibold text-neutral-600 min-w-[200px]">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
                {orders
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((order) => (
                <tr key={order.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="p-4 font-mono font-medium">
                        <Link href={`/orders/${order.id}`} className="text-primary hover:underline">
                            #{order.id.slice(0, 8)}
                        </Link>
                    </td>
                    <td className="p-4">
                        <div className="font-medium">{order.shippingAddress?.fullName}</div>
                        <div className="text-xs text-neutral-500">{order.shippingAddress?.city}</div>
                    </td>
                    <td className="p-4 text-neutral-600">
                        {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 font-semibold">
                        ${order.total.toFixed(2)}
                    </td>
                    <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                            ${order.status === 'delivered' ? 'bg-green-100 text-green-800 border border-green-200' : 
                            order.status === 'shipped' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                            order.status === 'confirmed' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 
                            'bg-gray-100 text-gray-800 border border-gray-200'}`}>
                            {order.status}
                        </span>
                    </td>
                    <td className="p-4">
                    <div className="flex gap-2 items-center">
                        {/* Tombol akan berubah tergantung status order */}
                        
                        {order.status === 'pending' && (
                            <Button 
                                size="sm" 
                                className="h-8 bg-yellow-600 hover:bg-yellow-700 text-white"
                                onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                                disabled={updatingId === order.id}
                            >
                                {updatingId === order.id ? <Loader2 className="w-3 h-3 animate-spin"/> : "Confirm"}
                            </Button>
                        )}

                        {order.status === 'confirmed' && (
                            <Button 
                                size="sm" 
                                className="h-8 bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={() => handleUpdateStatus(order.id, 'shipped')}
                                disabled={updatingId === order.id}
                            >
                                {updatingId === order.id ? <Loader2 className="w-3 h-3 animate-spin"/> : <><Truck className="w-3 h-3 mr-1"/> Ship</>}
                            </Button>
                        )}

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
                        
                        {order.status === 'delivered' && (
                             <span className="text-xs text-neutral-400 flex items-center">
                                <CheckCircle className="w-3 h-3 mr-1"/> Completed
                             </span>
                        )}
                    </div>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        
        {orders.length === 0 && (
            <div className="p-16 text-center">
                <Package className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-900">No orders found</h3>
                <p className="text-neutral-500 mt-1">Orders from customers will appear here.</p>
            </div>
        )}
      </div>
    </div>
  )
} 