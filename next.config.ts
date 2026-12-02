import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/discover", destination: "/games", permanent: false }];
  },
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-pg", "pg"],
  agentRules: false,
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
