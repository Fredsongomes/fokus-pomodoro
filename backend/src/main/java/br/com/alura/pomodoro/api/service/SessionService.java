package br.com.alura.pomodoro.api.service;

import br.com.alura.pomodoro.api.dto.SessionRequestDTO;
import br.com.alura.pomodoro.api.dto.SessionResponseDTO;
import br.com.alura.pomodoro.api.dto.SessionSummaryDTO;
import br.com.alura.pomodoro.api.exception.InvalidRequestException;
import br.com.alura.pomodoro.api.model.PomodoroSession;
import br.com.alura.pomodoro.api.repository.PomodoroSessionRepository;
import br.com.alura.pomodoro.api.repository.SessionTotals;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

@Service
public class SessionService {

    private static final Logger log = LoggerFactory.getLogger(SessionService.class);

    private final PomodoroSessionRepository repository;
    private final TaskService taskService;
    private final Clock clock;

    public SessionService(PomodoroSessionRepository repository, TaskService taskService, Clock clock) {
        this.repository = repository;
        this.taskService = taskService;
        this.clock = clock;
    }

    @Transactional
    public SessionResponseDTO record(SessionRequestDTO data) {
        if (data.taskId() != null) {
            taskService.ensureExists(data.taskId());
        }

        PomodoroSession saved = repository.save(
                new PomodoroSession(data.taskId(), data.durationSeconds(), Instant.now(clock)));
        log.info("Sessão de foco {} registrada (tarefa {}, {}s)", saved.getId(), saved.getTaskId(), saved.getDurationSeconds());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public SessionSummaryDTO summary(LocalDate date, String zone) {
        ZoneId zoneId = parseZone(zone);
        LocalDate day = date != null ? date : LocalDate.now(clock.withZone(zoneId));

        Instant start = day.atStartOfDay(zoneId).toInstant();
        Instant end = day.plusDays(1).atStartOfDay(zoneId).toInstant();
        SessionTotals totals = repository.totalsBetween(start, end);

        return new SessionSummaryDTO(day, totals.sessions(), totals.seconds());
    }

    private static ZoneId parseZone(String zone) {
        if (zone == null || zone.isBlank()) {
            return ZoneId.of("UTC");
        }
        try {
            return ZoneId.of(zone);
        } catch (DateTimeException e) {
            throw new InvalidRequestException("fuso horário inválido: " + zone);
        }
    }

    private static SessionResponseDTO toResponse(PomodoroSession session) {
        return new SessionResponseDTO(session.getId(), session.getTaskId(),
                session.getDurationSeconds(), session.getCompletedAt());
    }
}
