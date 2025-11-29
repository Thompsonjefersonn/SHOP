"use client"

import { useAuth } from "@/lib/auth-context"
// Kita import tipe datanya saja, tidak pakai hook useOrders untuk data
import { type Order } from "@/lib/order-context" 
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { BarChart3, Package, ShoppingCart, Loader2 } from "lucide-react"
import Link from "next/link"

export default function AdminDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  
  // State lokal untuk menyimpan data dari DB
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const baseUrl = process.env.NEXT_PUBLIC_API_URL

  // 1. Fetch Data dari API Gateway (Tanpa Filter User ID = Get All)
  useEffect(() => {
    const fetchAdminData = async () => {
      if (!user || user.role !== "admin") return

      try {
        // Panggil endpoint /order tanpa parameter query
        // Sesuai logic Lambda "Skenario 3" yang kita buat tadi
        const response = await fetch(`${baseUrl}/order`, {
          method: "GET",
          headers: { "Content-Type": "application/json" }
        })

        if (response.ok) {
          const data = await response.json()
          // Pastikan data array
          setOrders(Array.isArray(data) ? data : [])
        } else {
          console.error("Failed to fetch admin data")
        }
      } catch (error) {
        console.error("Error connecting to server:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (user && user.role === "admin") {
      fetchAdminData()
    }
  }, [user, baseUrl])

  // 2. Proteksi Halaman
  useEffect(() => {
    // Beri waktu loading sebentar sebelum redirect
    if (!user && !isLoading) {
      // router.push("/login") // Uncomment jika butuh redirect strict
    }
    if (user && user.role !== "admin") {
      router.push("/")
    }
  }, [user, router, isLoading])

  // 3. Tampilan Loading
  if (isLoading || !user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
        <p className="text-neutral-500">Loading Dashboard Data...</p>
      </div>
    )
  }

  // 4. Kalkulasi Statistik (Real-time dari Data DB)
  const totalOrders = orders.length
  // Hitung total revenue
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0)
  // Hitung status
  const confirmedOrders = orders.filter((o) => o.status === "confirmed").length
  const pendingOrders = orders.filter((o) => o.status === "pending").length

  const stats = [
    { label: "Total Orders", value: totalOrders, icon: ShoppingCart },
    { label: "Pending Orders", value: pendingOrders, icon: Package },
    { label: "Confirmed Orders", value: confirmedOrders, icon: ShoppingCart },
    { label: "Total Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: BarChart3 },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-neutral-600">Manage your store and orders (Live Data)</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {stats.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <div key={idx} className="bg-white rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-neutral-600 text-sm font-medium">{stat.label}</span>
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          )
        })}
      </div>

      {/* Management Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <Link href="/admin/products">
          <div className="bg-white rounded-lg border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <Package className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Manage Products</h3>
            <p className="text-neutral-600 text-sm mb-4">Add, edit, or remove products from your catalog</p>
            <Button variant="outline" size="sm">
              View Products
            </Button>
          </div>
        </Link>

        <Link href="/admin/orders">
          <div className="bg-white rounded-lg border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <ShoppingCart className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Manage Orders</h3>
            <p className="text-neutral-600 text-sm mb-4">View and update order status</p>
            <Button variant="outline" size="sm">
              View Orders
            </Button>
          </div>
        </Link>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-lg border border-border p-6">
        <h2 className="text-xl font-bold mb-6">Recent Orders</h2>

        {orders.length === 0 ? (
          <p className="text-neutral-600">No orders found in database.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Order ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Customer</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Items</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Total</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders
                  // Sort by Date (Newest first) - Mengasumsikan createdAt format ISO String
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .slice(0, 10) // Ambil 10 teratas
                  .map((order) => (
                    <tr key={order.id} className="border-b border-border hover:bg-neutral-50">
                      <td className="py-3 px-4 text-sm font-medium">
                         {/* Link ke detail order (pastikan route admin detail dibuat atau arahkan ke user view) */}
                        <Link href={`/orders/${order.id}`} className="text-primary hover:underline">
                          #{order.id.slice(0, 8)}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {order.shippingAddress?.fullName || "Guest"}
                      </td>
                      <td className="py-3 px-4 text-sm">
                         {order.items ? order.items.length : 0} items
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === "confirmed"
                              ? "bg-green-100 text-green-800"
                              : order.status === "pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}