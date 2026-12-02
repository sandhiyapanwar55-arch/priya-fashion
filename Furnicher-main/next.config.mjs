/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/web/',
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wscubetech.co",
      },
      {
        protocol: "http",
        hostname: "wscubetech.co",
      },
    ],
  },
  reactCompiler: true,
};

export default nextConfig;

