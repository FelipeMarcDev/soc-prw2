import { Usuario } from '../../users/domain/entities/usuario.entity';

/** Registra uma ação de contenção (log imutável) no incidente. */
export class RegistrarContencaoCommand {
  constructor(
    public readonly incidentId: string,
    public readonly usuario: Usuario,
    public readonly descricao: string,
  ) {}
}
