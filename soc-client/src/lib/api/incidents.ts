import { getUsuarioId } from "@/lib/session";
import {
  AcaoContencao,
  AcaoIncidente,
  API_URL,
  CommandResult,
  Incident,
  IncidentInput,
  IncidentSummary,
  PostMortemInput,
  PostMortemRead,
  Severidade,
} from "@/lib/config";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(getUsuarioId() ? { "X-User-Id": getUsuarioId() as string } : {}),
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let message = "Erro ao comunicar com o servidor";
    try {
      const body = await response.json();
      message = Array.isArray(body.message) ? body.message.join(", ") : body.message ?? message;
    } catch {}
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return response.json();
}

/**
 * Cliente da API de incidentes, com os contratos segregados (CQRS).
 *
 * - Commands (POST/PUT: create, update, executarAcao, reclassificar,
 *   adicionarContencao, salvarPostMortem) retornam só `{ id }`.
 *   Quem chama um Command não recebe o objeto salvo: relê o estado
 *   atualizado por uma Query (`list`/`get`) — é assim que as telas já
 *   se comportam (`fetchIncidents()` / `carregar()` após o Command).
 * - Queries (GET: list, get, listarContencoes, getPostMortem) retornam
 *   Read Models moldados para a tela (`IncidentSummary`, `Incident`, ...).
 */
export const incidentsApi = {
  // Queries (leitura)
  list: () => request<IncidentSummary[]>("/incidents"),
  get: (id: string) => request<Incident>(`/incidents/${id}`),
  listarContencoes: (id: string) => request<AcaoContencao[]>(`/incidents/${id}/contencao`),
  getPostMortem: (id: string) => request<PostMortemRead>(`/incidents/${id}/post-mortem`),

  // Commands (escrita) — retorno: só o id do recurso afetado
  create: (data: IncidentInput) =>
    request<CommandResult>("/incidents", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Omit<IncidentInput, "severidade">) =>
    request<CommandResult>(`/incidents/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  executarAcao: (id: string, acao: AcaoIncidente, justificativa: string) =>
    request<CommandResult>(`/incidents/${id}/${acao}`, {
      method: "POST",
      body: JSON.stringify({ justificativa }),
    }),
  reclassificar: (id: string, severidade: Severidade, justificativa: string) =>
    request<CommandResult>(`/incidents/${id}/reclassificar`, {
      method: "POST",
      body: JSON.stringify({ severidade, justificativa }),
    }),
  adicionarContencao: (id: string, descricao: string) =>
    request<CommandResult>(`/incidents/${id}/contencao`, {
      method: "POST",
      body: JSON.stringify({ descricao }),
    }),
  salvarPostMortem: (id: string, data: PostMortemInput) =>
    request<CommandResult>(`/incidents/${id}/post-mortem`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};
