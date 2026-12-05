package br.com.alura.pomodoro.api.dto;

import java.time.LocalDate;

public record SessionSummaryDTO(LocalDate date, long focusSessions, long focusSeconds) {
}
