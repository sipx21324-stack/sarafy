import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  allowedDevOrigins: [
    "195.248.241.9",
    "localhost",
    "127.0.0.1",
    "adminpanel.atmp.xyz",
  ],
};

export default nextConfig;
