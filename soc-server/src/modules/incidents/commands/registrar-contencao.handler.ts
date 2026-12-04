import { Injectable } from '@nestjs/common';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { RegistrarContencaoCommand } from './registrar-contencao.command';

/**
 * Command: registra uma ação de contenção.
 * Retorna só o `id` da ação criada (o recurso afetado por este command).
 */
@Injectable()
export class RegistrarContencaoHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  async execute(command: RegistrarContencaoCommand): Promise<string> {
    const incident = await this.repository.findById(command.incidentId);
    if (!incident) throw new IncidentNotFoundError(command.incidentId);

    incident.validarRegistroContencao(command.usuario);

    const contencao = await this.repository.addContencao(
      command.incidentId,
      command.descricao,
      command.usuario.id,
    );
    return contencao.id;
  }
}
