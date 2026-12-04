import { FonteAlerta } from '../domain/enums/incident.enums';

/**
 * Contrato de entrada do command CorrigirDadosIncidente.
 * Só campos descritivos: `status` e `severidade` NÃO entram aqui de
 * propósito — o status muda por ações da máquina de estados e a
 * severidade pela ação `reclassificar`.
 */
export class CorrigirDadosIncidenteCommand {
  constructor(
    public readonly incidentId: string,
    public readonly title: string,
    public readonly description: string,
    public readonly fonteAlerta: FonteAlerta,
    public readonly ativoAfetado: string,
    public readonly analista: string,
  ) {}
}
