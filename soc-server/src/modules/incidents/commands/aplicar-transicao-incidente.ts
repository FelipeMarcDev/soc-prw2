import { Usuario } from '../../users/domain/entities/usuario.entity';
import { IncidentNotFoundError } from '../domain/errors/incident-not-found.error';
import { IncidentWriteRepository } from '../domain/repositories/incident-write.repository';
import { AcaoIncidente } from '../domain/state-machine/incident-transitions';

/**
 * Passo compartilhado (interno) dos commands de transição de status.
 * Não é um handler: cada transição tem seu próprio command/handler com
 * nome de intenção (`TriarIncidente`, `ConterIncidente`, ...); aqui fica
 * só o fluxo comum — carregar o agregado, montar o contexto que a guarda
 * daquela ação precisa, validar na entidade e gravar na mesma transação.
 * Retorna só o `id` do incidente afetado.
 */
export async function aplicarTransicaoIncidente(
  repository: IncidentWriteRepository,
  incidentId: string,
  acao: AcaoIncidente,
  usuario: Usuario,
  justificativa: string,
): Promise<string> {
  const incident = await repository.findById(incidentId);
  if (!incident) throw new IncidentNotFoundError(incidentId);

  // Só consulta o que a guarda da ação precisa.
  const contexto = {
    postMortemRegistrado:
      acao === 'encerrar'
        ? (await repository.findPostMortem(incidentId)) !== null
        : false,
    acoesContencao:
      acao === 'erradicar' ? await repository.countContencoes(incidentId) : 0,
  };
  // A entidade valida (lança InvalidTransitionError se não pode).
  const transicao = incident.aplicar(acao, usuario, justificativa, contexto);

  await repository.applyTransition(incidentId, transicao);
  return incidentId;
}
