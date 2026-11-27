// Roda no NAVEGADOR. Envia os erros capturados (error.tsx / global-error.tsx) ao GlitchTip.
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  debug: true,
  // Sem DSN o SDK fica desligado e a aplicação roda normalmente.
  enabled: Boolean(dsn),
  environment:
    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV,
  release: process.env.NEXT_PUBLIC_APP_RELEASE || "soc-client@dev",
  // O GlitchTip é usado só para erros: sem traces de performance.
  tracesSampleRate: 0,
  sendDefaultPii: false,
  initialScope: { tags: { app: "soc-client", runtime: "browser" } },
});
