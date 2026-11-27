import Link from "next/link";
import PainelFalhas from "@/components/incidents/PainelFalhas";

export default function DiagnosticoPage() {
  return (
    <main className="container max-w-4xl mx-auto py-12 px-4 space-y-6">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-bold">Diagnóstico · falhas intencionais</h1>
        <p className="text-sm text-slate-500">
          Painel de testes da observabilidade: cada botão provoca uma falha que deve aparecer no GlitchTip.
        </p>
        <Link href="/incidents" className="text-sm underline">
          Voltar à fila de incidentes
        </Link>
      </div>
      <PainelFalhas />
    </main>
  );
}
