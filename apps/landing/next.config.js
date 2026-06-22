/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@lms/api-client'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.r2.cloudflarestorage.com' },
      { protocol: 'https', hostname: '*.cloudflare.com' },
    ],
  },
};

module.exports = nextConfig;
