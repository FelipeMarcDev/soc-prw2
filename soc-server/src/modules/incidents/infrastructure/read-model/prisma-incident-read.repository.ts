import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma.service';
import { NIVEL_SEVERIDADE } from '../../domain/enums/incident.enums';
import { IncidentReadRepository } from '../../domain/repositories/incident-read.repository';
import { calcularSla } from '../../domain/sla/sla';
import {
  ContencaoReadDto,
  IncidentHistoryReadDto,
  IncidentReadDto,
  IncidentSummaryReadDto,
  PostMortemReadDto,
} from '../../dtos/incident-read.dto';

/**
 * Read Model (lado Query): consultas otimizadas direto no Prisma, com
 * `select` só das colunas da projeção, joins já resolvidos (`autor.nome`)
 * e contadores (`_count`). Não usa a entidade de domínio, não altera
 * estado e não executa nenhuma regra de escrita. O SLA é calculado aqui,
 * na leitura, com a função pura `calcularSla` (sem cron, sem mutação).
 */
@Injectable()
export class PrismaIncidentReadRepository implements IncidentReadRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findIncidentById(id: string): Promise<IncidentReadDto | null> {
    const row = await this.prisma.incident.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        fonteAlerta: true,
        ativoAfetado: true,
        analista: true,
        severidade: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        closedAt: true,
        _count: { select: { acoesContencao: true } },
        postMortem: { select: { id: true } },
      },
    });
    if (!row) return null;
    const sla = calcularSla(row.severidade, row.createdAt, new Date(), row.closedAt);
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      fonteAlerta: row.fonteAlerta,
      ativoAfetado: row.ativoAfetado,
      analista: row.analista,
      severidade: row.severidade,
      nivelSeveridade: NIVEL_SEVERIDADE[row.severidade],
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      closedAt: row.closedAt,
      sla,
      totalContencoes: row._count.acoesContencao,
      temPostMortem: row.postMortem !== null,
    };
  }

  async listIncidentSummaries(): Promise<IncidentSummaryReadDto[]> {
    const rows = await this.prisma.incident.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        fonteAlerta: true,
        ativoAfetado: true,
        analista: true,
        severidade: true,
        status: true,
        createdAt: true,
        closedAt: true,
        _count: { select: { acoesContencao: true } },
        postMortem: { select: { id: true } },
      },
    });
    const agora = new Date();
    return rows.map((row) => {
      const sla = calcularSla(row.severidade, row.createdAt, agora, row.closedAt);
      return {
        id: row.id,
        title: row.title,
        description: row.description,
        fonteAlerta: row.fonteAlerta,
        ativoAfetado: row.ativoAfetado,
        analista: row.analista,
        severidade: row.severidade,
        nivelSeveridade: NIVEL_SEVERIDADE[row.severidade],
        status: row.status,
        createdAt: row.createdAt,
        sla,
        slaSituacao: sla.situacao,
        slaRestanteMinutos: sla.restanteMinutos,
        totalContencoes: row._count.acoesContencao,
        temPostMortem: row.postMortem !== null,
      };
    });
  }

  async findHistory(incidentId: string): Promise<IncidentHistoryReadDto[]> {
    const rows = await this.prisma.historicoStatus.findMany({
      where: { incidentId },
      orderBy: { createdAt: 'asc' },
      include: { autor: true },
    });
    return rows.map((r) => ({
      id: r.id,
      acao: r.acao,
      severidadeAnterior: r.severidadeAnterior,
      severidadeNova: r.severidadeNova,
      estadoAnterior: r.estadoAnterior,
      novoEstado: r.novoEstado,
      autorId: r.autorId,
      autorNome: r.autor.nome,
      justificativa: r.justificativa,
      createdAt: r.createdAt,
    }));
  }

  async findContencoes(incidentId: string): Promise<ContencaoReadDto[]> {
    const rows = await this.prisma.acaoContencao.findMany({
      where: { incidentId },
      orderBy: { createdAt: 'asc' },
      include: { autor: true },
    });
    return rows.map((r) => ({
      id: r.id,
      incidentId: r.incidentId,
      descricao: r.descricao,
      autorId: r.autorId,
      autorNome: r.autor.nome,
      createdAt: r.createdAt,
    }));
  }

  async findPostMortem(incidentId: string): Promise<PostMortemReadDto | null> {
    const row = await this.prisma.postMortem.findUnique({
      where: { incidentId },
      include: { autor: true },
    });
    if (!row) return null;
    return {
      id: row.id,
      incidentId: row.incidentId,
      causaRaiz: row.causaRaiz,
      linhaDoTempo: row.linhaDoTempo,
      licoesAprendidas: row.licoesAprendidas,
      acoesCorretivas: row.acoesCorretivas,
      autorId: row.autorId,
      autorNome: row.autor.nome,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
