package br.com.alura.pomodoro.api.mapper;

import br.com.alura.pomodoro.api.dto.TaskRequestDTO;
import br.com.alura.pomodoro.api.dto.TaskResponseDTO;
import br.com.alura.pomodoro.api.model.Task;
import org.springframework.stereotype.Component;

@Component
public class TaskMapper {

    public TaskResponseDTO toResponse(Task task, long focusSessions) {
        return new TaskResponseDTO(task.getId(), task.getTitle(), task.getCompleted(), focusSessions);
    }

    public Task toEntity(TaskRequestDTO dto) {
        return new Task(dto.title(), Boolean.TRUE.equals(dto.completed()));
    }
}
