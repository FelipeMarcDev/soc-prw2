import { Injectable } from '@nestjs/common';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { aplicarTransicaoIncidente } from './aplicar-transicao-incidente';
import { ConterIncidenteCommand } from './conter-incidente.command';

/** Command: contém o incidente (QUALIFICACAO → CONTENCAO). Retorna só o `id`. */
@Injectable()
export class ConterIncidenteHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  execute(command: ConterIncidenteCommand): Promise<string> {
    return aplicarTransicaoIncidente(
      this.repository,
      command.incidentId,
      'conter',
      command.usuario,
      command.justificativa,
    );
  }
}
