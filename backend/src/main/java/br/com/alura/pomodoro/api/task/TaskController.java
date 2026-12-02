package br.com.alura.pomodoro.api.task;

import br.com.alura.pomodoro.api.task.dto.TaskRequestDTO;
import br.com.alura.pomodoro.api.task.dto.TaskResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

/**
 * Camada HTTP das tarefas: recebe a requisição, valida o corpo (@Valid), chama o service
 * e escolhe o status da resposta. Erros (404, 400) viram exceções tratadas no GlobalExceptionHandler.
 */
@RestController
@RequestMapping("/tasks")
@Tag(name = "Tarefas", description = "Tarefas executadas durante os ciclos de foco")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista as tarefas na ordem de criação, com filtro opcional por status")
    public List<TaskResponseDTO> list(
            @Parameter(description = "true: só concluídas; false: só pendentes; ausente: todas")
            @RequestParam(required = false) Boolean completed) {
        return service.list(completed);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca uma tarefa pelo id")
    public TaskResponseDTO findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    @Operation(summary = "Cria uma tarefa")
    public ResponseEntity<TaskResponseDTO> create(@Valid @RequestBody TaskRequestDTO data) {
        TaskResponseDTO created = service.create(data);

        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza título e status de uma tarefa")
    public TaskResponseDTO update(@PathVariable Long id, @Valid @RequestBody TaskRequestDTO data) {
        return service.update(id, data);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Remove uma tarefa")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    @Operation(summary = "Remove várias tarefas: com ?completed=true, só as concluídas; sem filtro, todas")
    public ResponseEntity<Void> deleteAll(
            @Parameter(description = "true: remove as concluídas; false: remove as pendentes; ausente: remove todas")
            @RequestParam(required = false) Boolean completed) {
        service.deleteAll(completed);
        return ResponseEntity.noContent().build();
    }
}
