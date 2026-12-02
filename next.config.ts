import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["recess-mop-awoke.ngrok-free.dev"],
  async rewrites() {
    return [{ source: "/api/:path*", destination: "http://localhost:5067/api/:path*" }];
  },
};
export default nextConfig;
