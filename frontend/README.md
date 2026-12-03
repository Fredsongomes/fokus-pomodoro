# Fokus Pomodoro — front-end

SPA em **React 19** com TypeScript, Vite e CSS Modules. No Docker é servida pelo Nginx (`nginx.conf`), que também repassa `/api` para a API. Visão geral e execução completa no [README principal](../README.md).

## Estrutura

```
src/
├── components/   Componentes visuais (cada um com index.tsx e *.module.css)
├── hooks/        useTasks (tarefas sincronizadas com a API) e useSessions (resumo do dia)
├── services/     api.ts (fetch centralizado e erros), taskService.ts e sessionService.ts
├── test/         fakeApi.ts: API em memória usada nos testes
├── utils/        alarm.ts: bipe de fim de ciclo (Web Audio)
├── App.tsx       Timer e ligação da tela com os hooks
└── main.tsx      Ponto de entrada
```

## Como executar

Pré-requisitos: Node.js 22 ou mais novo e a API rodando em `http://localhost:8080` (`docker compose up -d postgres api` na raiz).

```bash
npm install
npm run dev       # http://localhost:5173, com proxy de /api (vite.config.js)
```

Se a API estiver em outra porta, crie um `.env.local` com `VITE_API_PROXY_TARGET=http://localhost:<porta>`.

## Testes e scripts

```bash
npx vitest run     # testes (não precisam da API: usam src/test/fakeApi.ts)
npm run lint       # ESLint
npm run typecheck  # checagem de tipos
npm run build      # build de produção em dist/
```
