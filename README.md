# Fokus Pomodoro

Aplicação **Pomodoro full stack**: timer de foco e pausas, lista de tarefas e histórico das sessões de foco, com front-end em React e API em Java com Spring Boot.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end | React 19 (React Compiler), TypeScript, Vite, CSS Modules |
| Back-end | Java 25, Spring Boot 4, Spring Data JPA, Bean Validation, Flyway, OpenAPI |
| Banco de dados | PostgreSQL 16 |
| Qualidade | JUnit 5, Mockito, Testcontainers, Vitest, Testing Library, ESLint |
| Infraestrutura | Docker, Docker Compose, Nginx, GitHub Actions |

## Funcionalidades

- **Timer Pomodoro**: Foco (25 min), Descanso curto (5 min) e Descanso longo (15 min); em 00:00 o timer para, volta ao início e toca um aviso.
- **Tarefas**: criar, editar, concluir, remover, limpar as concluídas ou todas, com a mesma validação no front e na API.
- **Tarefa em andamento**: a tarefa escolhida recebe o próximo pomodoro.
- **Sessões de foco**: cada ciclo de foco concluído é salvo na API; a tela mostra os pomodoros de cada tarefa e o resumo do dia ("Hoje: N pomodoros · M min de foco").
- **Tema dinâmico e música lo-fi** opcional durante as sessões.
- **Erros tratados**: as mensagens da API (RFC 9457) aparecem na tela; com a API fora do ar, aviso e botão "Tentar novamente".

## Arquitetura

```mermaid
flowchart LR
    B[Navegador<br/>SPA React] -- "/api/*" --> P[Vite em dev<br/>ou Nginx no Docker]
    P -- "/api/*" --> A[API Spring Boot]
    A -- JDBC --> D[(PostgreSQL)]
```

O timer roda no navegador; a API guarda as tarefas e as sessões. Front e API ficam na **mesma origem** pelo proxy, sem CORS. O back-end é organizado por funcionalidade (`task`, `session`), cada uma com controller, service e repository; o banco é versionado pelo Flyway. No front, os componentes visuais ficam em `components/`, as chamadas HTTP em `services/` e o estado da tela em `hooks/` (`useTasks`, `useSessions`).

## Estrutura de diretórios

```
fokus-pomodoro/
├── backend/              API REST (Spring Boot) — detalhes em backend/README.md
├── frontend/             SPA (React) + Dockerfile e nginx.conf — detalhes em frontend/README.md
├── docker-compose.yml    PostgreSQL + API + front (Nginx)
└── .github/workflows/    CI do back-end e do front-end
```

## Como executar

### Pré-requisitos

- Docker Desktop aberto.
- Para desenvolver fora do Docker: JDK 25 e Node.js 22 ou mais novo.

### Configuração

```bash
cp .env.example .env          # no Windows (cmd): copy .env.example .env
```

Defina a senha do banco em `DB_PASSWORD`. Portas ocupadas? Troque `WEB_PORT`, `API_PORT` ou `DB_PORT` no `.env`.

### Execução

```bash
docker compose up --build
```

| Serviço | Endereço |
|---|---|
| Aplicação | http://localhost:3000 |
| API | http://localhost:8080/api |
| Documentação da API (Swagger UI) | http://localhost:8080/api/swagger-ui.html |

Para parar mantendo os dados: `docker compose down`. Para apagar o banco também: `docker compose down -v`.

### Desenvolvimento com recarga automática

```bash
docker compose up -d postgres api                # banco e API (ou a API pela IDE)
cd frontend && npm install && npm run dev        # interface em http://localhost:5173
```

O Vite repassa `/api` para a API. Para rodar a API fora do Docker, veja o [README do back-end](backend/README.md).

## Endpoints

Todas as rotas ficam sob `/api`; os contratos completos estão no Swagger UI.

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/tasks` | Lista as tarefas na ordem de criação (filtro opcional `?completed=true\|false`) |
| `GET` | `/tasks/{id}` | Busca uma tarefa |
| `POST` | `/tasks` | Cria uma tarefa (`201` com `Location`) |
| `PUT` | `/tasks/{id}` | Atualiza título e status |
| `DELETE` | `/tasks/{id}` | Remove uma tarefa |
| `DELETE` | `/tasks?completed=true` | Remove as tarefas concluídas |
| `DELETE` | `/tasks` | Remove todas as tarefas |
| `POST` | `/sessions` | Registra um ciclo de foco concluído (`taskId` opcional, `durationSeconds`) |
| `GET` | `/sessions/summary?date=&zone=` | Resumo de um dia no fuso informado: pomodoros e segundos de foco |

## Testes

```bash
cd backend && ./mvnw test        # 44 testes: unitários e de integração com PostgreSQL real (Testcontainers, Docker aberto)
cd frontend && npx vitest run    # 34 testes: cliente HTTP, services e a tela inteira contra uma API falsa em memória
```

O GitHub Actions roda as duas suítes a cada push e pull request.

## Autor

**Fredson Gomes** · [LinkedIn](https://www.linkedin.com/in/fredson-gomes-a8082a338/) · [GitHub](https://github.com/Fredsongomes)
