# Evidências de teste

Salve aqui as capturas de tela (PNG) com estes nomes. Elas dependem de o GlitchTip estar de pé (`infra/glitchtip`) e da DSN configurada no `soc-client/.env.local`.

| Arquivo | O que mostrar |
| ------- | ------------- |
| `01-error-tsx.png` | A tela do `error.tsx` ("Não foi possível carregar a fila de incidentes") depois do gatilho 1 em `/incidents/diagnostico`. Em `npm run dev`, feche o overlay do Next com `Esc` |
| `02-reset.png` | A tela recuperada depois de clicar em "Tentar novamente" |
| `03-global-error.png` | A tela do `global-error.tsx` depois de abrir `/incidents/diagnostico?crash=root` |
| `04-glitchtip-lista.png` | A lista de Issues do projeto no GlitchTip, com os erros dos 4 gatilhos |
| `05-glitchtip-stacktrace.png` | Um evento do servidor (ex.: `DatabaseConnectionError`) aberto, mostrando stacktrace, ambiente, release e tags |
| `06-glitchtip-client.png` | Um evento vindo do `error.tsx`, mostrando as tags `feature` e `boundary` e o `extra` (`pathname`) |

Dica: para um stacktrace legível, tire as capturas com `npm run dev` (ambiente `development`). Para mostrar o ambiente `production`, rode também `npm run build && npm start` e dispare um gatilho.
