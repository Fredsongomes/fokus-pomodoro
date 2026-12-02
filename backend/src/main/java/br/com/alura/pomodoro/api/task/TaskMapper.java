package br.com.alura.pomodoro.api.task;

import br.com.alura.pomodoro.api.task.dto.TaskRequestDTO;
import br.com.alura.pomodoro.api.task.dto.TaskResponseDTO;
import org.springframework.stereotype.Component;

/** Converte entre a entidade (banco) e os DTOs (contrato da API). */
@Component
public class TaskMapper {

    public TaskResponseDTO toResponse(Task task, long focusSessions) {
        return new TaskResponseDTO(task.getId(), task.getTitle(), task.getCompleted(), focusSessions);
    }

    // "completed" é opcional na requisição: ausente vale false.
    public Task toEntity(TaskRequestDTO dto) {
        return new Task(dto.title(), Boolean.TRUE.equals(dto.completed()));
    }
}
