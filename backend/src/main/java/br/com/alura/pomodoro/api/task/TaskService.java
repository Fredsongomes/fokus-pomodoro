package br.com.alura.pomodoro.api.task;

import br.com.alura.pomodoro.api.task.dto.TaskRequestDTO;
import br.com.alura.pomodoro.api.task.dto.TaskResponseDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Regras de negócio das tarefas. O controller só cuida de HTTP (rotas, status, headers);
 * tudo o que decide "o que acontece com os dados" fica aqui.
 */
@Service
public class TaskService {

    private static final Logger log = LoggerFactory.getLogger(TaskService.class);

    private final TaskRepository repository;
    private final TaskMapper mapper;

    public TaskService(TaskRepository repository, TaskMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<TaskResponseDTO> list(Boolean completed) {
        List<Task> tasks = completed == null
                ? repository.findAllByOrderByIdAsc()
                : repository.findByCompletedOrderByIdAsc(completed);
        return tasks.stream().map(mapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public TaskResponseDTO findById(Long id) {
        return mapper.toResponse(findEntity(id));
    }

    @Transactional
    public TaskResponseDTO create(TaskRequestDTO data) {
        Task saved = repository.save(mapper.toEntity(data));
        log.info("Tarefa {} criada", saved.getId());
        return mapper.toResponse(saved);
    }

    // PUT substitui a tarefa inteira: título e status. "completed" ausente vale false.
    @Transactional
    public TaskResponseDTO update(Long id, TaskRequestDTO data) {
        Task task = findEntity(id);
        task.setTitle(data.title());
        task.setCompleted(Boolean.TRUE.equals(data.completed()));
        // Sem save(): a entidade foi carregada nesta transação, e o JPA grava a mudança no commit.
        return mapper.toResponse(task);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(findEntity(id));
        log.info("Tarefa {} removida", id);
    }

    /**
     * Remoção em massa: com {@code completed} informado, remove só as tarefas com aquele status
     * ("limpar concluídas" no front); sem ele, remove todas ("limpar todas").
     */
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

    private Task findEntity(Long id) {
        return repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
    }
}
