import {
  ContencaoReadDto,
  IncidentHistoryReadDto,
  IncidentReadDto,
  IncidentSummaryReadDto,
  PostMortemReadDto,
} from '../../dtos/incident-read.dto';

/**
 * Porta de LEITURA do repositório (lado Query do CQRS).
 *
 * Consultas otimizadas para as telas: `select` só com as colunas da
 * projeção, joins já resolvidos e contadores (`_count`). Não altera estado,
 * não dispara eventos e não executa nenhuma regra de escrita — e nunca
 * devolve a entidade de domínio. A implementação Prisma vive em
 * `infrastructure/read-model/prisma-incident-read.repository.ts`.
 */
export abstract class IncidentReadRepository {
  abstract findIncidentById(id: string): Promise<IncidentReadDto | null>;
  abstract listIncidentSummaries(): Promise<IncidentSummaryReadDto[]>;
  abstract findHistory(incidentId: string): Promise<IncidentHistoryReadDto[]>;
  abstract findContencoes(incidentId: string): Promise<ContencaoReadDto[]>;
  abstract findPostMortem(incidentId: string): Promise<PostMortemReadDto | null>;
}
