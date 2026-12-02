package br.com.alura.pomodoro.api.session.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * Sessão de foco concluída, enviada pelo front quando o timer de "Foco" chega a 00:00.
 * O horário de conclusão é definido pelo servidor (não confiamos no relógio do navegador).
 */
public record SessionRequestDTO(

        // Opcional: dá para focar sem escolher uma tarefa.
        Long taskId,

        @NotNull(message = "A duração é obrigatória")
        @Positive(message = "A duração deve ser maior que zero")
        @Max(value = 7200, message = "A duração deve ser de no máximo 2 horas")
        Integer durationSeconds
) {
}
