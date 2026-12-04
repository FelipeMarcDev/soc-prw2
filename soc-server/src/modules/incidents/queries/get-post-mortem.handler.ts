import { Injectable } from '@nestjs/common';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { PostMortemNotFoundError } from '../domain/errors/post-mortem-not-found.error';
import { IncidentReadRepository } from '../domain/repositories/incident-read.repository';
import { PostMortemReadDto } from '../dtos/incident-read.dto';
import { GetPostMortemQuery } from './get-post-mortem.query';

/** Query: post-mortem do incidente. Não altera estado. */
@Injectable()
export class GetPostMortemHandler {
  constructor(private readonly readRepository: IncidentReadRepository) {}

  async execute(query: GetPostMortemQuery): Promise<PostMortemReadDto> {
    const incident = await this.readRepository.findIncidentById(query.incidentId);
    if (!incident) throw new IncidentNotFoundError(query.incidentId);
    const postMortem = await this.readRepository.findPostMortem(query.incidentId);
    if (!postMortem) throw new PostMortemNotFoundError(query.incidentId);
    return postMortem;
  }
}
