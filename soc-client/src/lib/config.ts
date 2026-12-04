export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type FonteAlerta = "FIREWALL" | "SIEM" | "IDS" | "EDR" | "OUTRO";
export type Severidade = "BAIXA" | "MEDIA" | "ALTA" | "CRITICA";
export type StatusIncidente =
  | "ALERTA"
  | "QUALIFICACAO"
  | "CONTENCAO"
  | "ERRADICACAO"
  | "POS_MORTEM";

/**
 * Contratos segregados (CQRS) do backend — espelham os Read Models de
 * `soc-server/src/modules/incidents/dtos/incident-read.dto.ts`.
 *
 * - `Incident` = Read Model de detalhe (`GET /incidents/:id`).
 * - `IncidentSummary` = Read Model de resumo da fila (`GET /incidents`).
 * - `CommandResult` = única resposta dos Commands (POST/PUT): só o `id`
 *   do recurso afetado. Depois de um Command, a tela relê via Query.
 */
export interface Incident {
  id: string;
  title: string;
  description: string;
  fonteAlerta: FonteAlerta;
  ativoAfetado: string;
  analista: string;
  severidade: Severidade;
  nivelSeveridade: "P1" | "P2" | "P3" | "P4";
  status: StatusIncidente;
  createdAt: string;
  updatedAt: string | null;
  closedAt: string | null;
  sla: Sla;
  totalContencoes: number;
  temPostMortem: boolean;
}

export interface IncidentSummary {
  id: string;
  title: string;
  description: string;
  fonteAlerta: FonteAlerta;
  ativoAfetado: string;
  analista: string;
  severidade: Severidade;
  nivelSeveridade: "P1" | "P2" | "P3" | "P4";
  status: StatusIncidente;
  createdAt: string;
  sla: Sla;
  slaSituacao: SituacaoSla;
  slaRestanteMinutos: number | null;
  totalContencoes: number;
  temPostMortem: boolean;
}

export interface CommandResult {
  id: string;
}

export const STATUS_LABEL: Record<StatusIncidente, string> = {
  ALERTA: "Alerta Disparado",
  QUALIFICACAO: "Qualificação da Ameaça",
  CONTENCAO: "Contenção Temporária",
  ERRADICACAO: "Erradicação",
  POS_MORTEM: "Pós-Morte",
};

export const SEVERIDADE_LABEL: Record<Severidade, string> = {
  BAIXA: "P4 · Baixa",
  MEDIA: "P3 · Média",
  ALTA: "P2 · Alta",
  CRITICA: "P1 · Crítica",
};

export type AcaoIncidente = "triar" | "conter" | "erradicar" | "encerrar";

/** Única ação disponível em cada status (espelha a tabela de transições do back). */
export const ACAO_POR_STATUS: Record<
  StatusIncidente,
  { acao: AcaoIncidente; label: string } | null
> = {
  ALERTA: { acao: "triar", label: "Triar" },
  QUALIFICACAO: { acao: "conter", label: "Conter" },
  CONTENCAO: { acao: "erradicar", label: "Erradicar" },
  ERRADICACAO: { acao: "encerrar", label: "Encerrar" },
  POS_MORTEM: null,
};

export const FONTE_LABEL: Record<FonteAlerta, string> = {
  FIREWALL: "Firewall",
  SIEM: "SIEM",
  IDS: "IDS",
  EDR: "EDR",
  OUTRO: "Outro",
};

export interface IncidentInput {
  title: string;
  description: string;
  fonteAlerta: FonteAlerta;
  ativoAfetado: string;
  analista: string;
  severidade: Severidade;
}

export type Papel = "ANALISTA_N1" | "ANALISTA_N2" | "GESTOR_SOC";

export interface Usuario {
  id: string;
  nome: string;
  papel: Papel;
}

export interface PostMortemInput {
  causaRaiz: string;
  linhaDoTempo: string;
  licoesAprendidas: string;
  acoesCorretivas: string;
}

/** Read Model do post-mortem (`GET /incidents/:id/post-mortem`). */
export interface PostMortemRead extends PostMortemInput {
  id: string;
  incidentId: string;
  autorId: string;
  autorNome: string;
  createdAt: string;
  updatedAt: string;
}

export type SituacaoSla = "NO_PRAZO" | "EM_RISCO" | "ESTOURADO" | "CUMPRIDO" | "VIOLADO";
export type Escalonamento = "NENHUM" | "AVISO_GESTOR" | "ESCALONADO";

export interface Sla {
  prazoMinutos: number;
  venceEm: string;
  restanteMinutos: number | null;
  situacao: SituacaoSla;
  escalonamento: Escalonamento;
}

export interface AcaoContencao {
  id: string;
  incidentId: string;
  descricao: string;
  autorId: string;
  autorNome: string;
  createdAt: string;
}
