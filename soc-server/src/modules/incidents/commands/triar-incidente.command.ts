import { Usuario } from '../../users/domain/entities/usuario.entity';

/** ALERTA → QUALIFICACAO. */
export class TriarIncidenteCommand {
  constructor(
    public readonly incidentId: string,
    public readonly usuario: Usuario,
    public readonly justificativa: string,
  ) {}
}
