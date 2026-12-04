import { Injectable } from '@nestjs/common';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { aplicarTransicaoIncidente } from './aplicar-transicao-incidente';
import { ErradicarIncidenteCommand } from './erradicar-incidente.command';

/** Command: erradica o incidente (CONTENCAO → ERRADICACAO). Retorna só o `id`. */
@Injectable()
export class ErradicarIncidenteHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  execute(command: ErradicarIncidenteCommand): Promise<string> {
    return aplicarTransicaoIncidente(
      this.repository,
      command.incidentId,
      'erradicar',
      command.usuario,
      command.justificativa,
    );
  }
}
