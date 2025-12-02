"use client"

import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Trash2, ShoppingCart } from "lucide-react"
import { useEffect } from "react"

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, getTotalPrice, getTotalItems } = useCart()
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push("/login")
    }
  }, [user, router])

  if (!user) {
    return null
  }

  const subtotal = getTotalPrice()
  const shipping = subtotal > 50 ? 0 : 9.99
  const tax = subtotal * 0.1 // 10% tax
  const total = subtotal + shipping + tax

  return (
    <div className="bg-gradient-to-t from-gray-50 to-blue-100">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <h1 className="text-4xl font-extrabold mb-10 text-neutral-900 tracking-tight self-center">
            Shopping Cart
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-5">
              {items.length === 0 ? (
                <div className="bg-white rounded-xl border border-neutral-200 p-14 text-center shadow-sm">
                  <ShoppingCart className="w-14 h-14 text-neutral-400 mx-auto" />
                  <p className="text-neutral-600 mt-4">Your cart is currently empty</p>
                  <Link href="/products">
                    <Button className="mt-6 px-6 py-5 text-base rounded-lg">
                      Continue Shopping
                    </Button>
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.productId}
                    className="bg-white rounded-xl border border-neutral-200 p-5 flex flex-col sm:flex-row sm:items-center gap-6 shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex-1">
                      <Link href={`/products/${item.productId}`}>
                        <h3 className="font-semibold text-lg text-neutral-800 hover:text-primary transition-colors">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-neutral-500 mt-1">${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-3 border border-neutral-300 rounded-full px-4 py-2 bg-neutral-50 order-2 sm:order-none self-start sm:self-center">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="text-lg hover:text-primary transition-colors"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-semibold text-neutral-800">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="text-lg hover:text-primary transition-colors"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right min-w-28 order-3 sm:order-none w-full sm:w-auto">
                      <p className="font-semibold text-neutral-900 text-lg">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="text-red-500 hover:text-red-700 transition p-2 order-4 sm:order-none self-end sm:self-center"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="bg-white rounded-2xl border border-neutral-200 shadow-md p-8 h-fit sticky top-20">
                <h2 className="text-2xl font-bold mb-6 text-neutral-900">
                  Order Summary
                </h2>

                <div className="space-y-3 border-b border-neutral-200 pb-5 mb-6">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal ({getTotalItems()} items)</span>
                    <span className="font-medium text-neutral-800">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between text-neutral-600">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? "text-green-600 font-semibold" : "font-medium"}>
                      {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>

                  {shipping !== 0 && (
                    <p className="text-xs text-neutral-500">Free shipping on orders over $50</p>
                  )}

                  <div className="flex justify-between text-neutral-600">
                    <span>Tax (10%)</span>
                    <span className="font-medium text-neutral-800">${tax.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-between text-xl font-bold mb-8">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>

                <Link href="/checkout">
                  <Button
                    size="lg"
                    className="w-full py-6 text-base font-semibold tracking-wide rounded-xl"
                  >
                    Proceed to Checkout
                  </Button>
                </Link>

                <Link href="/products">
                  <Button
                    variant="outline"
                    className="w-full mt-3 py-5 text-base font-medium rounded-xl"
                  >
                    Continue Shopping
                  </Button>
                </Link>
              </div>
            )}
          </div>
      </div>
    </div>
    
  )

}
