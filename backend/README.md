# Fokus Pomodoro — back-end

API REST das **tarefas** e das **sessões de foco**, consumida pelo front React em [`frontend/`](../frontend). Visão geral, endpoints e execução pelo Docker no [README principal](../README.md).

![Documentação Swagger da API](docs/swagger.png)

## Estrutura

Pacotes **por camada**:

```
src/main/java/br/com/alura/pomodoro/api/
├── config/       OpenAPI e Clock
├── controller/   Endpoints REST (tarefas, sessões e rota inicial)
├── dto/          Records de entrada e saída da API
├── exception/    Exceções e GlobalExceptionHandler (erros RFC 9457)
├── mapper/       Conversão entre entidade e DTO
├── model/        Entidades JPA (Task, PomodoroSession)
├── repository/   Repositories Spring Data e projeções das consultas
└── service/      Regras de negócio e contagem de pomodoros por tarefa
src/main/resources/
├── application.properties
└── db/migration/       Esquema do banco versionado (Flyway)
```

## Como executar fora do Docker

Pré-requisitos: JDK 25 e um PostgreSQL na porta 5432 com o banco `pomodoro` (ou só o do Docker: `docker compose up -d postgres` na raiz).

```bash
# Linux/macOS
DB_PASSWORD=sua-senha ./mvnw spring-boot:run

# Windows (PowerShell)
$env:DB_PASSWORD="sua-senha"; ./mvnw spring-boot:run
```

O Spring **não lê o arquivo `.env`**: fora do Docker, defina as variáveis no terminal ou na Run Configuration da IDE. As tabelas são criadas pelo Flyway na primeira execução; o Hibernate só valida o mapeamento (`ddl-auto=validate`).

| Variável | Descrição | Padrão |
|---|---|---|
| `DB_PASSWORD` | Senha do PostgreSQL | `postgres` |
| `DB_URL` | URL JDBC do banco | `jdbc:postgresql://localhost:5432/pomodoro` |
| `DB_USERNAME` | Usuário do banco | `postgres` |
| `SERVER_PORT` | Porta da API | `8080` |
| `SHOW_SQL` | Mostra o SQL gerado no console | `false` |

## Sessões de foco e fuso horário

O timer roda no navegador. Quando um ciclo de **Foco** chega a 00:00, o front registra a sessão:

```jsonc
// POST /api/sessions
{ "taskId": 1, "durationSeconds": 1500 }

// GET /api/sessions/summary?date=2026-12-02&zone=America/Sao_Paulo
{ "date": "2026-12-02", "focusSessions": 1, "focusSeconds": 1500 }
```

O front envia a data local e o fuso, e o servidor converte o dia num intervalo `[início, fim)` antes de consultar o banco (22h em São Paulo já é o dia seguinte em UTC). Se a tarefa for removida, as sessões dela continuam contando no resumo (`ON DELETE SET NULL`).

## Erros

Todo erro segue o formato RFC 9457 (`application/problem+json`):

```jsonc
// POST /api/tasks  { "title": "ab" }  →  400 Bad Request
{
  "status": 400,
  "title": "Requisição inválida",
  "detail": "um ou mais campos são inválidos",
  "instance": "/api/tasks",
  "errors": [{ "field": "title", "message": "O título deve ter entre 3 e 100 caracteres" }]
}
```

## Testes

```bash
./mvnw test
```

Precisa do Docker aberto: os testes de integração sobem um PostgreSQL descartável com Testcontainers e aplicam as migrations nele.

| Teste | O que valida |
|---|---|
| `TaskServiceTest` | Regras do service com o repository simulado (Mockito) |
| `TaskIntegrationTest` | O contrato HTTP de `/tasks` ponta a ponta: status, corpo, erros e o que ficou gravado |
| `SessionServiceTest` | Regras das sessões com relógio fixo |
| `SessionIntegrationTest` | `/sessions` ponta a ponta, contagem por tarefa e sessão mantida ao remover a tarefa |
| `PomodoroApiApplicationTests` | A aplicação sobe e as entidades batem com as tabelas criadas pelo Flyway |
