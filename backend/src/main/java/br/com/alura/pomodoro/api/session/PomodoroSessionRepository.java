package br.com.alura.pomodoro.api.session;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

public interface PomodoroSessionRepository extends JpaRepository<PomodoroSession, Long> {

    @Query("""
            select new br.com.alura.pomodoro.api.session.SessionTotals(count(s), coalesce(sum(s.durationSeconds), 0L))
            from PomodoroSession s
            where s.completedAt >= :start and s.completedAt < :end
            """)
    SessionTotals totalsBetween(@Param("start") Instant start, @Param("end") Instant end);

    @Query("""
            select new br.com.alura.pomodoro.api.session.TaskSessionCount(s.taskId, count(s))
            from PomodoroSession s
            where s.taskId in :taskIds
            group by s.taskId
            """)
    List<TaskSessionCount> countByTaskIds(@Param("taskIds") Collection<Long> taskIds);
}
