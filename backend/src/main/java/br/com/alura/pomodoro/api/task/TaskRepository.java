package br.com.alura.pomodoro.api.task;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    // Ordem de criação: a lista do front mostra as tarefas na ordem em que foram adicionadas.
    List<Task> findAllByOrderByIdAsc();

    List<Task> findByCompletedOrderByIdAsc(Boolean completed);

    /**
     * Remove de uma vez as tarefas com o status informado (um único DELETE no banco,
     * em vez de carregar e remover uma a uma). Devolve quantas linhas foram apagadas.
     */
    @Modifying
    @Query("delete from Task t where t.completed = :completed")
    int deleteByCompleted(@Param("completed") Boolean completed);
}
