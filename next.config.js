/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  experimental: {
    serverComponentsExternalPackages: [],
  },
  async redirects() {
    return [{ source: '/history', destination: '/tracker', permanent: false }]
  },
}

module.exports = nextConfig
