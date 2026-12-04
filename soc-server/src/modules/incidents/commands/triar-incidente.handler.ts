import { Injectable } from '@nestjs/common';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { aplicarTransicaoIncidente } from './aplicar-transicao-incidente';
import { TriarIncidenteCommand } from './triar-incidente.command';

/** Command: tria o incidente (ALERTA → QUALIFICACAO). Retorna só o `id`. */
@Injectable()
export class TriarIncidenteHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  execute(command: TriarIncidenteCommand): Promise<string> {
    return aplicarTransicaoIncidente(
      this.repository,
      command.incidentId,
      'triar',
      command.usuario,
      command.justificativa,
    );
  }
}
