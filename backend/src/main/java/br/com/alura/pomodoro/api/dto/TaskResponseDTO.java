package br.com.alura.pomodoro.api.dto;

public record TaskResponseDTO(Long id, String title, Boolean completed, long focusSessions) {
}
