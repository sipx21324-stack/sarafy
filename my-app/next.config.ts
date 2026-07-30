import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import path from "path";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const marketDataUpstream =
  process.env.MARKET_DATA_UPSTREAM ?? "http://127.0.0.1:5010";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname),
  typescript: {
    ignoreBuildErrors: true,
  },
  allowedDevOrigins: [
    "195.248.241.9",
    "localhost",
    "127.0.0.1",
    "dashboard.atmp.xyz",
  ],
  async rewrites() {
    return [
      {
        source: "/api/market/:path*",
        destination: `${marketDataUpstream}/:path*`,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
