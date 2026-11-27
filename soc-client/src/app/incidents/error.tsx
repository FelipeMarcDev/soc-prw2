"use client";

import { useEffect, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import * as Sentry from "@sentry/nextjs";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function IncidentsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  // Envia a falha ao GlitchTip assim que a tela de erro é exibida.
  useEffect(() => {
    Sentry.captureException(error, {
      level: "error",
      tags: {
        feature: "incidents",
        boundary: "app/incidents/error.tsx",
        ...(error.digest ? { digest: error.digest } : {}),
      },
      extra: {
        digest: error.digest,
        pathname,
        contexto: "Fila de incidentes do SOC",
      },
    });
  }, [error, pathname]);

  function tentarNovamente() {
    // refresh() busca os dados do servidor de novo; reset() remonta a árvore do cliente.
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <main className="container max-w-2xl mx-auto py-16 px-4">
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-8 text-center space-y-4"
      >
        <ShieldAlert className="mx-auto h-10 w-10 text-red-600" aria-hidden />
        <h1 className="text-xl font-bold text-red-900">
          Não foi possível carregar a fila de incidentes
        </h1>
        <p className="text-sm text-red-800">
          Houve uma falha ao exibir esta tela do SOC. Nenhum incidente foi alterado e o
          erro já foi registrado para a equipe de plataforma. Os demais incidentes
          continuam sendo tratados normalmente.
        </p>
        {error.digest && (
          <p className="text-xs text-red-700">
            Código de rastreio: <code>{error.digest}</code>
          </p>
        )}
        <div className="flex justify-center gap-2 pt-2">
          <Button onClick={tentarNovamente} disabled={pending}>
            {pending ? "Tentando..." : "Tentar novamente"}
          </Button>
          <Button variant="outline" onClick={() => router.push("/")}>
            Ir para o início
          </Button>
        </div>
      </div>
    </main>
  );
}
