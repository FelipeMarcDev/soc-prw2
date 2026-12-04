import { Injectable } from '@nestjs/common';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { CriarIncidenteCommand } from './criar-incidente.command';

/**
 * Command: cria o incidente no status inicial ALERTA.
 * Retorna só o `id` do recurso criado — nunca o objeto recém-salvo.
 * Quem precisa exibir o incidente lê de volta pela Query GetIncidentById.
 */
@Injectable()
export class CriarIncidenteHandler {
  constructor(private readonly repository: IncidentWriteRepository) {}

  async execute(command: CriarIncidenteCommand): Promise<string> {
    const incident = await this.repository.create({
      title: command.title,
      description: command.description,
      fonteAlerta: command.fonteAlerta,
      ativoAfetado: command.ativoAfetado,
      analista: command.analista,
      severidade: command.severidade,
    });
    return incident.id;
  }
}
