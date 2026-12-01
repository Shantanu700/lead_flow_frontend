import type { NextConfig } from "next"

// Set when building the deployed Worker (BACKEND_URL=... bun run deploy:vinext). The app then
// calls its own origin and these rewrites forward to Django, so the session
// cookie is first-party without a shared custom domain. Local dev leaves it
// unset and calls the API directly (NEXT_PUBLIC_API_URL).
const backend = process.env.BACKEND_URL

const nextConfig: NextConfig = {
  // Keep the dev badge off the sidebar's user avatar (bottom-left)
  devIndicators: { position: "bottom-right" },
  experimental: { agentUpgrade: "security" },
  // Quick tunnels (cloudflared --url) for testing on other devices
  allowedDevOrigins: ["*.trycloudflare.com"],
  // Proxied build: the browser calls its own origin (overrides .env.local).
  ...(backend && { env: { NEXT_PUBLIC_API_URL: "" } }),
  // Django's URLs end in "/"; don't strip it before proxying.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    if (!backend) return []
    return ["api", "core"].map((prefix) => ({
      // :path(.*) keeps the trailing slash; :path* would drop it.
      source: `/${prefix}/:path(.*)`,
      destination: `${backend}/${prefix}/:path`,
    }))
  },
}

export default nextConfig
