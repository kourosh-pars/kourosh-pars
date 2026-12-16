import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/wp-login.php", destination: "/wp-login", permanent: false },
      { source: "/wp-config.php", destination: "/wp-config", permanent: false },
    ];
  },
};

export default nextConfig;
