import { Injectable } from '@nestjs/common';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { IncidentReadRepository } from '../domain/repositories/incident-read.repository';
import { ContencaoReadDto } from '../dtos/incident-read.dto';
import { ListContencoesQuery } from './list-contencoes.query';

/** Query: ações de contenção do incidente. Não altera estado. */
@Injectable()
export class ListContencoesHandler {
  constructor(private readonly readRepository: IncidentReadRepository) {}

  async execute(query: ListContencoesQuery): Promise<ContencaoReadDto[]> {
    const incident = await this.readRepository.findIncidentById(query.incidentId);
    if (!incident) throw new IncidentNotFoundError(query.incidentId);
    return this.readRepository.findContencoes(query.incidentId);
  }
}
