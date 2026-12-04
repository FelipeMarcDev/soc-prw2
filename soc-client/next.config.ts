import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {};

export default withSentryConfig(nextConfig, {
  silent: true,
  telemetry: false,
  // Sem upload de source maps para o GlitchTip (exigiria token de autenticação).
  sourcemaps: { disable: true },
});
