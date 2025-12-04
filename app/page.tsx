import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Image from "next/image" 

// Hardcoded S3 Image URLs for 3 featured products
// NOTE: Replace these placeholder URLs with your actual S3 image URLs!
const featuredProductImageUrls = [
  "https://shopco-product-images.s3.us-east-1.amazonaws.com/classic-webcam.png", // e.g., "https://my-bucket-name.s3.amazonaws.com/product-a.jpg"
  "https://shopco-product-images.s3.us-east-1.amazonaws.com/ergonomic-office-chair.jpeg", // e.g., "https://my-bucket-name.s3.amazonaws.com/product-b.jpg"
  "https://shopco-product-images.s3.us-east-1.amazonaws.com/mechanical-keyboard.png", // e.g., "https://my-bucket-name.s3.amazonaws.com/product-c.jpg"
];

// NOTE on Next.js Image: 
// To use external images like S3 URLs, you must configure the domains 
// in your 'next.config.js' file under the 'images' property.

export default function Home() {
  // Mock data for the featured products (replace with real data structure if available)
  const featuredProducts = [
    { 
      id: 1, 
      name: "Wireless Headphones", 
      description: "Exceptional sound quality and comfort.", 
      imageUrl: featuredProductImageUrls[0] 
    },
    { 
      id: 2, 
      name: "Compact Charger", 
      description: "Fast charging with a sleek, portable design.", 
      imageUrl: featuredProductImageUrls[1] 
    },
    { 
      id: 3, 
      name: "Ergonomic Mouse", 
      description: "Precision tracking for all-day productivity.", 
      imageUrl: featuredProductImageUrls[2] 
    },
  ];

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

      {/* Featured Products Preview (MODIFIED) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">Featured Products</h2>
          <p className="text-neutral-600">Handpicked items just for you</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-lg border border-border p-4 space-y-4 shadow-sm hover:shadow-lg transition-shadow duration-300">
              {/* Product Image using Next.js Image component */}
              <div className="relative h-48 w-full">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  layout="fill" // Makes the image fill the parent container
                  objectFit="cover" // Ensures the image covers the area without distortion
                  className="rounded-md"
                  // Next.js Image requires 'width' and 'height' or 'layout="fill"' for external images
                />
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-lg">{product.name}</h3>
                <p className="text-neutral-600 text-sm">{product.description}</p>
                <Button size="sm" className="mt-2 w-full">View Details</Button>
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