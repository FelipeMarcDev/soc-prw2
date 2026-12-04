import { Usuario } from '../../users/domain/entities/usuario.entity';

/** ERRADICACAO → POS_MORTEM. Guarda: P1/P2 exigem post-mortem registrado. */
export class EncerrarIncidenteCommand {
  constructor(
    public readonly incidentId: string,
    public readonly usuario: Usuario,
    public readonly justificativa: string,
  ) {}
}
