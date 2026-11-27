"use server";

const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Simula uma Server Action que falha ao gravar o incidente (ex.: banco fora do ar). */
export async function falharAcaoServidor(): Promise<void> {
  await esperar(150);
  const erro = new Error(
    "Falha na Server Action: não foi possível gravar o incidente (banco indisponível, simulado)",
  );
  erro.name = "DatabaseWriteError";
  throw erro;
}
