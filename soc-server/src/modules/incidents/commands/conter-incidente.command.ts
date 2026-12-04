import { Usuario } from '../../users/domain/entities/usuario.entity';

/** QUALIFICACAO → CONTENCAO. */
export class ConterIncidenteCommand {
  constructor(
    public readonly incidentId: string,
    public readonly usuario: Usuario,
    public readonly justificativa: string,
  ) {}
}
