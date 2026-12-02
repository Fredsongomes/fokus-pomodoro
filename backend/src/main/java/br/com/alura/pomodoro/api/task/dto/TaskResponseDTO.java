package br.com.alura.pomodoro.api.task.dto;

/**
 * Tarefa como a API devolve.
 *
 * @param focusSessions quantos ciclos de foco já foram concluídos com esta tarefa selecionada
 */
public record TaskResponseDTO(Long id, String title, Boolean completed, long focusSessions) {
}
