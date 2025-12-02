"use client"

import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Package, Truck, CheckCircle, RefreshCw } from "lucide-react"
import OrderTrackingCard from "@/components/order-tracking-card"

export default function TrackingPage() {
  const { user } = useAuth()
  
  // 1. Ambil refreshOrders dan isLoading dari context
  const { getOrdersByUserId, refreshOrders, isLoading } = useOrders()
  const router = useRouter()

  // 2. FORCE REFRESH SAAT HALAMAN DIBUKA
  // Ini akan memaksa aplikasi cek ke DB apakah ada data yang berubah/dihapus
  useEffect(() => {
    if (user) {
      refreshOrders()
    }
  }, [user, refreshOrders])

  useEffect(() => {
    if (!user && !isLoading) { // Tambah check !isLoading biar gak redirect kecepetan
      router.push("/login")
    }
  }, [user, router, isLoading])

  // 3. Tampilkan Loading biar user tau kita lagi cek data terbaru
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-neutral-500">Updating tracking info...</p>
      </div>
    )
  }

  if (!user) return null

  // Ambil data (sekarang data ini pasti fresh dari DB karena sudah direfresh di atas)
  const userOrders = getOrdersByUserId(user.id)

  const activeOrders = userOrders
    .filter((order) => order.status !== "delivered")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    
  const completedOrders = userOrders
    .filter((order) => order.status === "delivered")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return (
    <div className="bg-gradient-to-t from-gray-50 to-blue-100">
      <div className="max-w-7xl mx-auto px-4 py-12 ">
      <div className="mb-8 flex justify-between items-end">
        <div>
            <h1 className="text-4xl font-bold mb-2">Track Your Orders</h1>
            <p className="text-neutral-600">Monitor the status and location of your shipments</p>
        </div>
        {/* Tombol manual refresh (opsional, buat user yang gak sabaran) */}
        <Button variant="outline" size="sm" onClick={() => refreshOrders()}>
            <RefreshCw className="w-4 h-4 mr-2" /> Refresh Data
        </Button>
      </div>

      {userOrders.length === 0 ? (
        <div className="bg-white rounded-lg border border-border p-12 text-center space-y-4">
          <Package className="w-12 h-12 text-neutral-400 mx-auto" />
          <h2 className="text-xl font-semibold">No orders yet</h2>
          <p className="text-neutral-600">Start shopping to track your orders</p>
          <Link href="/products">
            <Button>Shop Now</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Active Orders */}
          {activeOrders.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Truck className="w-6 h-6 text-primary" />
                Active Shipments
              </h2>
              <div className="space-y-3">
                {activeOrders.map((order) => (
                  <OrderTrackingCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {/* Completed Orders */}
          {completedOrders.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
                Delivered Orders
              </h2>
              <div className="space-y-3">
                {completedOrders.map((order) => (
                  <OrderTrackingCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
    </div>
    
  )
}