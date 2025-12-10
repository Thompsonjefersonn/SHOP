import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Truck, ShieldCheck, RefreshCcw, Star } from "lucide-react"
import Image from "next/image"
import { getAllProducts } from "@/lib/product-data"

export const dynamic = "force-dynamic"

export default async function Home() {
  const allProducts = await getAllProducts();
  interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    imageKey?: string;
  }

  const featuredProducts :Product[] =
    (allProducts as any[]).slice(0,3)
  ;

  const getImageUrl = (product:Product) => {
    const S3_BASE = "https://shopco-product-images.s3.us-east-1.amazonaws.com";
    if(product.imageKey) {
      const cleanKey = product.imageKey.startsWith('/') ? product.imageKey.substring(1) : product.imageKey
      return `${S3_BASE}/${cleanKey}`;
    }
    if(product.image) {
      if(product.image.startsWith("http")) return product.image;
      return `${S3_BASE}/${product.image}`
    }
    return "/placeholder-image.png";
  }
  

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* --- HERO SECTION --- */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Decorative Background Blob */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-200/30 dark:bg-indigo-900/20 blur-[100px] rounded-full -z-10" />

        <div className="max-w-7xl mx-auto px-4 text-center space-y-8">
          <div className="inline-flex items-center justify-center p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-sm mb-4">
            <span className="px-3 py-1 text-xs font-bold tracking-wide text-indigo-600 dark:text-indigo-400 uppercase">
              New Season
            </span>
            <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 pr-2">
              Check out our latest arrivals
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance max-w-4xl mx-auto leading-tight">
            Premium Electronics for <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Pro Workflows</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Upgrade your desk setup with our curated collection of high-performance gear. 
            Engineered for productivity, designed for style.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/products">
              <Button size="lg" className="h-12 px-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 dark:shadow-none transition-all hover:scale-105">
                Start Shopping <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="outline" size="lg" className="h-12 px-8 rounded-full border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-white">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* --- FEATURED PRODUCTS SECTION (Updated) --- */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Featured Products</h2>
            <p className="text-slate-500 dark:text-slate-400">Handpicked essentials trending this week.</p>
          </div>
          <Link href="/products" className="hidden md:block">
            <Button variant="ghost" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-slate-800">
              View all products <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        {/* Cek apakah ada produk */}
        {featuredProducts.length === 0 ? (
           <div className="text-center py-10 text-slate-500">Belum ada produk yang tersedia.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <div key={product.id} className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-indigo-100/50 dark:hover:shadow-none transition-all duration-300 overflow-hidden flex flex-col">
                
                {/* Image Area with Zoom Effect */}
                <div className="relative h-64 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <Image
                    src={getImageUrl(product)} 
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-110 transition-transform duration-500 ease-in-out"
                  />
                  {/* Overlay Button */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <Link href={`/products/${product.id}`}>
                      <Button size="sm" className="bg-white text-slate-900 hover:bg-slate-100 border-none shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                          View Details
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Content Area */}
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                          {product.category}
                        </p>
                        <Link href={`/products/${product.id}`}>
                          <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-tight group-hover:text-indigo-600 transition-colors cursor-pointer">
                            {product.name}
                          </h3>
                        </Link>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-sm">
                        ${product.price}
                    </span>
                  </div>
                  
                  <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2 mb-4 flex-grow">
                    {product.description}
                  </p>

                  <Link href={`/products/${product.id}`} className="w-full">
                    <Button className="w-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-indigo-600 dark:hover:bg-indigo-400 transition-colors">
                      View Product
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 md:hidden">
            <Link href="/products" className="w-full">
                <Button variant="outline" className="w-full">View All Products</Button>
            </Link>
        </div>
      </section>

      {/* --- TRUST BADGES SECTION --- */}
      <section className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 py-16 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          
          <div className="flex flex-col items-center text-center md:items-start md:text-left md:flex-row gap-4 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
              <Truck className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Free Express Shipping</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Free reliable delivery on all orders over $50. Track your package live.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center text-center md:items-start md:text-left md:flex-row gap-4 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl text-purple-600 dark:text-purple-400">
              <RefreshCcw className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">30-Day Easy Returns</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Not perfectly satisfied? Return it within 30 days, no questions asked.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center text-center md:items-start md:text-left md:flex-row gap-4 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl text-green-600 dark:text-green-400">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Secure Checkout</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                We use industry-standard 256-bit SSL encryption to protect your data.
              </p>
            </div>
          </div>

        </div>
      </section>
    </div>
  )
}