"use client"

import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { BarChart3, Package, ShoppingCart, Loader2, RefreshCw, XCircle } from "lucide-react"
import Link from "next/link"

export default function AdminDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  
  // Menggunakan data dari Global Context
  const { orders, isLoading: isOrdersLoading, refreshOrders } = useOrders()

  // 1. Proteksi Halaman
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.push("/")
    }
  }, [user, router])
  
  // 2. Refresh data saat mount untuk memastikan keakuratan
  useEffect(() => {
    if (user?.role === "admin") {
      refreshOrders()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 3. Tampilan Loading Awal
  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
        <p className="text-neutral-500">Verifying access...</p>
      </div>
    )
  }

  // 4. Kalkulasi Statistik
  const totalOrders = orders.length
  
  // HITUNG REVENUE: Abaikan order yang cancelled
  const totalRevenue = orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, order) => sum + (Number(order.total) || 0), 0)
  
  const confirmedOrders = orders.filter((o) => o.status === "confirmed").length
  const pendingOrders = orders.filter((o) => o.status === "pending").length
  const cancelledOrders = orders.filter((o) => o.status === "cancelled").length

  const stats = [
    { label: "Total Orders", value: totalOrders, icon: ShoppingCart },
    { label: "Pending Orders", value: pendingOrders, icon: Package },
    { label: "Confirmed", value: confirmedOrders, icon: ShoppingCart },
    // Menampilkan revenue yang valid saja
    { label: "Valid Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: BarChart3 },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-neutral-600">Manage your store and orders (Live Data)</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => refreshOrders()} 
          disabled={isOrdersLoading}
          className="gap-2"
        >
          {isOrdersLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Refresh Data
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {stats.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <div key={idx} className="bg-white rounded-lg border border-border p-6 shadow-sm">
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
      <div className="bg-white rounded-lg border border-border p-6 shadow-sm">
        <h2 className="text-xl font-bold mb-6">Recent Orders</h2>

        {orders.length === 0 ? (
          <div className="text-center py-8 text-neutral-500">
             {isOrdersLoading ? "Loading orders..." : "No orders found."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Order ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Customer</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Total</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .slice(0, 10)
                  .map((order) => (
                    <tr key={order.id} className="border-b border-border hover:bg-neutral-50 transition-colors">
                      <td className="py-3 px-4 text-sm font-medium">
                        <Link href={`/admin/orders/${order.id}`} className="text-primary hover:underline">
                          #{order.id.slice(0, 8)}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {order.shippingAddress?.fullName || "Guest"}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold">
                        ${Number(order.total).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === "confirmed" ? "bg-blue-100 text-blue-800" :
                            order.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                            order.status === "shipped" ? "bg-purple-100 text-purple-800" :
                            order.status === "cancelled" ? "bg-red-100 text-red-800" :
                            "bg-green-100 text-green-800"
                          }`}
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "-"}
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