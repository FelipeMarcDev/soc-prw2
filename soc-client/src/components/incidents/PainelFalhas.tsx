"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { falharAcaoServidor } from "@/app/incidents/diagnostico/actions";

export default function PainelFalhas() {
  const [quebrarRender, setQuebrarRender] = useState(false);
  const [erroAcao, setErroAcao] = useState<Error | null>(null);

  // 1) Erro de renderização no client -> app/incidents/error.tsx
  if (quebrarRender) {
    throw new Error("Falha ao processar formulário no client");
  }
  // 3) Erro vindo da Server Action: relançado na renderização para chegar ao error.tsx
  if (erroAcao) {
    throw erroAcao;
  }

  async function dispararAcaoServidor() {
    try {
      await falharAcaoServidor();
    } catch (err) {
      setErroAcao(err instanceof Error ? err : new Error(String(err)));
    }
  }

  const raizHabilitada = process.env.NEXT_PUBLIC_ENABLE_FAULT_INJECTION === "true";

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <section className="border rounded-lg bg-white p-4 space-y-2">
        <h2 className="font-semibold">1. Erro de renderização no client</h2>
        <p className="text-sm text-slate-600">
          Lança uma exceção ao renderizar o formulário. Cai no <code>app/incidents/error.tsx</code>;
          o botão &quot;Tentar novamente&quot; (reset) recupera a tela.
        </p>
        <Button variant="destructive" onClick={() => setQuebrarRender(true)}>
          Forçar erro no client
        </Button>
      </section>

      <section className="border rounded-lg bg-white p-4 space-y-2">
        <h2 className="font-semibold">2. Falha em Server Component (antes de renderizar)</h2>
        <p className="text-sm text-slate-600">
          O servidor lança a exceção ao buscar dados. Capturada no servidor pelo
          <code> onRequestError</code> e exibida pelo <code>error.tsx</code>.
        </p>
        <div className="flex gap-2">
          <Link
            href="/incidents/diagnostico/servidor?tipo=banco"
            prefetch={false}
            className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Simular queda do banco
          </Link>
          <Link
            href="/incidents/diagnostico/servidor?tipo=fetch"
            prefetch={false}
            className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Simular fetch com falha
          </Link>
        </div>
      </section>

      <section className="border rounded-lg bg-white p-4 space-y-2">
        <h2 className="font-semibold">3. Falha em Server Action</h2>
        <p className="text-sm text-slate-600">
          A ação do servidor lança uma exceção ao gravar o incidente.
        </p>
        <Button variant="destructive" onClick={dispararAcaoServidor}>
          Forçar falha na Server Action
        </Button>
      </section>

      <section className="border rounded-lg bg-white p-4 space-y-2">
        <h2 className="font-semibold">4. Colapso do layout raiz</h2>
        <p className="text-sm text-slate-600">
          Lança um erro dentro do <code>app/layout.tsx</code>, acionando o{" "}
          <code>app/global-error.tsx</code>. Recarrega a página com <code>?crash=root</code>.
        </p>
        {raizHabilitada ? (
          <a
            href="/incidents/diagnostico?crash=root"
            className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Quebrar o layout raiz
          </a>
        ) : (
          <p className="text-xs text-slate-500">
            Desabilitado (defina NEXT_PUBLIC_ENABLE_FAULT_INJECTION=true).
          </p>
        )}
      </section>
    </div>
  );
}
