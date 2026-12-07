import type { NextConfig } from "next"

const basePath = process.env.BASE_PATH ?? ""

const nextConfig: NextConfig = {
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  agentRules: false,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
}

export default nextConfig
