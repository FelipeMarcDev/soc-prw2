import { Usuario } from '../../users/domain/entities/usuario.entity';

/** CONTENCAO → ERRADICACAO. Guarda: exige ao menos uma ação de contenção. */
export class ErradicarIncidenteCommand {
  constructor(
    public readonly incidentId: string,
    public readonly usuario: Usuario,
    public readonly justificativa: string,
  ) {}
}
