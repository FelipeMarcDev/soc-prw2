// Roda no SERVIDOR Node do Next (Server Components, Server Actions, route handlers).
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment:
    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV,
  release: process.env.NEXT_PUBLIC_APP_RELEASE || "soc-client@dev",
  tracesSampleRate: 0,
  sendDefaultPii: false,
  initialScope: { tags: { app: "soc-client", runtime: "server" } },
});
