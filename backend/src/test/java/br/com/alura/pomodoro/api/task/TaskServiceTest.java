package br.com.alura.pomodoro.api.task;

import br.com.alura.pomodoro.api.task.dto.TaskRequestDTO;
import br.com.alura.pomodoro.api.task.dto.TaskResponseDTO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Regras do TaskService isoladas do banco: o repository é um mock (Mockito), então cada teste
 * diz o que ele devolve e confere o que o service fez com isso. Roda em milissegundos, sem Docker.
 */
@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository repository;

    // Sem stub, o mock devolve mapa vazio: nenhuma tarefa tem sessões.
    @Mock
    private FocusSessionCounter focusSessionCounter;

    // O mapper é uma classe simples, sem dependências: usamos a real (@Spy) em vez de simular.
    @Spy
    private TaskMapper mapper;

    @InjectMocks
    private TaskService service;

    @Test
    void create_withoutCompleted_savesAsPending() {
        when(repository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TaskResponseDTO created = service.create(new TaskRequestDTO("Nova tarefa", null));

        assertThat(created.title()).isEqualTo("Nova tarefa");
        assertThat(created.completed()).isFalse();
    }

    @Test
    void list_withoutFilter_usesCreationOrder() {
        when(repository.findAllByOrderByIdAsc()).thenReturn(List.of(task(1L, "A", false), task(2L, "B", true)));

        List<TaskResponseDTO> tasks = service.list(null);

        assertThat(tasks).extracting(TaskResponseDTO::title).containsExactly("A", "B");
        verify(repository, never()).findByCompletedOrderByIdAsc(any());
    }

    @Test
    void list_withFilter_queriesByStatus() {
        when(repository.findByCompletedOrderByIdAsc(true)).thenReturn(List.of(task(3L, "Feita", true)));

        List<TaskResponseDTO> tasks = service.list(true);

        assertThat(tasks).extracting(TaskResponseDTO::title).containsExactly("Feita");
        verify(repository, never()).findAllByOrderByIdAsc();
    }

    @Test
    void findById_whenMissing_throwsTaskNotFound() {
        when(repository.findById(42L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById(42L))
                .isInstanceOf(TaskNotFoundException.class)
                .hasMessage("tarefa 42 não encontrada");
    }

    @Test
    void update_replacesTitleAndStatus() {
        Task existing = task(1L, "Antigo", true);
        when(repository.findById(1L)).thenReturn(Optional.of(existing));

        // completed ausente no PUT: volta a ser pendente (PUT substitui a tarefa inteira)
        TaskResponseDTO updated = service.update(1L, new TaskRequestDTO("Novo", null));

        assertThat(updated.title()).isEqualTo("Novo");
        assertThat(updated.completed()).isFalse();
        assertThat(existing.getTitle()).isEqualTo("Novo");
    }

    @Test
    void update_whenMissing_throwsAndSavesNothing() {
        when(repository.findById(1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.update(1L, new TaskRequestDTO("Novo", false)))
                .isInstanceOf(TaskNotFoundException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void delete_whenMissing_throwsAndDeletesNothing() {
        when(repository.findById(7L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.delete(7L)).isInstanceOf(TaskNotFoundException.class);
        verify(repository, never()).delete(any());
    }

    @Test
    void deleteAll_withStatus_removesOnlyThatStatus() {
        service.deleteAll(true);

        verify(repository).deleteByCompleted(true);
        verify(repository, never()).deleteAllInBatch();
    }

    @Test
    void deleteAll_withoutStatus_removesEverything() {
        service.deleteAll(null);

        verify(repository).deleteAllInBatch();
        verify(repository, never()).deleteByCompleted(any());
    }

    @Test
    void list_attachesFocusSessionCountWithOneQuery() {
        when(repository.findAllByOrderByIdAsc()).thenReturn(List.of(task(1L, "Com sessões", false), task(2L, "Sem sessões", false)));
        when(focusSessionCounter.countByTaskIds(List.of(1L, 2L))).thenReturn(Map.of(1L, 3L));

        List<TaskResponseDTO> tasks = service.list(null);

        // Tarefa ausente do mapa = nenhuma sessão.
        assertThat(tasks).extracting(TaskResponseDTO::focusSessions).containsExactly(3L, 0L);
        verify(focusSessionCounter).countByTaskIds(List.of(1L, 2L));
    }

    @Test
    void ensureExists_whenMissing_throwsTaskNotFound() {
        when(repository.existsById(5L)).thenReturn(false);

        assertThatThrownBy(() -> service.ensureExists(5L)).isInstanceOf(TaskNotFoundException.class);
    }

    // O id é gerado pelo banco; no teste unitário (sem banco) ele é preenchido por reflexão.
    private static Task task(Long id, String title, boolean completed) {
        Task task = new Task(title, completed);
        ReflectionTestUtils.setField(task, "id", id);
        return task;
    }
}
