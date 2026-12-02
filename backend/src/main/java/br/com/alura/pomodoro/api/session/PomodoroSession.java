package br.com.alura.pomodoro.api.session;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Um ciclo de foco concluído. O timer roda no navegador; quando o "Foco" chega a 00:00,
 * o front registra a sessão aqui (POST /sessions).
 * <p>
 * Guarda só o id da tarefa (e não a entidade Task): a funcionalidade de sessões não precisa
 * carregar tarefas, e a chave estrangeira no banco (V2__...) garante que o id existe.
 */
@Entity
@Table(name = "pomodoro_session")
public class PomodoroSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "task_id")
    private Long taskId;

    @Column(name = "duration_seconds", nullable = false)
    private Integer durationSeconds;

    @Column(name = "completed_at", nullable = false)
    private Instant completedAt;

    protected PomodoroSession() {
        // exigido pelo JPA
    }

    public PomodoroSession(Long taskId, Integer durationSeconds, Instant completedAt) {
        this.taskId = taskId;
        this.durationSeconds = durationSeconds;
        this.completedAt = completedAt;
    }

    public Long getId() {
        return id;
    }

    public Long getTaskId() {
        return taskId;
    }

    public Integer getDurationSeconds() {
        return durationSeconds;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }
}
