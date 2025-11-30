import React from "react";
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";

// Sesuaikan interface dengan Backend Anda
type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;      // Ini nanti akan kita isi dengan URL lengkap
  imageKey?: string;  // Data mentah dari DB
  category: string;
  stock: number;
  rating: number;
  reviews: number;
};

type Props = {
  params: { id: string } | Promise<{ id: string }>;
};

export default async function ProductPage({ params }: Props) {
  // 1. Handle params (support Next.js 13/14/15)
  const resolvedParams = (params as any)?.then ? (await params) : params;
  const id = String(resolvedParams?.id ?? "").trim();
  if (!id) return notFound();

  // 2. Setup API URL
  const API = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
  if (!API) {
    throw new Error("API URL not configured");
  }

  // 3. Konfigurasi S3 Base URL
  const S3_BASE_URL = "https://shopco-product-images.s3.us-east-1.amazonaws.com";
  const PLACEHOLDER_IMG = "https://placehold.co/600x400?text=No+Image";

  try {
    const res = await fetch(`${API}/products/${encodeURIComponent(id)}`, { 
        cache: "no-store" 
    });

    if (!res.ok) {
      if (res.status === 404) return notFound();
      throw new Error(`Failed to fetch product: ${res.status}`);
    }

    // 4. Parsing Response (Handle API Gateway wrapper)
    const rawData = await res.json();
    const rawProduct = typeof (rawData as any)?.body === "string" 
        ? JSON.parse((rawData as any).body) 
        : rawData;

    if (!rawProduct) throw new Error("Empty product data");

    // 5. DATA NORMALIZATION (PENTING!)
    // Kita bereskan urusan URL gambar di sini, bukan di client
    let finalImageUrl = PLACEHOLDER_IMG;

    // Prioritas 1: imageKey (Upload baru)
    if (rawProduct.imageKey) {
        // Hapus slash di depan jika ada, biar url gak dobel slash
        const cleanKey = rawProduct.imageKey.startsWith('/') 
            ? rawProduct.imageKey.substring(1) 
            : rawProduct.imageKey;
        finalImageUrl = `${S3_BASE_URL}/${cleanKey}`;
    } 
    // Prioritas 2: image (Legacy data / external URL)
    else if (rawProduct.image) {
        if (rawProduct.image.startsWith('http')) {
            finalImageUrl = rawProduct.image;
        } else {
            // Asumsi legacy data isinya nama file doang
            finalImageUrl = `${S3_BASE_URL}/${rawProduct.image}`;
        }
    }

    // Bentuk object Product yang bersih untuk Client
    const cleanProduct: Product = {
        ...rawProduct,
        image: finalImageUrl,       // URL Gambar yang sudah fix
        price: Number(rawProduct.price) || 0,
        stock: Number(rawProduct.stock) || 0,
        rating: Number(rawProduct.rating) || 0,
        reviews: Number(rawProduct.reviews) || 0,
    };

    return <ProductDetailClient product={cleanProduct} />;

  } catch (err: any) {
    console.error("[ProductPage] error:", err);
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h2 className="text-xl font-bold text-red-500">Something went wrong</h2>
        <p className="text-neutral-600">{err.message}</p>
        <a href="/products" className="text-blue-500 hover:underline mt-4 block">Back to products</a>
      </div>
    );
  }
}