"use client"

import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Package, Truck, CheckCircle } from "lucide-react"
import OrderTrackingCard from "@/components/order-tracking-card"

export default function TrackingPage() {
  const { user } = useAuth()
  const { getOrdersByUserId } = useOrders()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push("/login")
    }
  }, [user, router])

  if (!user) {
    return null
  }

  const userOrders = getOrdersByUserId(user.id)

  // Separate active and completed orders
  const activeOrders = userOrders
    .filter((order) => order.status !== "delivered")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  const completedOrders = userOrders
    .filter((order) => order.status === "delivered")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Track Your Orders</h1>
        <p className="text-neutral-600">Monitor the status and location of your shipments</p>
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
  )
}
