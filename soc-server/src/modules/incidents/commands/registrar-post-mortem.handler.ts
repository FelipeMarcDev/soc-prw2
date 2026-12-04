import { Injectable } from '@nestjs/common';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { RegistrarPostMortemCommand } from './registrar-post-mortem.command';

/**
 * Command: registra o post-mortem do incidente.
 * Retorna só o `id` do post-mortem (o recurso afetado por este command).
 */
@Injectable()
export class RegistrarPostMortemHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  async execute(command: RegistrarPostMortemCommand): Promise<string> {
    const incident = await this.repository.findById(command.incidentId);
    if (!incident) throw new IncidentNotFoundError(command.incidentId);

    incident.validarRegistroPostMortem(command.usuario);

    const postMortem = await this.repository.savePostMortem(
      command.incidentId,
      command.data,
      command.usuario.id,
    );
    return postMortem.id;
  }
}
