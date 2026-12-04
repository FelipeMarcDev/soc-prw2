"use client";

import { useEffect, useState } from "react";

/**
 * Só para testes: com ?crash=root na URL lança um erro dentro do layout raiz,
 * o que aciona o app/global-error.tsx. Controlado por NEXT_PUBLIC_ENABLE_FAULT_INJECTION.
 */
export function RootFaultInjector() {
  const [quebrar, setQuebrar] = useState(false);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ENABLE_FAULT_INJECTION !== "true") return;
    if (new URLSearchParams(window.location.search).get("crash") === "root") {
      setQuebrar(true);
    }
  }, []);

  if (quebrar) {
    throw new Error("Falha crítica no layout raiz do SOC (simulada)");
  }
  return null;
}
