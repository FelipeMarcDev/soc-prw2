import { Injectable } from '@nestjs/common';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { IncidentReadRepository } from '../domain/repositories/incident-read.repository';
import { IncidentHistoryReadDto } from '../dtos/incident-read.dto';
import { GetIncidentHistoryQuery } from './get-incident-history.query';

/** Query: histórico de status do incidente. Não altera estado. */
@Injectable()
export class GetIncidentHistoryHandler {
  constructor(private readonly readRepository: IncidentReadRepository) {}

  async execute(query: GetIncidentHistoryQuery): Promise<IncidentHistoryReadDto[]> {
    const incident = await this.readRepository.findIncidentById(query.incidentId);
    if (!incident) throw new IncidentNotFoundError(query.incidentId);
    return this.readRepository.findHistory(query.incidentId);
  }
}
