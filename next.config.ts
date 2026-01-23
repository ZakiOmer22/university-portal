import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configure image optimization for external domains
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ui-avatars.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'randomuser.me',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
    ],
  },

  // Allow larger file uploads (needed for profile image in registration form)
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb", // Default was 1MB, now increased to 10MB
    },
  },

  // ✅ Optional: Add React Strict Mode (recommended)
  reactStrictMode: true,

  // ✅ Future-proof: Typescript settings
  typescript: {
    ignoreBuildErrors: false, // Keep strict checking ON for dev safety
  },
};

export default nextConfig;