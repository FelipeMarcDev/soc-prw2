import { Injectable } from '@nestjs/common';
import { IncidentReadRepository } from '../domain/repositories/incident-read.repository';
import { IncidentSummaryReadDto } from '../dtos/incident-read.dto';
import { ListIncidentsSummaryQuery } from './list-incidents-summary.query';

/** Query: fila de incidentes como Read Models de resumo. Não altera estado. */
@Injectable()
export class ListIncidentsSummaryHandler {
  constructor(private readonly readRepository: IncidentReadRepository) {}

  execute(_query: ListIncidentsSummaryQuery): Promise<IncidentSummaryReadDto[]> {
    return this.readRepository.listIncidentSummaries();
  }
}
