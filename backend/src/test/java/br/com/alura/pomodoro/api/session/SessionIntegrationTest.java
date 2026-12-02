package br.com.alura.pomodoro.api.session;

import br.com.alura.pomodoro.api.IntegrationTest;
import br.com.alura.pomodoro.api.task.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Contrato HTTP de /sessions e a ligação das sessões com as tarefas, contra o PostgreSQL real. */
class SessionIntegrationTest extends IntegrationTest {

    private static final String ZONE = "America/Sao_Paulo";

    @Autowired
    private PomodoroSessionRepository sessionRepository;

    @Autowired
    private TaskRepository taskRepository;

    @BeforeEach
    void cleanDatabase() {
        sessionRepository.deleteAllInBatch();
        taskRepository.deleteAllInBatch();
    }

    @Test
    void record_withTask_returns201AndServerSetsCompletedAt() throws Exception {
        long taskId = createTask("Estudar Flyway");

        mvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("taskId", taskId, "durationSeconds", 1500))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.taskId").value(taskId))
                .andExpect(jsonPath("$.durationSeconds").value(1500))
                .andExpect(jsonPath("$.completedAt").isNotEmpty());

        assertThat(sessionRepository.count()).isEqualTo(1);
    }

    @Test
    void record_withoutTask_isAccepted() throws Exception {
        mvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("durationSeconds", 1500))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.taskId").doesNotExist());
    }

    @Test
    void record_withMissingTask_returns404AndSavesNothing() throws Exception {
        mvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("taskId", 999_999, "durationSeconds", 1500))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("tarefa 999999 não encontrada"));

        assertThat(sessionRepository.count()).isZero();
    }

    @Test
    void record_withInvalidDuration_returns400WithFieldError() throws Exception {
        mvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("durationSeconds", 0))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("durationSeconds"))
                .andExpect(jsonPath("$.errors[0].message").value("A duração deve ser maior que zero"));

        // Sem durationSeconds no corpo:
        Map<String, Object> withoutDuration = new HashMap<>();
        withoutDuration.put("taskId", null);
        mvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(withoutDuration)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].message").value("A duração é obrigatória"));
    }

    @Test
    void summary_countsTodaysFocusSessionsInTheGivenZone() throws Exception {
        recordSession(null, 1500);
        recordSession(null, 1500);

        String today = LocalDate.now(ZoneId.of(ZONE)).toString();
        mvc.perform(get("/sessions/summary").param("zone", ZONE))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value(today))
                .andExpect(jsonPath("$.focusSessions").value(2))
                .andExpect(jsonPath("$.focusSeconds").value(3000));
    }

    @Test
    void summary_ofAnotherDay_isEmpty() throws Exception {
        recordSession(null, 1500);

        mvc.perform(get("/sessions/summary").param("date", "2020-01-01").param("zone", ZONE))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value("2020-01-01"))
                .andExpect(jsonPath("$.focusSessions").value(0))
                .andExpect(jsonPath("$.focusSeconds").value(0));
    }

    @Test
    void summary_withInvalidZone_returns400() throws Exception {
        mvc.perform(get("/sessions/summary").param("zone", "Lugar/Nenhum"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("fuso horário inválido: Lugar/Nenhum"));
    }

    @Test
    void summary_withInvalidDate_returns400() throws Exception {
        mvc.perform(get("/sessions/summary").param("date", "02/12/2026"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void taskList_showsHowManyFocusSessionsEachTaskReceived() throws Exception {
        long withSessions = createTask("Com sessões");
        long withoutSessions = createTask("Sem sessões");
        recordSession(withSessions, 1500);
        recordSession(withSessions, 1500);

        mvc.perform(get("/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(withSessions))
                .andExpect(jsonPath("$[0].focusSessions").value(2))
                .andExpect(jsonPath("$[1].id").value(withoutSessions))
                .andExpect(jsonPath("$[1].focusSessions").value(0));
    }

    @Test
    void deletingTask_keepsItsSessionsInTheDailySummary() throws Exception {
        long taskId = createTask("Vai ser removida");
        recordSession(taskId, 1500);

        mvc.perform(delete("/tasks/{id}", taskId)).andExpect(status().isNoContent());

        // ON DELETE SET NULL: a sessão fica, sem tarefa, e continua contando no dia.
        assertThat(sessionRepository.findAll())
                .singleElement()
                .satisfies(session -> assertThat(session.getTaskId()).isNull());
        mvc.perform(get("/sessions/summary").param("zone", ZONE))
                .andExpect(jsonPath("$.focusSessions").value(1));
    }

    private long createTask(String title) throws Exception {
        MvcResult result = mvc.perform(post("/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", title))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }

    private void recordSession(Long taskId, int durationSeconds) throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("taskId", taskId);
        body.put("durationSeconds", durationSeconds);
        mvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(body)))
                .andExpect(status().isCreated());
    }
}
