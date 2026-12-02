package br.com.alura.pomodoro.api.session;

import br.com.alura.pomodoro.api.task.FocusSessionCounter;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.Map;
import java.util.stream.Collectors;

/** Implementação do contrato que o TaskService usa para mostrar quantos pomodoros cada tarefa recebeu. */
@Component
class RepositoryFocusSessionCounter implements FocusSessionCounter {

    private final PomodoroSessionRepository repository;

    RepositoryFocusSessionCounter(PomodoroSessionRepository repository) {
        this.repository = repository;
    }

    @Override
    public Map<Long, Long> countByTaskIds(Collection<Long> taskIds) {
        if (taskIds.isEmpty()) {
            return Map.of();
        }
        return repository.countByTaskIds(taskIds).stream()
                .collect(Collectors.toMap(TaskSessionCount::taskId, TaskSessionCount::sessions));
    }
}
