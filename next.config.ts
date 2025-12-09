import type { NextConfig } from "next";

const nextConfig: NextConfig = {
images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'shopco-product-images.s3.us-east-1.amazonaws.com', // Domain Bucket Anda
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co', // Jika pakai placeholder external
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com', // Jika pakai placeholder external
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com', // Jika pakai placeholder external
      },

      {
        protocol: 'https',
        hostname: 'shopco-image-bucket.s3.us-east-1.amazonaws.com',
      }
    ],
  },
};

export default nextConfig;
