import { Injectable } from '@nestjs/common';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { aplicarTransicaoIncidente } from './aplicar-transicao-incidente';
import { EncerrarIncidenteCommand } from './encerrar-incidente.command';

/** Command: encerra o incidente (ERRADICACAO → POS_MORTEM). Retorna só o `id`. */
@Injectable()
export class EncerrarIncidenteHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  execute(command: EncerrarIncidenteCommand): Promise<string> {
    return aplicarTransicaoIncidente(
      this.repository,
      command.incidentId,
      'encerrar',
      command.usuario,
      command.justificativa,
    );
  }
}
