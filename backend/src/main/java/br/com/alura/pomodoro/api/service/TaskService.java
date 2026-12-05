package br.com.alura.pomodoro.api.service;

import br.com.alura.pomodoro.api.dto.TaskRequestDTO;
import br.com.alura.pomodoro.api.dto.TaskResponseDTO;
import br.com.alura.pomodoro.api.exception.TaskNotFoundException;
import br.com.alura.pomodoro.api.mapper.TaskMapper;
import br.com.alura.pomodoro.api.model.Task;
import br.com.alura.pomodoro.api.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class TaskService {

    private static final Logger log = LoggerFactory.getLogger(TaskService.class);

    private final TaskRepository repository;
    private final TaskMapper mapper;
    private final FocusSessionCounter focusSessionCounter;

    public TaskService(TaskRepository repository, TaskMapper mapper, FocusSessionCounter focusSessionCounter) {
        this.repository = repository;
        this.mapper = mapper;
        this.focusSessionCounter = focusSessionCounter;
    }

    @Transactional(readOnly = true)
    public List<TaskResponseDTO> list(Boolean completed) {
        List<Task> tasks = completed == null
                ? repository.findAllByOrderByIdAsc()
                : repository.findByCompletedOrderByIdAsc(completed);

        Map<Long, Long> sessions = focusSessionCounter.countByTaskIds(tasks.stream().map(Task::getId).toList());
        return tasks.stream()
                .map(task -> mapper.toResponse(task, sessions.getOrDefault(task.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public TaskResponseDTO findById(Long id) {
        return toResponseWithSessions(findEntity(id));
    }

    @Transactional
    public TaskResponseDTO create(TaskRequestDTO data) {
        Task saved = repository.save(mapper.toEntity(data));
        log.info("Tarefa {} criada", saved.getId());
        return mapper.toResponse(saved, 0);
    }

    @Transactional
    public TaskResponseDTO update(Long id, TaskRequestDTO data) {
        Task task = findEntity(id);
        task.setTitle(data.title());
        task.setCompleted(Boolean.TRUE.equals(data.completed()));
        return toResponseWithSessions(task);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(findEntity(id));
        log.info("Tarefa {} removida", id);
    }

    @Transactional
    public void deleteAll(Boolean completed) {
        if (completed == null) {
            long total = repository.count();
            repository.deleteAllInBatch();
            log.info("{} tarefas removidas (todas)", total);
            return;
        }
        int removed = repository.deleteByCompleted(completed);
        log.info("{} tarefas removidas (completed={})", removed, completed);
    }

    @Transactional(readOnly = true)
    public void ensureExists(Long id) {
        if (!repository.existsById(id)) {
            throw new TaskNotFoundException(id);
        }
    }

    private TaskResponseDTO toResponseWithSessions(Task task) {
        long sessions = focusSessionCounter.countByTaskIds(List.of(task.getId())).getOrDefault(task.getId(), 0L);
        return mapper.toResponse(task, sessions);
    }

    private Task findEntity(Long id) {
        return repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
    }
}
