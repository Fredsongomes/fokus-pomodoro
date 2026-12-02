-- Cada linha é um ciclo de foco concluído (o timer de "Foco" chegou a 00:00).
-- task_id é opcional: dá para focar sem escolher uma tarefa. Se a tarefa for removida,
-- a sessão continua contando no resumo do dia (ON DELETE SET NULL).
CREATE TABLE pomodoro_session (
    id               BIGSERIAL   PRIMARY KEY,
    task_id          BIGINT      REFERENCES task (id) ON DELETE SET NULL,
    duration_seconds INTEGER     NOT NULL CHECK (duration_seconds > 0),
    completed_at     TIMESTAMPTZ NOT NULL
);

-- O resumo do dia filtra por período; a contagem por tarefa agrupa por task_id.
CREATE INDEX idx_pomodoro_session_completed_at ON pomodoro_session (completed_at);
CREATE INDEX idx_pomodoro_session_task_id ON pomodoro_session (task_id);
