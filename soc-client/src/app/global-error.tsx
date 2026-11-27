"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

// Substitui o layout raiz quando ele mesmo falha: por isso precisa de <html> e <body>.
// Os estilos são inline porque o globals.css (importado no layout) não é carregado aqui.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error, {
      level: "fatal",
      tags: {
        feature: "root-layout",
        boundary: "app/global-error.tsx",
        ...(error.digest ? { digest: error.digest } : {}),
      },
      extra: { digest: error.digest, contexto: "Colapso do layout raiz do SOC" },
    });
  }, [error]);

  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#fef2f2",
          color: "#7f1d1d",
        }}
      >
        <div style={{ maxWidth: 480, padding: 32, textAlign: "center" }}>
          <h1 style={{ fontSize: 22, marginBottom: 12 }}>
            O sistema de incidentes está indisponível
          </h1>
          <p style={{ fontSize: 14, lineHeight: 1.5 }}>
            Ocorreu uma falha crítica na estrutura da aplicação. O erro foi registrado
            para a equipe de plataforma. Os incidentes já registrados não foram afetados.
          </p>
          {error.digest && (
            <p style={{ fontSize: 12 }}>
              Código de rastreio: <code>{error.digest}</code>
            </p>
          )}
          <button
            onClick={() => reset()}
            style={{
              marginTop: 16,
              padding: "10px 18px",
              borderRadius: 6,
              border: "none",
              background: "#7f1d1d",
              color: "#fff",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Recarregar aplicação
          </button>
        </div>
      </body>
    </html>
  );
}
