package br.com.alura.pomodoro.api.session.dto;

import java.time.Instant;

public record SessionResponseDTO(Long id, Long taskId, Integer durationSeconds, Instant completedAt) {
}
