import { Sla } from '../domain/sla/sla';
import {
  FonteAlerta,
  Severidade,
  StatusIncidente,
} from '../domain/enums/incident.enums';

/**
 * Read Models do módulo de incidentes (lado Query do CQRS).
 *
 * São projeções moldadas para as telas do Next.js — campos achatados
 * (`nivelSeveridade`, `slaSituacao`, `totalContencoes`, `temPostMortem`),
 * joins já resolvidos (`autorNome`) e SLA já calculado — e nunca a
 * entidade crua do domínio nem a linha crua do Prisma. Queries retornam
 * apenas estes DTOs; commands nunca os retornam.
 */

export class IncidentReadDto {
  id: string;
  title: string;
  description: string;
  fonteAlerta: FonteAlerta;
  ativoAfetado: string;
  analista: string;
  severidade: Severidade;
  /** P1..P4, derivado da severidade — a tela não precisa mapear. */
  nivelSeveridade: 'P1' | 'P2' | 'P3' | 'P4';
  status: StatusIncidente;
  createdAt: Date;
  updatedAt: Date | null;
  closedAt: Date | null;
  sla: Sla;
  totalContencoes: number;
  temPostMortem: boolean;
}

/** Projeção da fila (`GET /incidents`): sem `updatedAt`/`closedAt`. */
export class IncidentSummaryReadDto {
  id: string;
  title: string;
  description: string;
  fonteAlerta: FonteAlerta;
  ativoAfetado: string;
  analista: string;
  severidade: Severidade;
  nivelSeveridade: 'P1' | 'P2' | 'P3' | 'P4';
  status: StatusIncidente;
  createdAt: Date;
  sla: Sla;
  /** Achatados para o card não precisar entrar em `sla.*`. */
  slaSituacao: Sla['situacao'];
  slaRestanteMinutos: number | null;
  totalContencoes: number;
  temPostMortem: boolean;
}

/** Linha do audit log (`GET /incidents/:id/history`), autor já resolvido. */
export class IncidentHistoryReadDto {
  id: string;
  acao: string;
  severidadeAnterior: Severidade | null;
  severidadeNova: Severidade | null;
  estadoAnterior: StatusIncidente;
  novoEstado: StatusIncidente;
  autorId: string;
  autorNome: string;
  justificativa: string;
  createdAt: Date;
}

export class ContencaoReadDto {
  id: string;
  incidentId: string;
  descricao: string;
  autorId: string;
  autorNome: string;
  createdAt: Date;
}

export class PostMortemReadDto {
  id: string;
  incidentId: string;
  causaRaiz: string;
  linhaDoTempo: string;
  licoesAprendidas: string;
  acoesCorretivas: string;
  autorId: string;
  autorNome: string;
  createdAt: Date;
  updatedAt: Date;
}
