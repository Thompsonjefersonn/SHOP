"use client"

import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AdminOrdersPage() {
  const { user } = useAuth()
  const { orders } = useOrders()
  const router = useRouter()

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "admin") {
    return null
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Orders</h1>
        <p className="text-neutral-600">Manage and track customer orders</p>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg border border-border overflow-hidden">
        {orders.length === 0 ? (
          <div className="p-12 text-center text-neutral-600">
            <p>No orders yet</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-border bg-neutral-50">
              <tr>
                <th className="text-left py-3 px-6 font-semibold text-sm">Order ID</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Customer</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Email</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Items</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Total</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Status</th>
                <th className="text-left py-3 px-6 font-semibold text-sm">Date</th>
                <th className="text-right py-3 px-6 font-semibold text-sm">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-border hover:bg-neutral-50">
                  <td className="py-4 px-6 font-medium text-sm">#{order.id.slice(0, 8)}</td>
                  <td className="py-4 px-6 text-sm">{order.shippingAddress.fullName}</td>
                  <td className="py-4 px-6 text-sm">{order.shippingAddress.email}</td>
                  <td className="py-4 px-6 text-sm">{order.items.length} items</td>
                  <td className="py-4 px-6 font-semibold">${order.total.toFixed(2)}</td>
                  <td className="py-4 px-6 text-sm">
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
                  </td>
                  <td className="py-4 px-6 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 px-6 text-right">
                    <Link href={`/admin/orders/${order.id}`}>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
