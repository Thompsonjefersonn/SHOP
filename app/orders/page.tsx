"use client"

import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"

export default function OrdersPage() {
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

  return (
    <div className="bg-gradient-to-b from-gray-50 to-blue-100">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Your Orders</h1>
          <p className="text-neutral-600">Track and manage your purchases</p>
        </div>

        {userOrders.length === 0 ? (
          <div className="bg-white rounded-lg border border-border p-12 text-center space-y-4">
            <ShoppingCart className="w-12 h-12 text-neutral-400 mx-auto" />
            <h2 className="text-xl font-semibold">No orders yet</h2>
            <p className="text-neutral-600">Start shopping to see your orders here</p>
            <Link href="/products">
              <Button>Browse Products</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {userOrders
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((order) => (
                <div key={order.id} className="bg-white rounded-lg border border-border p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-neutral-600 text-sm mb-1">Order ID</p>
                      <p className="font-semibold">#{order.id.slice(0, 8)}</p>
                    </div>
                    <div>
                      <p className="text-neutral-600 text-sm mb-1">Date</p>
                      <p className="font-semibold">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-neutral-600 text-sm mb-1">Total</p>
                      <p className="font-semibold">${order.total.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-neutral-600 text-sm mb-1">Status</p>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : order.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : order.status === "shipped"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-purple-100 text-purple-800"
                        }`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Items Preview */}
                  <div className="border-t border-border pt-4 mb-4">
                    <p className="text-sm font-medium mb-2">Items ({order.items.length})</p>
                    <div className="flex flex-wrap gap-2">
                      {order.items.map((item, idx) => (
                        <span key={idx} className="text-sm px-2 py-1 bg-neutral-100 rounded">
                          {item.name.split(" ")[0]} x{item.quantity}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Method */}
                  <div className="border-t border-border pt-4 mb-4">
                    <p className="text-sm text-neutral-600">
                      <span className="font-medium">Shipping:</span>{" "}
                      {order.shippingMethod === "standard"
                        ? "Standard (5-7 days)"
                        : order.shippingMethod === "express"
                          ? "Express (2-3 days)"
                          : "Overnight"}
                    </p>
                  </div>

                  {/* Leave Reviews Section */}
                  {order.status === "delivered" && (
                    <div className="border-t border-border pt-4 mb-4">
                      <p className="text-sm font-medium mb-2">Leave Reviews</p>
                      <div className="flex flex-wrap gap-2">
                        {order.items.map((item) => (
                          <Link key={item.productId} href={`/products/${item.productId}#reviews`}>
                            <Button variant="ghost" size="sm" className="text-xs">
                              Review: {item.name.split(" ")[0]}
                            </Button>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <Link href={`/orders/${order.id}`}>
                    <Button variant="outline">View Details</Button>
                  </Link>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  
  )
}
