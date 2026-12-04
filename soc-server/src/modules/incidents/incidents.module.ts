import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { UsersModule } from '../users/users.module';
import { ConterIncidenteHandler } from './commands/conter-incidente.handler';
import { CorrigirDadosIncidenteHandler } from './commands/corrigir-dados-incidente.handler';
import { CriarIncidenteHandler } from './commands/criar-incidente.handler';
import { EncerrarIncidenteHandler } from './commands/encerrar-incidente.handler';
import { ErradicarIncidenteHandler } from './commands/erradicar-incidente.handler';
import { ReclassificarIncidenteHandler } from './commands/reclassificar-incidente.handler';
import { RegistrarContencaoHandler } from './commands/registrar-contencao.handler';
import { RegistrarPostMortemHandler } from './commands/registrar-post-mortem.handler';
import { TriarIncidenteHandler } from './commands/triar-incidente.handler';
import { IncidentsController } from './controllers/incidents.controller';
import { DomainExceptionFilter } from './controllers/domain-exception.filter';
import { IncidentReadRepository } from './domain/repositories/incident-read.repository';
import { IncidentWriteRepository } from './domain/repositories/incident-write.repository';
import { PrismaIncidentReadRepository } from './infrastructure/read-model/prisma-incident-read.repository';
import { PrismaIncidentWriteRepository } from './infrastructure/repositories/prisma-incident-write.repository';
import { GetIncidentByIdHandler } from './queries/get-incident-by-id.handler';
import { GetIncidentHistoryHandler } from './queries/get-incident-history.handler';
import { GetPostMortemHandler } from './queries/get-post-mortem.handler';
import { ListContencoesHandler } from './queries/list-contencoes.handler';
import { ListIncidentsSummaryHandler } from './queries/list-incidents-summary.handler';

/**
 * Módulo de incidentes em CQRS.
 *
 * Escrita e leitura são portas separadas: os command handlers só conhecem
 * `IncidentWriteRepository` (mutações + carga do agregado para validar
 * invariantes) e os query handlers só conhecem `IncidentReadRepository`
 * (projeções otimizadas). Não há mais `application/use-cases` misturando
 * os dois lados, nem `IncidentRepository` único.
 */
@Module({
  imports: [UsersModule],
  controllers: [IncidentsController],
  providers: [
    // Inversão de dependência: o domínio conhece só as portas, o Nest
    // injeta os adaptadores Prisma (um para escrita, outro para leitura).
    { provide: IncidentWriteRepository, useClass: PrismaIncidentWriteRepository },
    { provide: IncidentReadRepository, useClass: PrismaIncidentReadRepository },
    { provide: APP_FILTER, useClass: DomainExceptionFilter },
    // Commands (escrita)
    CriarIncidenteHandler,
    CorrigirDadosIncidenteHandler,
    TriarIncidenteHandler,
    ConterIncidenteHandler,
    ErradicarIncidenteHandler,
    EncerrarIncidenteHandler,
    ReclassificarIncidenteHandler,
    RegistrarContencaoHandler,
    RegistrarPostMortemHandler,
    // Queries (leitura)
    GetIncidentByIdHandler,
    ListIncidentsSummaryHandler,
    GetIncidentHistoryHandler,
    ListContencoesHandler,
    GetPostMortemHandler,
  ],
})
export class IncidentsModule {}
