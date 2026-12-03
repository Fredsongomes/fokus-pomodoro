<h1 align="center">Pomodoro API</h1>

<p align="center">
  Back-end do <strong>Fokus Pomodoro</strong>: API REST das tarefas e das sessões de foco consumida pelo front React em <a href="../frontend">frontend/</a>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-25-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 25" />
  <img src="https://img.shields.io/badge/Spring_Boot-4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 4" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger" />
  <img src="https://img.shields.io/badge/Maven-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white" alt="Maven" />
</p>

<p align="center">
  <img src="./docs/swagger.png" alt="Documentação Swagger da Pomodoro API" width="800" />
</p>

---

## 📌 Sobre o Projeto

A **Pomodoro API** é uma API REST para criar, listar, filtrar, atualizar e remover as tarefas que o usuário vai executar durante os ciclos de foco da Técnica Pomodoro.

Projeto desenvolvido durante meus estudos de Back-End com Java e Spring Boot na Alura, com foco em boas práticas de API REST: DTOs, validação de entrada, tratamento global de erros, status HTTP corretos e documentação com Swagger.

## ✨ Funcionalidades

- **CRUD de tarefas**: criar, listar, buscar por id, atualizar e remover
- **Filtro por status** de conclusão (`?completed=true|false`)
- **Validação** do título com mensagens de erro em português
- **Erros padronizados** no formato RFC 9457 (Problem Details)
- **Limpeza em massa**: remover as concluídas ou todas de uma vez
- **Sessões de foco**: registro de cada pomodoro concluído, contagem por tarefa e resumo do dia por fuso horário
- **Respostas HTTP semânticas**: `201` com header `Location`, `204` na remoção e `404` para tarefa inexistente
- **Documentação interativa** com Swagger / OpenAPI
- **Migrations com Flyway** e **testes de integração** com Testcontainers
- **Docker Compose** (na raiz) sobe o banco, a API e o front com um comando

## 🛠️ Tecnologias & Ferramentas

| Tecnologia | Descrição |
| --- | --- |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" width="20" /> **Java 25** | Linguagem (DTOs com `record`) |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg" width="20" /> **Spring Boot 4** | Spring Web MVC, Spring Data JPA e Bean Validation |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" width="20" /> **PostgreSQL 16** | Banco de dados relacional |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/swagger/swagger-original.svg" width="20" /> **springdoc-openapi** | Documentação Swagger UI |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" width="20" /> **Docker / Compose** | Containers da API e do banco |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/maven/maven-original.svg" width="20" /> **Maven** | Build e dependências (via Maven Wrapper) |

## 🚀 Como rodar

Este é o back-end do monorepo **Fokus Pomodoro**. O jeito mais simples de rodar é pela raiz do repositório (veja o [README principal](../README.md)).

### Opção 1: Docker (recomendado)

Na **raiz** do repositório:

```sh
cp .env.example .env    # defina a senha do banco em DB_PASSWORD
docker compose up --build
```

- API: <http://localhost:8080/api>
- Swagger: <http://localhost:8080/api/swagger-ui.html>

### Opção 2: local (IDE ou terminal)

Pré-requisitos: **Java 25** e um **PostgreSQL** na porta 5432 (instalado, com um banco `pomodoro`, ou só o do Docker: `docker compose up -d postgres` na raiz).

```sh
# Linux/macOS
DB_PASSWORD=sua-senha ./mvnw spring-boot:run

# Windows (PowerShell)
$env:DB_PASSWORD="sua-senha"; ./mvnw spring-boot:run
```

> O Spring **não lê o arquivo `.env`** sozinho. Fora do Docker, defina as variáveis no terminal ou na Run Configuration da IDE.

As tabelas são criadas pelo **Flyway** a partir de `src/main/resources/db/migration` na primeira vez que a API sobe. O Hibernate só confere se as entidades batem com elas (`ddl-auto=validate`).

### Variáveis de ambiente

| Variável | Descrição | Padrão |
| --- | --- | --- |
| `DB_PASSWORD` | Senha do Postgres (obrigatória no Docker) | `postgres` (local) |
| `DB_URL` | URL JDBC do banco | `jdbc:postgresql://localhost:5432/pomodoro` |
| `DB_USERNAME` | Usuário do banco | `postgres` |
| `SERVER_PORT` | Porta da API | `8080` |
| `SHOW_SQL` | Mostra o SQL gerado no console | `false` |

### Testes

```sh
./mvnw test
```

Precisa do **Docker aberto**: os testes de integração sobem um PostgreSQL descartável com **Testcontainers** e aplicam as migrations nele, então validam o mesmo banco usado em produção. Não é preciso ter Postgres instalado.

| Teste | O que valida |
| --- | --- |
| `TaskServiceTest` | Regras do service com o repository simulado (Mockito), sem banco |
| `TaskIntegrationTest` | O contrato HTTP de `/tasks` ponta a ponta: status, corpo, erros e o que ficou gravado |
| `SessionServiceTest` | Regras das sessões com relógio fixo (o caso das 22h30 em São Paulo) |
| `SessionIntegrationTest` | `/sessions` ponta a ponta, contagem por tarefa e sessão mantida ao remover a tarefa |
| `PomodoroApiApplicationTests` | A aplicação sobe: Flyway cria as tabelas e as entidades batem com elas |

## 📚 Endpoints

Todas as rotas ficam sob `/api` (ex.: `http://localhost:8080/api/tasks`). A documentação testável está no **Swagger** (`/api/swagger-ui.html`).

| Método | Rota | Descrição | Sucesso |
| --- | --- | --- | --- |
| `GET` | `/tasks` | Lista as tarefas na ordem de criação (filtro opcional `?completed=true\|false`) | `200` |
| `GET` | `/tasks/{id}` | Busca uma tarefa por id | `200` / `404` |
| `POST` | `/tasks` | Cria uma tarefa | `201` + `Location` |
| `PUT` | `/tasks/{id}` | Atualiza título e status | `200` / `404` |
| `DELETE` | `/tasks/{id}` | Remove uma tarefa | `204` / `404` |
| `DELETE` | `/tasks?completed=true` | Remove as tarefas concluídas | `204` |
| `DELETE` | `/tasks` | Remove todas as tarefas | `204` |
| `POST` | `/sessions` | Registra um ciclo de foco concluído (`taskId` opcional, `durationSeconds`) | `201` / `404` |
| `GET` | `/sessions/summary?date=&zone=` | Resumo de um dia no fuso informado: pomodoros e segundos de foco | `200` / `400` |

### Exemplo

```jsonc
// POST /api/tasks
{ "title": "Estudar Spring Boot", "completed": false }

// 201 Created  (Location: /api/tasks/1)
{ "id": 1, "title": "Estudar Spring Boot", "completed": false, "focusSessions": 0 }
```

O campo `completed` é opcional; quando não é enviado, vale `false`. O `PUT` substitui a tarefa inteira. `focusSessions` (só na resposta) diz quantos pomodoros de foco a tarefa já recebeu.

### Sessões de foco

O timer roda no navegador. Quando um ciclo de **Foco** chega a 00:00, o front registra a sessão:

```jsonc
// POST /api/sessions
{ "taskId": 1, "durationSeconds": 1500 }

// 201 Created  (o horário é definido pelo servidor)
{ "id": 1, "taskId": 1, "durationSeconds": 1500, "completedAt": "2026-12-03T00:59:53Z" }

// GET /api/sessions/summary?date=2026-12-02&zone=America/Sao_Paulo
{ "date": "2026-12-02", "focusSessions": 1, "focusSeconds": 1500 }
```

O **fuso horário** importa: 22h em São Paulo já é o dia seguinte em UTC. Por isso o front envia a data local e o fuso, e o servidor converte o dia num intervalo `[início, fim)` antes de consultar o banco. Se a tarefa for removida, as sessões dela continuam contando no resumo (`ON DELETE SET NULL`).

### Erros (RFC 9457 – Problem Details)

Todo erro tem o mesmo formato (`application/problem+json`), então o front trata qualquer falha do mesmo jeito:

```jsonc
// POST /api/tasks  { "title": "ab" }  →  400 Bad Request
{
  "status": 400,
  "title": "Requisição inválida",
  "detail": "um ou mais campos são inválidos",
  "instance": "/api/tasks",
  "errors": [{ "field": "title", "message": "O título deve ter entre 3 e 100 caracteres" }]
}

// GET /api/tasks/999  →  404 Not Found
{ "status": 404, "title": "Não encontrado", "detail": "tarefa 999 não encontrada", "instance": "/api/tasks/999" }
```

## 📁 Estrutura de Pastas

Pacotes **por funcionalidade**: tudo o que é de tarefas fica junto em `task/`.

```
backend/
├── src/main/java/br/com/alura/pomodoro/api/
│   ├── task/                 # Funcionalidade "tarefas"
│   │   ├── dto/              # Records de entrada e saída (contrato da API)
│   │   ├── Task.java         # Entidade JPA
│   │   ├── TaskController    # HTTP: rotas, status e headers
│   │   ├── TaskService       # Regras de negócio e transações
│   │   ├── TaskRepository    # Acesso a dados (Spring Data JPA)
│   │   ├── TaskMapper        # Entidade <-> DTO
│   │   ├── TaskNotFoundException
│   │   └── FocusSessionCounter # contrato: quantos pomodoros cada tarefa recebeu
│   ├── session/              # Funcionalidade "sessões de foco" (mesma organização de task/)
│   │   ├── PomodoroSession, SessionController, SessionService, PomodoroSessionRepository
│   │   └── RepositoryFocusSessionCounter  # implementa o FocusSessionCounter de task/
│   ├── shared/exception/     # GlobalExceptionHandler (erros RFC 9457)
│   ├── config/               # OpenAPI, Clock e rota inicial
│   └── PomodoroApiApplication.java
├── src/main/resources/
│   ├── application.properties
│   └── db/migration/         # Esquema do banco versionado (Flyway)
├── src/test/                 # Testes unitários e de integração (Testcontainers)
├── Dockerfile
└── pom.xml
```

## 👤 Autor

Feito por **Fredson Gomes**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/fredson-gomes-a8082a338/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Fredsongomes)
