package br.com.alura.pomodoro.api.session.dto;

import java.time.LocalDate;

/** Resumo de um dia: quantos pomodoros de foco foram concluídos e quantos segundos isso soma. */
public record SessionSummaryDTO(LocalDate date, long focusSessions, long focusSeconds) {
}
