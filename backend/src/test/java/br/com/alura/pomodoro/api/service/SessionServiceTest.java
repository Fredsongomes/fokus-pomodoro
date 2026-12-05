package br.com.alura.pomodoro.api.service;

import br.com.alura.pomodoro.api.dto.SessionRequestDTO;
import br.com.alura.pomodoro.api.dto.SessionResponseDTO;
import br.com.alura.pomodoro.api.dto.SessionSummaryDTO;
import br.com.alura.pomodoro.api.exception.InvalidRequestException;
import br.com.alura.pomodoro.api.exception.TaskNotFoundException;
import br.com.alura.pomodoro.api.model.PomodoroSession;
import br.com.alura.pomodoro.api.repository.PomodoroSessionRepository;
import br.com.alura.pomodoro.api.repository.SessionTotals;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SessionServiceTest {

    private static final Instant NOW = Instant.parse("2026-12-03T01:30:00Z");

    @Mock
    private PomodoroSessionRepository repository;

    @Mock
    private TaskService taskService;

    private SessionService service;

    @BeforeEach
    void setUp() {
        service = new SessionService(repository, taskService, Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void record_usesServerClockForCompletedAt() {
        when(repository.save(any(PomodoroSession.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SessionResponseDTO session = service.record(new SessionRequestDTO(7L, 1500));

        assertThat(session.completedAt()).isEqualTo(NOW);
        assertThat(session.taskId()).isEqualTo(7L);
        verify(taskService).ensureExists(7L);
    }

    @Test
    void record_withoutTask_doesNotCheckTasks() {
        when(repository.save(any(PomodoroSession.class))).thenAnswer(invocation -> invocation.getArgument(0));

        service.record(new SessionRequestDTO(null, 1500));

        verifyNoInteractions(taskService);
    }

    @Test
    void record_withMissingTask_throwsAndSavesNothing() {
        doThrow(new TaskNotFoundException(9L)).when(taskService).ensureExists(9L);

        assertThatThrownBy(() -> service.record(new SessionRequestDTO(9L, 1500)))
                .isInstanceOf(TaskNotFoundException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void summary_withoutDate_usesTodayInTheGivenZone() {
        Instant start = Instant.parse("2026-12-02T03:00:00Z");
        Instant end = Instant.parse("2026-12-03T03:00:00Z");
        when(repository.totalsBetween(start, end)).thenReturn(new SessionTotals(4, 6000));

        SessionSummaryDTO summary = service.summary(null, "America/Sao_Paulo");

        assertThat(summary).isEqualTo(new SessionSummaryDTO(LocalDate.of(2026, 12, 2), 4, 6000));
    }

    @Test
    void summary_withoutZone_usesUtc() {
        Instant start = Instant.parse("2026-12-03T00:00:00Z");
        Instant end = Instant.parse("2026-12-04T00:00:00Z");
        when(repository.totalsBetween(start, end)).thenReturn(new SessionTotals(0, 0));

        SessionSummaryDTO summary = service.summary(null, null);

        assertThat(summary.date()).isEqualTo(LocalDate.of(2026, 12, 3));
    }

    @Test
    void summary_withInvalidZone_throwsInvalidRequest() {
        assertThatThrownBy(() -> service.summary(null, "Lugar/Nenhum"))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessage("fuso horário inválido: Lugar/Nenhum");
        verifyNoInteractions(repository);
    }
}
