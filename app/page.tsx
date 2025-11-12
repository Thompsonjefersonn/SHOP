import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 py-20 px-4">
        <div className="max-w-7xl mx-auto text-center space-y-6">
          <h1 className="text-5xl font-bold text-balance">
            Premium Products, <span className="text-primary">Better Prices</span>
          </h1>
          <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
            Discover our curated collection of high-quality electronics and accessories. Fast shipping and 30-day
            returns guaranteed.
          </p>
          <Link href="/products">
            <Button size="lg" className="gap-2">
              Start Shopping <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Products Preview */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">Featured Products</h2>
          <p className="text-neutral-600">Handpicked items just for you</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-border p-4 space-y-4">
              <div className="bg-neutral-100 h-48 rounded-md flex items-center justify-center">
                <p className="text-neutral-400">Featured Product {i}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Premium Item</h3>
                <p className="text-neutral-600 text-sm">High-quality product description</p>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/products">
            <Button variant="outline">View All Products</Button>
          </Link>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-neutral-50 py-12 px-4 mt-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <h3 className="font-semibold mb-2">Free Shipping</h3>
            <p className="text-sm text-neutral-600">On orders over $50</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">30-Day Returns</h3>
            <p className="text-sm text-neutral-600">No questions asked</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Secure Checkout</h3>
            <p className="text-sm text-neutral-600">256-bit SSL encrypted</p>
          </div>
        </div>
      </section>
    </div>
  )
}
