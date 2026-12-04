import { FonteAlerta, Severidade } from '../domain/enums/incident.enums';

/** Contrato de entrada do command CriarIncidente (intenção de negócio). */
export class CriarIncidenteCommand {
  constructor(
    public readonly title: string,
    public readonly description: string,
    public readonly fonteAlerta: FonteAlerta,
    public readonly ativoAfetado: string,
    public readonly analista: string,
    public readonly severidade: Severidade,
  ) {}
}
