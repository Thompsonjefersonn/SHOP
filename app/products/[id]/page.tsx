// app/products/[id]/page.tsx
import React from "react";
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  rating: number;
  reviews: number;
  currency?: string;
};

type Props = {
  params: { id: string } | Promise<{ id: string }>;
};

export default async function ProductPage({ params }: Props) {
  // unwrap params if it's a thenable (App Router can provide a Promise-ish params)
  const resolvedParams = (params as any)?.then ? (await params) : params;
  const id = String(resolvedParams?.id ?? "").trim();
  if (!id) return notFound();

  // prefer server env API_URL, fallback to NEXT_PUBLIC_API_URL
  const API = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
  if (!API) {
    throw new Error("API URL not configured (set API_URL or NEXT_PUBLIC_API_URL)");
  }

  const url = `${API}/products/${encodeURIComponent(id)}`;
  // server-side log (check terminal)
  console.log("[ProductPage] fetching:", url);

  try {
    // no-store during dev so every request hits upstream
    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      // read text for debug
      const bodyText = await res.text().catch(() => "");
      // if product not found, show 404
      if (res.status === 404) {
        console.warn("[ProductPage] product not found:", id, bodyText);
        return notFound();
      }
      throw new Error(`${res.status} ${res.statusText}: ${bodyText}`);
    }

    // some APIs (API Gateway) wrap payload in { body: "..." }
    const raw = await res.json().catch(async () => {
      // as fallback try text parse
      const t = await res.text().catch(() => "");
      return t ? JSON.parse(t) : null;
    });

    const product =
      typeof (raw as any)?.body === "string" ? JSON.parse((raw as any).body) : raw;

    if (!product) {
      throw new Error("Empty product response");
    }

    return <ProductDetailClient product={product as Product} />;
  } catch (err: any) {
    console.error("[ProductPage] fetch error:", err);
    // render simple server-side error UI (you can customize)
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <p className="text-red-500 mb-4">Error loading product: {String(err?.message ?? "Unknown")}</p>
      </div>
    );
  }
}
