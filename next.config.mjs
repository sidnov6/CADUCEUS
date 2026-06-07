/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Emit a standalone server bundle for a slim Docker image (Hugging Face Spaces).
  output: "standalone",
  // The orchestration engine runs server-side; keep it on the Node runtime.
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
