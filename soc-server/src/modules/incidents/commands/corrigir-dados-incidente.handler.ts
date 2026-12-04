import { Injectable } from '@nestjs/common';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { CorrigirDadosIncidenteCommand } from './corrigir-dados-incidente.command';

/** Command: corrige os campos descritivos de um incidente. Retorna só o `id`. */
@Injectable()
export class CorrigirDadosIncidenteHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  async execute(command: CorrigirDadosIncidenteCommand): Promise<string> {
    const exists = await this.repository.findById(command.incidentId);
    if (!exists) throw new IncidentNotFoundError(command.incidentId);
    await this.repository.update(command.incidentId, {
      title: command.title,
      description: command.description,
      fonteAlerta: command.fonteAlerta,
      ativoAfetado: command.ativoAfetado,
      analista: command.analista,
    });
    return command.incidentId;
  }
}
