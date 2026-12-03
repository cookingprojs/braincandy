import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["@libsql/client"],
  // Cross-origin isolation lets the natural voice use several cores, so it keeps ahead of the
  // reader on phones. "credentialless" still allows the libraries' files (CORS) and the
  // reader's own embedded playlist player (an iframe marked credentialless).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
        ],
      },
    ];
  },
};

export default nextConfig;
