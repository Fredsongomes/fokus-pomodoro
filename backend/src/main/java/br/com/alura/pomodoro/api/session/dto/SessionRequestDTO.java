package br.com.alura.pomodoro.api.session.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record SessionRequestDTO(

        Long taskId,

        @NotNull(message = "A duração é obrigatória")
        @Positive(message = "A duração deve ser maior que zero")
        @Max(value = 7200, message = "A duração deve ser de no máximo 2 horas")
        Integer durationSeconds
) {
}
