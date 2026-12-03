<h1 align="center">⏱️ Fokus</h1>

<p align="center">
  Um app de produtividade baseado na Técnica Pomodoro, com timer de foco, pausas e lista de tarefas.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/CSS_Modules-000000?style=for-the-badge&logo=cssmodules&logoColor=white" alt="CSS Modules" />
  <img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint" />
</p>

---

## 📌 Sobre o Projeto

O **Fokus** é uma aplicação web que ajuda a manter a concentração usando a **Técnica Pomodoro**: ciclos de foco de 25 minutos intercalados com pausas curtas (5 min) e longas (15 min). Além do timer, o app traz uma lista de tarefas integrada, para que você saiba exatamente no que trabalhar em cada ciclo, e uma trilha lo-fi opcional para ajudar na imersão.

O projeto resolve um problema comum: a dificuldade de manter o foco e organizar o dia sem alternar entre vários apps. Tudo fica em uma única tela, simples e responsiva, e as tarefas são salvas na API Java (PostgreSQL), então continuam lá ao recarregar ou trocar de navegador.

## ✨ Funcionalidades Principais

- **Timer Pomodoro** com três modos: Foco (25 min), Descanso curto (5 min) e Descanso longo (15 min)
- **Iniciar / pausar** o timer a qualquer momento; em 00:00 ele para, volta ao tempo do modo e toca um aviso
- **Tarefa em andamento**: clique no título de uma tarefa para escolher quem recebe o próximo pomodoro
- **Sessões de foco salvas na API**: cada ciclo de Foco concluído é registrado, com contador 🍅 por tarefa e o resumo "Hoje: N pomodoros · M min de foco"
- **Tema e banner dinâmicos**: cores, imagem e mensagem mudam conforme o modo ativo
- **Música lo-fi** opcional durante as sessões
- **Lista de tarefas (CRUD)**: adicionar, editar, excluir e marcar como concluída
- **Ações em massa**: limpar tarefas concluídas ou todas as tarefas
- **Tarefas salvas na API** Java/Spring (`/api/tasks`), com mensagens de erro e de carregamento na tela

## 🛠️ Tecnologias & Ferramentas

| Tecnologia | Descrição |
| --- | --- |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" width="20" /> **React 19** | Biblioteca de UI (`useActionState`, `<Activity />`) |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" width="20" /> **TypeScript** | Tipagem estática |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg" width="20" /> **Vite** | Build tool e servidor de desenvolvimento |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" width="20" /> **CSS Modules** | Estilos com escopo por componente |
| ⚛️ **React Compiler** | Memoização automática via `babel-plugin-react-compiler` |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/eslint/eslint-original.svg" width="20" /> **ESLint** | Padronização e qualidade de código |

## 🚀 Como rodar

Este é o front-end do monorepo **Fokus Pomodoro**. No Docker ele é servido por um Nginx (`Dockerfile` + `nginx.conf`), que também repassa `/api` para a API. As tarefas ficam na API Java (pasta [`backend/`](../backend)), então **suba a API primeiro** (veja o [README principal](../README.md)).

### Pré-requisitos

- [Node.js](https://nodejs.org/) **20.19+** ou **22.12+**
- A API rodando (por padrão em `http://localhost:8080`)

### Passo a passo

```sh
cd frontend
npm install
npm run dev
```

A aplicação fica em `http://localhost:5173`.

### Como o front fala com a API

O navegador chama **`/api/...` na própria origem** (`localhost:5173/api/tasks`), e o **proxy do Vite** (`vite.config.js` → `server.proxy`) repassa para a API Java. Como para o navegador é tudo a mesma origem, **não é preciso CORS**.

Se a API estiver em outra porta (ex.: subiu o Docker com `API_PORT=8081`), crie um `.env.local`:

```sh
VITE_API_PROXY_TARGET=http://localhost:8081
```

### Testes

```sh
npm test           # Vitest em modo watch
npx vitest run     # roda uma vez (como no CI)
```

Os testes **não precisam da API rodando**: `src/test/fakeApi.ts` substitui o `fetch` por uma API em memória que responde com as mesmas rotas, status e formato de erro do back-end.

| Arquivo | O que valida |
| --- | --- |
| `services/api.test.ts` | O cliente HTTP: URL `/api`, JSON, 204, erro RFC 9457 → mensagem, API fora do ar |
| `services/taskService.test.ts` | Cada função chama o endpoint certo, com o método e o corpo esperados |
| `services/sessionService.test.ts` | `POST /api/sessions` e o resumo de hoje com a data local e o fuso do navegador |
| `App.test.tsx` | A tela inteira: carregar, criar, editar, concluir, deletar, limpar, erro de validação e API fora do ar |
| `App.sessions.test.tsx` | Tarefa em andamento e fim do ciclo (relógio simulado): reseta o timer, registra a sessão, atualiza os contadores; pausa não registra |

### Outros scripts

```sh
npm run build      # Checa os tipos e gera o build de produção em /dist
npm run preview    # Serve o build de produção localmente
npm run lint       # Executa o ESLint
npm run typecheck  # Checagem de tipos sem emitir arquivos
```

## 📁 Estrutura de Pastas

```
frontend/
├── public/
│   ├── sounds/              # Trilha lo-fi
│   └── mode-*.png           # Imagens de cada modo do timer
├── src/
│   ├── components/          # Componentes visuais (cada um com index.tsx + *.module.css)
│   │   ├── Alert/           # Mensagem de erro/carregando acima da lista
│   │   ├── TaskForm/        # Formulário de criação/edição (mostra o erro da API)
│   │   └── ...
│   ├── hooks/
│   │   ├── useTasks.ts      # Estado das tarefas sincronizado com a API
│   │   └── useSessions.ts   # Resumo do dia e registro de cada pomodoro concluído
│   ├── services/
│   │   ├── api.ts           # fetch centralizado: /api, JSON e erros (ApiError)
│   │   ├── taskService.ts   # Uma função por endpoint de /api/tasks
│   │   └── sessionService.ts # POST /api/sessions e o resumo do dia
│   ├── test/fakeApi.ts      # API em memória para os testes
│   ├── utils/alarm.ts       # Bipe de fim de ciclo (Web Audio, sem arquivo)
│   ├── App.tsx              # Componente raiz: timer e ligação da tela com o useTasks
│   ├── types.ts             # Tipos compartilhados (FokusMode, Task)
│   └── main.tsx             # Ponto de entrada da aplicação
├── index.html
├── vite.config.js           # Proxy /api e configuração do Vitest
└── tsconfig.json
```

## 👤 Autor

Feito por **Fredson Gomes**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/fredson-gomes-a8082a338/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Fredsongomes)
