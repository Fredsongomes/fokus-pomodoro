package br.com.alura.pomodoro.api.task;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findAllByOrderByIdAsc();

    List<Task> findByCompletedOrderByIdAsc(Boolean completed);

    @Modifying
    @Query("delete from Task t where t.completed = :completed")
    int deleteByCompleted(@Param("completed") Boolean completed);
}
