import { Injectable } from '@nestjs/common';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { ReclassificarIncidenteCommand } from './reclassificar-incidente.command';

/** Command: reclassifica a severidade do incidente. Retorna só o `id`. */
@Injectable()
export class ReclassificarIncidenteHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  async execute(command: ReclassificarIncidenteCommand): Promise<string> {
    const incident = await this.repository.findById(command.incidentId);
    if (!incident) throw new IncidentNotFoundError(command.incidentId);

    const reclassificacao = incident.reclassificar(
      command.severidade,
      command.usuario,
      command.justificativa,
    );

    await this.repository.applyReclassificacao(command.incidentId, reclassificacao);
    return command.incidentId;
  }
}
