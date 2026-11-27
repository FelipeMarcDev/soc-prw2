# SOC · Gestão de Incidentes de Segurança da Informação

Fluxo: **Alerta → Qualificação da Ameaça → Contenção Temporária → Erradicação → Pós-Morte**

Stack: NestJS + Prisma + PostgreSQL (backend) · Next.js 15 (App Router) + Tailwind (frontend) · GlitchTip (observabilidade de erros).

## Portas usadas (sem conflito)

| Porta | Serviço                           |
| ----- | --------------------------------- |
| 3000  | Frontend Next.js                  |
| 8000  | API do SOC (NestJS)               |
| 5432  | PostgreSQL do SOC                 |
| 8001  | **GlitchTip** (painel e ingestão) |

O PostgreSQL e o Redis do GlitchTip **não** são publicados no host. O GlitchTip fica na 8001 porque a 8000 já é da API do SOC.

---

## 1. Como rodar o SOC

### Banco

```bash
docker compose up -d db
```

### Backend

```bash
cd soc-server
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

> As migrations criam, além das tabelas, os **triggers de imutabilidade**: `20261113223733_immutability_logs` cria `historico_status`, `post_mortems` e `acoes_contencao` e instala o trigger que bloqueia `UPDATE`, `DELETE` e `TRUNCATE` nas duas tabelas de log. O Prisma não modela triggers: o SQL do trigger fica escrito dentro do `migration.sql`, e `migrate deploy` o aplica. Ao regenerar essa migration, o trigger precisa ser colado de novo no fim do arquivo.

Na subida, o backend cria 3 usuários de demonstração (não há login: o usuário vem no header `X-User-Id`):

| Usuário | `X-User-Id`   | Papel       |
| ------- | ------------- | ----------- |
| Maria   | `maria-n1`    | Analista N1 |
| João    | `joao-n2`     | Analista N2 |
| Ana     | `ana-gestora` | Gestor SOC  |

### Frontend

```bash
cd soc-client
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend em **http://localhost:3000**. Sem DSN no `.env.local` o SDK de erros fica desligado e a aplicação roda normalmente.

---

## 2. Observabilidade com GlitchTip

O frontend usa o SDK oficial `@sentry/nextjs` (o GlitchTip é compatível com a API do Sentry) e envia os erros para uma instância local do GlitchTip.

### 2.1 Subir o GlitchTip (WSL/Linux)

```bash
cd infra/glitchtip

# Sobe os serviços
docker compose up -d

# Executa as migrations do banco de dados
docker compose exec web python manage.py migrate

# Verifica o estado dos serviços
docker compose ps
```

Serviços: PostgreSQL, Redis (Valkey, compatível com o protocolo do Redis), Web e Worker.

O comando `migrate` aplica as migrations pendentes e cria as tabelas necessárias no banco de dados do GlitchTip. Ele pode ser executado novamente sem reaplicar migrations já concluídas.

Aguarde o serviço `web` apresentar o estado `healthy` antes de acessar o painel.

Para conferir as migrations aplicadas:

```bash
docker compose exec web python manage.py showmigrations
```

Para trocar a chave secreta:

```bash
GLITCHTIP_SECRET_KEY=$(openssl rand -hex 32) docker compose up -d
```

### 2.2 Criar conta, organização e projeto

1. Abra **http://localhost:8001** e registre a conta de administrador.
2. Crie uma **organização**.
3. Crie um **projeto** com a plataforma **JavaScript / Next.js**.
4. Copie a **DSN** (ex.: `http://CHAVE@localhost:8001/1`).

### 2.3 Configurar o frontend

Em `soc-client/.env.local`:

```env
NEXT_PUBLIC_SENTRY_DSN=http://CHAVE@localhost:8001/1
SENTRY_DSN=http://CHAVE@localhost:8001/1
NEXT_PUBLIC_SENTRY_ENVIRONMENT=development
NEXT_PUBLIC_APP_RELEASE=soc-client@0.1.0
NEXT_PUBLIC_ENABLE_FAULT_INJECTION=true
```

Reinicie o `npm run dev` (variáveis `NEXT_PUBLIC_*` são lidas na subida). Se o Next rodar dentro de um container, troque `localhost` por `host.docker.internal` na DSN do servidor.

### 2.4 O que foi implementado

| Arquivo                                                                       | Função                                                                                                                                                         |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sentry.client.config.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts` | Inicializam o SDK em cada runtime (ambiente, release e tags)                                                                                                   |
| `src/instrumentation.ts`                                                      | Carrega a config do servidor e exporta `onRequestError`, que captura erros de Server Components, Server Actions e route handlers                               |
| `next.config.ts`                                                              | `withSentryConfig`                                                                                                                                             |
| `src/app/incidents/error.tsx`                                                 | **Error boundary da feature**: `captureException` num `useEffect`, mensagem contextualizada ao SOC e botão "Tentar novamente" (`reset()` + `router.refresh()`) |
| `src/app/global-error.tsx`                                                    | **Error boundary raiz**: com `<html>` e `<body>`, `captureException` com nível `fatal` e estilos inline (o CSS global não carrega quando o layout raiz cai)    |
| `src/app/incidents/diagnostico/`                                              | **Painel de testes** com gatilhos de falha                                                                                                                     |

### 2.5 Painel de testes

Abra **http://localhost:3000/incidents/diagnostico**:

| #   | Gatilho                                  | O que acontece                                                               | Onde é tratado                                      |
| --- | ---------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------- |
| 1   | Forçar erro no client                    | `throw new Error("Falha ao processar formulário no client")` na renderização | `error.tsx` + `reset()` recupera a tela             |
| 2   | Simular queda do banco / fetch com falha | Server Component lança exceção antes de renderizar                           | `onRequestError` (servidor) + `error.tsx` (cliente) |
| 3   | Forçar falha na Server Action            | A ação do servidor lança exceção ao gravar                                   | `onRequestError` + `error.tsx`                      |
| 4   | Quebrar o layout raiz                    | Erro dentro de `app/layout.tsx` (via `?crash=root`)                          | `global-error.tsx`                                  |

### 2.6 O que aparece no GlitchTip

- **Eventos do servidor** (gatilhos 2 e 3): mensagem e tipo reais (`DatabaseConnectionError`, `TypeError: fetch failed`), stacktrace, URL, ambiente, release e tags `app=soc-client`, `runtime=server`.
- **Eventos do navegador** (`error.tsx` / `global-error.tsx`): tags `feature`, `boundary` e `digest`, e `extra` com `pathname` e contexto do SOC.
- Um erro de Server Component gera **dois eventos**: o do servidor (mensagem completa) e o do navegador (mensagem genérica do Next em produção). Os dois têm a mesma tag `digest` para correlação.

### 2.7 Ambiente e stacktrace

- `environment` vem de `NODE_ENV`: `development` com `npm run dev` e `production` com `npm run build && npm start`. Pode ser sobrescrito por `NEXT_PUBLIC_SENTRY_ENVIRONMENT`.
- **Em desenvolvimento** o stacktrace é legível (nomes de função e linhas do código-fonte). **Em produção** ele sai minificado, porque o upload de source maps para o GlitchTip não está configurado. Para as evidências de stacktrace, use o modo desenvolvimento.
- No modo `npm run dev` o overlay de erros do Next cobre a tela de erro: feche-o (`Esc`) para ver o `error.tsx`. Em `npm run build && npm start` ele não aparece.

### 2.8 Evidências

Veja `docs/evidencias/README.md` para a lista de capturas.

---

## 3. Regras de negócio do SOC

**Máquina de estados.** O status só muda por ações: `triar` (ALERTA→QUALIFICACAO), `conter` (→CONTENCAO), `erradicar` (→ERRADICACAO), `encerrar` (→POS_MORTEM). `PUT /incidents/:id` altera só campos descritivos: `status` e `severidade` enviados no body são descartados.

**Severidade e SLA.** P1=`CRITICA`, P2=`ALTA`, P3=`MEDIA`, P4=`BAIXA`. Prazo para encerrar, contado desde a abertura: P1 4h · P2 8h · P3 24h · P4 72h. O SLA é calculado na leitura (sem cron): `NO_PRAZO`, `EM_RISCO` (resta 25% ou menos, aviso ao gestor), `ESTOURADO` (escalonado ao gestor), `CUMPRIDO` ou `VIOLADO`.

**Permissões (papel mínimo).** Hierarquia: Gestor > N2 > N1.

| Ação                  | P3/P4 | P1/P2      |
| --------------------- | ----- | ---------- |
| `triar`               | N1    | N1         |
| `conter`, `erradicar` | N2    | N2         |
| `encerrar`            | N2    | **Gestor** |
| `reclassificar`       | N2    | **Gestor** |

**Guardas.** `erradicar` exige ao menos uma ação de contenção registrada. `encerrar` P1/P2 exige post-mortem preenchido.

**Reclassificar.** Troca a severidade e recalcula o SLA, mas o relógio continua contando desde a abertura. A permissão é medida pela severidade **atual**: rebaixar P1/P2 exige gestor.

**Logs imutáveis.** `acoes_contencao` e `historico_status` têm trigger no banco que bloqueia `UPDATE`, `DELETE` e `TRUNCATE`. Toda ação grava no histórico, na mesma transação, o estado anterior e o novo, o autor, a justificativa e a data. Concorrência: o `UPDATE` só ocorre se o status ainda for o lido.

**Autenticação simulada.** O usuário vem do header `X-User-Id`; qualquer cliente pode se passar por qualquer usuário. Em produção seria JWT ou sessão.

### Respostas das ações

| Código | Quando                                     |
| ------ | ------------------------------------------ |
| 200    | Ação executada                             |
| 400    | Justificativa ausente ou só com espaços    |
| 401    | `X-User-Id` ausente ou usuário inexistente |
| 403    | Papel sem permissão                        |
| 404    | Incidente não encontrado                   |
| 422    | Transição inválida ou guarda não atendida  |

### Endpoints

| Método     | Rota                                                      | Descrição                                                   |
| ---------- | --------------------------------------------------------- | ----------------------------------------------------------- |
| GET / POST | `/incidents`                                              | Listar (com `sla`) / criar                                  |
| GET / PUT  | `/incidents/:id`                                          | Buscar / alterar campos descritivos                         |
| POST       | `/incidents/:id/triar \| conter \| erradicar \| encerrar` | Ações (exigem `X-User-Id` e `{ "justificativa": "..." }`)   |
| POST       | `/incidents/:id/reclassificar`                            | `{ "severidade", "justificativa" }`                         |
| GET / POST | `/incidents/:id/contencao`                                | Listar / registrar ação de contenção (N2+, etapa CONTENCAO) |
| GET / PUT  | `/incidents/:id/post-mortem`                              | Consultar / registrar (N2+, etapa ERRADICACAO)              |
| GET        | `/incidents/:id/history`                                  | Audit log                                                   |
| GET        | `/users`                                                  | Usuários de demonstração                                    |

## 4. Arquitetura do backend

Clean Architecture: `domain` (entidade, máquina de estados, permissões, SLA, erros) ← `application` (casos de uso) ← `infrastructure` (Prisma) e `presentation` (controllers, DTOs). O módulo `users` guarda usuários, papéis e o guard do `X-User-Id`.

## 5. Uso de IA

Consultas, prompts, respostas e críticas em [`docs/ai-decisions.md`](docs/ai-decisions.md).
