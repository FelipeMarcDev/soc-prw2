import * as Sentry from "@sentry/nextjs";
import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  console.error("[GlitchTip] Captura de erro do servidor:", {
    mensagem: error instanceof Error ? error.message : String(error),
    caminho: request.path,
    tipo: context.routeType,
  });

  Sentry.captureRequestError(error, request, context);

  const enviado = await Sentry.flush(2000);

  console.log("[GlitchTip] Finalização do envio:", enviado);
};
