import type { NextConfig } from "next";

const otelRegex = /@opentelemetry\/instrumentation/;

const baseConfig: NextConfig = {
  // biome-ignore lint/suspicious/useAwait: rewrites is async
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://eu-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://eu.i.posthog.com/:path*",
      },
      {
        source: "/ingest/decide",
        destination: "https://eu.i.posthog.com/decide",
      },
      {
        source: "/dicebear/:path*",
        destination: "https://api.dicebear.com/9.x/notionists-neutral/:path*",
      },
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "http",
        hostname: "*.mzstatic.com",
      },
      {
        protocol: "https",
        hostname: "*.mzstatic.com",
      },
      {
        protocol: "http",
        hostname: "*.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
      },
    ],
  },

  webpack(inputConfig, { isServer }) {
    const config = inputConfig;

    if (isServer) {
      config.plugins = [...config.plugins];
    }

    config.ignoreWarnings = [{ module: otelRegex }];
    config.externals = [...config.externals];

    return config;
  },

  reactStrictMode: true,

  // This is required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
};

export const config: NextConfig = baseConfig;
