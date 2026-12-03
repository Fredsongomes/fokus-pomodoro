package br.com.alura.pomodoro.api.session;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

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
