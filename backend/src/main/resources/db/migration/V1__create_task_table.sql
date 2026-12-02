-- Tarefas executadas durante os ciclos de foco.
-- O esquema do banco é versionado aqui (Flyway): cada mudança futura vira um novo arquivo V2__..., V3__...
-- e nunca se edita uma migration que já rodou.
CREATE TABLE task (
    id        BIGSERIAL    PRIMARY KEY,
    title     VARCHAR(100) NOT NULL,
    completed BOOLEAN      NOT NULL DEFAULT FALSE
);

-- Acelera o filtro ?completed= e a remoção das concluídas.
CREATE INDEX idx_task_completed ON task (completed);
