import { Incident } from '../entities/incident.entity';
import { FonteAlerta, Severidade, StatusIncidente } from '../enums/incident.enums';

export interface CreateIncidentData {
  title: string;
  description: string;
  fonteAlerta: FonteAlerta;
  ativoAfetado: string;
  analista: string;
  severidade: Severidade;
}

/** Uma mudança de status a ser aplicada e registrada no histórico. */
export interface Transicao {
  estadoAnterior: StatusIncidente;
  novoEstado: StatusIncidente;
  autorId: string;
  justificativa: string;
}

export interface PostMortemData {
  causaRaiz: string;
  linhaDoTempo: string;
  licoesAprendidas: string;
  acoesCorretivas: string;
}

export interface PostMortem extends PostMortemData {
  id: string;
  incidentId: string;
  autorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AcaoContencao {
  id: string;
  incidentId: string;
  descricao: string;
  autorId: string;
  autorNome: string;
  createdAt: Date;
}

/** Troca de severidade a ser aplicada e registrada no histórico. */
export interface Reclassificacao {
  severidadeAnterior: Severidade;
  severidadeNova: Severidade;
  estado: StatusIncidente;
  autorId: string;
  justificativa: string;
}

/**
 * Só campos descritivos. Status muda só por ações da máquina de estados e
 * severidade só pela ação `reclassificar` (com permissão e auditoria).
 */
export type UpdateIncidentData = Omit<CreateIncidentData, 'severidade'>;

/**
 * Porta de ESCRITA do repositório (lado Command do CQRS).
 *
 * Só os command handlers usam esta porta. Ela existe para carregar o
 * agregado e validar invariantes (`findById`, `findPostMortem`,
 * `countContencoes`) e para persistir mutações — nunca para montar telas.
 * A leitura para exibição vive em `IncidentReadRepository`.
 */
export abstract class IncidentWriteRepository {
  /** Carrega o agregado para validar invariantes antes de mutar. */
  abstract findById(id: string): Promise<Incident | null>;
  abstract create(data: CreateIncidentData): Promise<Incident>;
  abstract update(id: string, data: UpdateIncidentData): Promise<Incident>;
  /**
   * Atualiza o status e grava o histórico na MESMA transação (tudo ou nada).
   * Falha com ConflitoConcorrenciaError se o status mudou desde a leitura.
   */
  abstract applyTransition(id: string, transicao: Transicao): Promise<Incident>;
  abstract applyReclassificacao(id: string, r: Reclassificacao): Promise<Incident>;
  /** Log imutável (trigger no banco): só existe inserir e ler. */
  abstract addContencao(
    incidentId: string,
    descricao: string,
    autorId: string,
  ): Promise<AcaoContencao>;
  /** Guarda de `erradicar`: quantas contenções já existem. */
  abstract countContencoes(incidentId: string): Promise<number>;
  /** Guarda de `encerrar` (P1/P2): existe post-mortem registrado? */
  abstract findPostMortem(incidentId: string): Promise<PostMortem | null>;
  abstract savePostMortem(
    incidentId: string,
    data: PostMortemData,
    autorId: string,
  ): Promise<PostMortem>;
}
