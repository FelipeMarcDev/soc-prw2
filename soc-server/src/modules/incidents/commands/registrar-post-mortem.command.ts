import { Usuario } from '../../users/domain/entities/usuario.entity';
import { PostMortemData } from '../domain/repositories/incident-write.repository';

/** Registra (ou atualiza) o post-mortem do incidente. */
export class RegistrarPostMortemCommand {
  constructor(
    public readonly incidentId: string,
    public readonly usuario: Usuario,
    public readonly data: PostMortemData,
  ) {}
}
