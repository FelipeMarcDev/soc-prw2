import Link from "next/link";

export const dynamic = "force-dynamic";

const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function simularQuedaDoBanco(): Promise<never> {
  await esperar(150);
  const erro = new Error(
    "Falha de conexão com o banco de dados (simulada): ECONNREFUSED postgres:5432",
  );
  erro.name = "DatabaseConnectionError";
  throw erro;
}

/**
 * Server Component que falha ANTES de renderizar:
 *  - ?tipo=banco (padrão): queda simulada do banco de dados;
 *  - ?tipo=fetch: fetch real para uma porta fechada (TypeError: fetch failed).
 */
export default async function FalhaServidorPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { tipo = "banco" } = await searchParams;

  if (tipo === "fetch") {
    await fetch("http://127.0.0.1:59999/incidents", { cache: "no-store" });
  } else {
    await simularQuedaDoBanco();
  }

  // Nunca chega aqui: a exceção acima interrompe a renderização.
  return (
    <main className="container max-w-2xl mx-auto py-12 px-4">
      <p>Conexão restabelecida.</p>
      <Link href="/incidents/diagnostico">Voltar</Link>
    </main>
  );
}
