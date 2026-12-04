import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Usuario } from '../../users/domain/entities/usuario.entity';
import { UsuarioAtual } from '../../users/presentation/usuario-atual.decorator';
import { UsuarioAtualGuard } from '../../users/presentation/usuario-atual.guard';
import { ConterIncidenteCommand } from '../commands/conter-incidente.command';
import { ConterIncidenteHandler } from '../commands/conter-incidente.handler';
import { CorrigirDadosIncidenteCommand } from '../commands/corrigir-dados-incidente.command';
import { CorrigirDadosIncidenteHandler } from '../commands/corrigir-dados-incidente.handler';
import { CriarIncidenteCommand } from '../commands/criar-incidente.command';
import { CriarIncidenteHandler } from '../commands/criar-incidente.handler';
import { EncerrarIncidenteCommand } from '../commands/encerrar-incidente.command';
import { EncerrarIncidenteHandler } from '../commands/encerrar-incidente.handler';
import { ErradicarIncidenteCommand } from '../commands/erradicar-incidente.command';
import { ErradicarIncidenteHandler } from '../commands/erradicar-incidente.handler';
import { ReclassificarIncidenteCommand } from '../commands/reclassificar-incidente.command';
import { ReclassificarIncidenteHandler } from '../commands/reclassificar-incidente.handler';
import { RegistrarContencaoCommand } from '../commands/registrar-contencao.command';
import { RegistrarContencaoHandler } from '../commands/registrar-contencao.handler';
import { RegistrarPostMortemCommand } from '../commands/registrar-post-mortem.command';
import { RegistrarPostMortemHandler } from '../commands/registrar-post-mortem.handler';
import { TriarIncidenteCommand } from '../commands/triar-incidente.command';
import { TriarIncidenteHandler } from '../commands/triar-incidente.handler';
import {
  ContencaoReadDto,
  IncidentHistoryReadDto,
  IncidentReadDto,
  IncidentSummaryReadDto,
  PostMortemReadDto,
} from '../dtos/incident-read.dto';
import { GetIncidentByIdHandler } from '../queries/get-incident-by-id.handler';
import { GetIncidentByIdQuery } from '../queries/get-incident-by-id.query';
import { GetIncidentHistoryHandler } from '../queries/get-incident-history.handler';
import { GetIncidentHistoryQuery } from '../queries/get-incident-history.query';
import { GetPostMortemHandler } from '../queries/get-post-mortem.handler';
import { GetPostMortemQuery } from '../queries/get-post-mortem.query';
import { ListContencoesHandler } from '../queries/list-contencoes.handler';
import { ListContencoesQuery } from '../queries/list-contencoes.query';
import { ListIncidentsSummaryHandler } from '../queries/list-incidents-summary.handler';
import { ListIncidentsSummaryQuery } from '../queries/list-incidents-summary.query';
import { AcaoIncidenteDto } from './dtos/acao-incidente.dto';
import { ContencaoDto } from './dtos/contencao.dto';
import { CreateIncidentDto } from './dtos/create-incident.dto';
import { PostMortemDto } from './dtos/post-mortem.dto';
import { ReclassificarDto } from './dtos/reclassificar.dto';
import { UpdateIncidentDto } from './dtos/update-incident.dto';

/**
 * Controller fino: só traduz HTTP ↔ CQRS.
 *
 * - Escrita (POST/PUT) → Command Handler → resposta `{ id }` (só o
 *   identificador do recurso afetado, nunca o objeto recém-salvo).
 * - Leitura (GET) → Query Handler → Read Model (DTO de projeção).
 *
 * O frontend, depois de um Command, lê o estado atualizado por uma Query
 * (`GET /incidents/:id` ou `GET /incidents`).
 */
@Controller('incidents')
export class IncidentsController {
  constructor(
    private readonly criarIncidente: CriarIncidenteHandler,
    private readonly corrigirDados: CorrigirDadosIncidenteHandler,
    private readonly triar: TriarIncidenteHandler,
    private readonly conter: ConterIncidenteHandler,
    private readonly erradicar: ErradicarIncidenteHandler,
    private readonly encerrar: EncerrarIncidenteHandler,
    private readonly reclassificar: ReclassificarIncidenteHandler,
    private readonly registrarContencao: RegistrarContencaoHandler,
    private readonly registrarPostMortem: RegistrarPostMortemHandler,
    private readonly getIncidentById: GetIncidentByIdHandler,
    private readonly listIncidentsSummary: ListIncidentsSummaryHandler,
    private readonly getIncidentHistory: GetIncidentHistoryHandler,
    private readonly listContencoes: ListContencoesHandler,
    private readonly getPostMortem: GetPostMortemHandler,
  ) {}

  // --- Commands (escrita): retornam só `{ id }` ---------------------------

  @Post()
  async create(@Body() dto: CreateIncidentDto): Promise<{ id: string }> {
    const id = await this.criarIncidente.execute(
      new CriarIncidenteCommand(
        dto.title,
        dto.description,
        dto.fonteAlerta,
        dto.ativoAfetado,
        dto.analista,
        dto.severidade,
      ),
    );
    return { id };
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateIncidentDto,
  ): Promise<{ id: string }> {
    const incidentId = await this.corrigirDados.execute(
      new CorrigirDadosIncidenteCommand(
        id,
        dto.title,
        dto.description,
        dto.fonteAlerta,
        dto.ativoAfetado,
        dto.analista,
      ),
    );
    return { id: incidentId };
  }

  @Post(':id/triar')
  @UseGuards(UsuarioAtualGuard)
  async triarIncidente(
    @Param('id') id: string,
    @Body() dto: AcaoIncidenteDto,
    @UsuarioAtual() usuario: Usuario,
  ): Promise<{ id: string }> {
    const incidentId = await this.triar.execute(
      new TriarIncidenteCommand(id, usuario, dto.justificativa),
    );
    return { id: incidentId };
  }

  @Post(':id/conter')
  @UseGuards(UsuarioAtualGuard)
  async conterIncidente(
    @Param('id') id: string,
    @Body() dto: AcaoIncidenteDto,
    @UsuarioAtual() usuario: Usuario,
  ): Promise<{ id: string }> {
    const incidentId = await this.conter.execute(
      new ConterIncidenteCommand(id, usuario, dto.justificativa),
    );
    return { id: incidentId };
  }

  @Post(':id/erradicar')
  @UseGuards(UsuarioAtualGuard)
  async erradicarIncidente(
    @Param('id') id: string,
    @Body() dto: AcaoIncidenteDto,
    @UsuarioAtual() usuario: Usuario,
  ): Promise<{ id: string }> {
    const incidentId = await this.erradicar.execute(
      new ErradicarIncidenteCommand(id, usuario, dto.justificativa),
    );
    return { id: incidentId };
  }

  @Post(':id/encerrar')
  @UseGuards(UsuarioAtualGuard)
  async encerrarIncidente(
    @Param('id') id: string,
    @Body() dto: AcaoIncidenteDto,
    @UsuarioAtual() usuario: Usuario,
  ): Promise<{ id: string }> {
    const incidentId = await this.encerrar.execute(
      new EncerrarIncidenteCommand(id, usuario, dto.justificativa),
    );
    return { id: incidentId };
  }

  @Post(':id/reclassificar')
  @UseGuards(UsuarioAtualGuard)
  async reclassificarIncidente(
    @Param('id') id: string,
    @Body() dto: ReclassificarDto,
    @UsuarioAtual() usuario: Usuario,
  ): Promise<{ id: string }> {
    const incidentId = await this.reclassificar.execute(
      new ReclassificarIncidenteCommand(id, dto.severidade, usuario, dto.justificativa),
    );
    return { id: incidentId };
  }

  @Post(':id/contencao')
  @UseGuards(UsuarioAtualGuard)
  async adicionarContencao(
    @Param('id') id: string,
    @Body() dto: ContencaoDto,
    @UsuarioAtual() usuario: Usuario,
  ): Promise<{ id: string }> {
    const contencaoId = await this.registrarContencao.execute(
      new RegistrarContencaoCommand(id, usuario, dto.descricao),
    );
    return { id: contencaoId };
  }

  @Put(':id/post-mortem')
  @UseGuards(UsuarioAtualGuard)
  async salvarPostMortem(
    @Param('id') id: string,
    @Body() dto: PostMortemDto,
    @UsuarioAtual() usuario: Usuario,
  ): Promise<{ id: string }> {
    const postMortemId = await this.registrarPostMortem.execute(
      new RegistrarPostMortemCommand(id, usuario, dto),
    );
    return { id: postMortemId };
  }

  // --- Queries (leitura): retornam Read Models ----------------------------

  @Get()
  findAll(): Promise<IncidentSummaryReadDto[]> {
    return this.listIncidentsSummary.execute(new ListIncidentsSummaryQuery());
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<IncidentReadDto> {
    return this.getIncidentById.execute(new GetIncidentByIdQuery(id));
  }

  @Get(':id/history')
  history(@Param('id') id: string): Promise<IncidentHistoryReadDto[]> {
    return this.getIncidentHistory.execute(new GetIncidentHistoryQuery(id));
  }

  @Get(':id/contencao')
  contencoes(@Param('id') id: string): Promise<ContencaoReadDto[]> {
    return this.listContencoes.execute(new ListContencoesQuery(id));
  }

  @Get(':id/post-mortem')
  postMortem(@Param('id') id: string): Promise<PostMortemReadDto> {
    return this.getPostMortem.execute(new GetPostMortemQuery(id));
  }
}
