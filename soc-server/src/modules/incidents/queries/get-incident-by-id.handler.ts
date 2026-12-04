import { Injectable } from '@nestjs/common';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { IncidentReadRepository } from '../domain/repositories/incident-read.repository';
import { IncidentReadDto } from '../dtos/incident-read.dto';
import { GetIncidentByIdQuery } from './get-incident-by-id.query';

/** Query: detalhe do incidente como Read Model. Não altera estado. */
@Injectable()
export class GetIncidentByIdHandler {
  constructor(private readonly readRepository: IncidentReadRepository) {}

  async execute(query: GetIncidentByIdQuery): Promise<IncidentReadDto> {
    const dto = await this.readRepository.findIncidentById(query.incidentId);
    if (!dto) throw new IncidentNotFoundError(query.incidentId);
    return dto;
  }
}
