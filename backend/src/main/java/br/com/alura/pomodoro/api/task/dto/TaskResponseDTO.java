package br.com.alura.pomodoro.api.task.dto;

public record TaskResponseDTO(Long id, String title, Boolean completed, long focusSessions) {
}
