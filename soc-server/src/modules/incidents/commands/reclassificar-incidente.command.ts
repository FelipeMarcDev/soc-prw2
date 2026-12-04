import { Usuario } from '../../users/domain/entities/usuario.entity';
import { Severidade } from '../domain/enums/incident.enums';

/** Troca a severidade (e recalcula o SLA). A permissão é medida pela severidade atual. */
export class ReclassificarIncidenteCommand {
  constructor(
    public readonly incidentId: string,
    public readonly severidade: Severidade,
    public readonly usuario: Usuario,
    public readonly justificativa: string,
  ) {}
}
