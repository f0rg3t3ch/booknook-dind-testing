/** @type {import('next').NextConfig} */
// Static export on the custom domain only (booknook.lol): no basePath, no github.io fallback.
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
}

export default nextConfig
