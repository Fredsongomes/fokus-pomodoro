<h1 align="center">Fokus Pomodoro</h1>

<p align="center">
  App Pomodoro full stack: timer de foco e pausas, tarefas e histórico de sessões de foco.<br/>
  Front-end em <strong>React</strong> + back-end em <strong>Java / Spring Boot</strong> + <strong>PostgreSQL</strong>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-25-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 25" />
  <img src="https://img.shields.io/badge/Spring_Boot-4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 4" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
</p>

---

## 📌 Sobre o projeto

O **Fokus** ajuda a manter o foco com a Técnica Pomodoro: ciclos de 25 minutos de foco intercalados com pausas. Você escolhe a tarefa em andamento, o timer roda no navegador e, a cada ciclo de foco concluído, a sessão é salva na API. Assim o app mostra quantos pomodoros cada tarefa recebeu e o total do dia.

## ✨ Funcionalidades

- **Timer Pomodoro**: Foco (25 min), Descanso curto (5 min) e Descanso longo (15 min); em 00:00 o timer para, volta ao início e toca um aviso
- **Tarefas**: criar, editar, concluir, remover, limpar concluídas ou todas, com validação igual no front e na API
- **Tarefa em andamento**: a tarefa escolhida recebe o próximo pomodoro
- **Sessões de foco**: cada ciclo de foco concluído é salvo; contador 🍅 por tarefa e resumo "Hoje: N pomodoros · M min de foco"
- **Erros tratados**: mensagens da API (RFC 9457) aparecem na tela; com a API fora do ar, aviso e botão "Tentar novamente"

## 🏗️ Como funciona

```
Navegador ──/api/...──▶ Vite (dev) ou Nginx (Docker) ──▶ Spring Boot ──▶ PostgreSQL
   React                    proxy: mesma origem, sem CORS     /api/tasks
   timer no navegador                                          /api/sessions
```

- **Front** (`frontend/`): React 19 + TypeScript + Vite. Componentes visuais em `components/`, chamadas HTTP em `services/`, estado da tela em `hooks/` (`useTasks`, `useSessions`).
- **Back** (`backend/`): Spring Boot 4, organizado por funcionalidade (`task/`, `session/`), cada uma com controller → service → repository. Banco versionado com Flyway; documentação no Swagger.

Cada parte tem um README com mais detalhes: **[backend/](backend/README.md)** (endpoints, erros, variáveis de ambiente) e **[frontend/](frontend/README.md)**.

## 🚀 Como rodar

### Tudo pelo Docker (recomendado)

Pré-requisito: [Docker](https://www.docker.com/).

```sh
cp .env.example .env    # defina a senha do banco em DB_PASSWORD
docker compose up --build
```

| O quê | Endereço |
| --- | --- |
| App | <http://localhost:3000> |
| API | <http://localhost:8080/api> |
| Swagger | <http://localhost:8080/api/swagger-ui.html> |

Para parar mantendo os dados: `docker compose down`. Para apagar o banco também: `docker compose down -v`. Portas ocupadas? Troque `WEB_PORT`, `API_PORT` ou `DB_PORT` no `.env`.

### Desenvolvimento (com hot reload)

1. Suba o banco e a API: `docker compose up -d postgres api` (ou rode a API pela IDE, veja [backend/README.md](backend/README.md)).
2. Rode o front:

```sh
cd frontend
npm install
npm run dev     # http://localhost:5173 (o proxy do Vite repassa /api para a API)
```

## ✅ Testes

| Parte | Comando | O que roda |
| --- | --- | --- |
| Back-end | `cd backend && ./mvnw test` | 44 testes: unitários (Mockito) e de integração contra PostgreSQL real (Testcontainers, precisa do Docker aberto) |
| Front-end | `cd frontend && npx vitest run` | 34 testes: cliente HTTP, services e a tela inteira contra uma API falsa em memória |

O **GitHub Actions** roda os dois a cada push e pull request (`.github/workflows/`).

## 📁 Estrutura

```
fokus-pomodoro/
├── backend/              # API Java / Spring Boot (README próprio)
├── frontend/             # App React (README próprio)
├── .github/workflows/    # CI do back e do front
├── docker-compose.yml    # Banco + API + front (Nginx)
└── .env.example
```

## 👤 Autor

Feito por **Fredson Gomes**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/fredson-gomes-a8082a338/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Fredsongomes)
