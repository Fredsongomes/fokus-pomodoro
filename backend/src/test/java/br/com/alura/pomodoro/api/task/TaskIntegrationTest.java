package br.com.alura.pomodoro.api.task;

import br.com.alura.pomodoro.api.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Contrato HTTP de /tasks, ponta a ponta: requisição → controller → service → PostgreSQL → resposta.
 * É exatamente o que o front consome, então se um destes testes quebra, o front quebra junto.
 */
class TaskIntegrationTest extends IntegrationTest {

    @Autowired
    private TaskRepository repository;

    // Cada teste começa com a tabela vazia: os testes de "limpar" e de listagem dependem disso.
    @BeforeEach
    void cleanDatabase() {
        repository.deleteAllInBatch();
    }

    @Test
    void create_withValidTitle_returns201WithLocationAndBody() throws Exception {
        mvc.perform(post("/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Estudar Spring Boot"))))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", matchesPattern(".*/tasks/\\d+$")))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Estudar Spring Boot"))
                // "completed" não enviado: vale false
                .andExpect(jsonPath("$.completed").value(false))
                // tarefa nova ainda não tem sessões de foco
                .andExpect(jsonPath("$.focusSessions").value(0));

        assertThat(repository.count()).isEqualTo(1);
    }

    @Test
    void create_withShortTitle_returns400ProblemDetailWithFieldErrors() throws Exception {
        mvc.perform(post("/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "ab"))))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.title").value("Requisição inválida"))
                .andExpect(jsonPath("$.detail").value("um ou mais campos são inválidos"))
                .andExpect(jsonPath("$.errors", hasSize(1)))
                .andExpect(jsonPath("$.errors[0].field").value("title"))
                .andExpect(jsonPath("$.errors[0].message").value("O título deve ter entre 3 e 100 caracteres"));

        assertThat(repository.count()).isZero();
    }

    @Test
    void create_withBlankTitle_returns400() throws Exception {
        mvc.perform(post("/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "   "))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field").value(everyItem(is("title"))));
    }

    @Test
    void create_withTitleAt100Characters_isAccepted() throws Exception {
        // O limite do DTO (100) e a coluna do banco (VARCHAR(100)) precisam concordar.
        mvc.perform(post("/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "a".repeat(100)))))
                .andExpect(status().isCreated());
    }

    @Test
    void create_withMalformedJson_returns400InPortuguese() throws Exception {
        mvc.perform(post("/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ title: "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("a requisição não pôde ser interpretada; verifique os dados enviados"));
    }

    @Test
    void list_returnsTasksInCreationOrder() throws Exception {
        createTask("Primeira", false);
        createTask("Segunda", true);
        createTask("Terceira", false);

        mvc.perform(get("/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].title").value("Primeira"))
                .andExpect(jsonPath("$[1].title").value("Segunda"))
                .andExpect(jsonPath("$[2].title").value("Terceira"));
    }

    @Test
    void list_withCompletedFilter_returnsOnlyMatchingTasks() throws Exception {
        createTask("Pendente", false);
        createTask("Concluída", true);

        mvc.perform(get("/tasks").param("completed", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Concluída"));

        mvc.perform(get("/tasks").param("completed", "false"))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Pendente"));
    }

    @Test
    void findById_whenMissing_returns404ProblemDetail() throws Exception {
        mvc.perform(get("/tasks/{id}", 999_999))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.title").value("Não encontrado"))
                .andExpect(jsonPath("$.detail").value("tarefa 999999 não encontrada"));
    }

    @Test
    void findById_withNonNumericId_returns400() throws Exception {
        mvc.perform(get("/tasks/abc"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void update_changesTitleAndCompleted() throws Exception {
        long id = createTask("Título antigo", false);

        mvc.perform(put("/tasks/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Título novo", "completed", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.title").value("Título novo"))
                .andExpect(jsonPath("$.completed").value(true));

        Task saved = repository.findById(id).orElseThrow();
        assertThat(saved.getTitle()).isEqualTo("Título novo");
        assertThat(saved.getCompleted()).isTrue();
    }

    @Test
    void update_whenMissing_returns404() throws Exception {
        mvc.perform(put("/tasks/{id}", 999_999)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Qualquer título"))))
                .andExpect(status().isNotFound());
    }

    @Test
    void update_withInvalidTitle_returns400AndKeepsTask() throws Exception {
        long id = createTask("Título válido", false);

        mvc.perform(put("/tasks/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", ""))))
                .andExpect(status().isBadRequest());

        assertThat(repository.findById(id).orElseThrow().getTitle()).isEqualTo("Título válido");
    }

    @Test
    void delete_removesTaskAndReturns204() throws Exception {
        long id = createTask("Remover", false);

        mvc.perform(delete("/tasks/{id}", id))
                .andExpect(status().isNoContent());

        assertThat(repository.existsById(id)).isFalse();
    }

    @Test
    void delete_whenMissing_returns404() throws Exception {
        mvc.perform(delete("/tasks/{id}", 999_999))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteAll_withCompletedTrue_removesOnlyCompletedTasks() throws Exception {
        createTask("Pendente", false);
        createTask("Concluída 1", true);
        createTask("Concluída 2", true);

        mvc.perform(delete("/tasks").param("completed", "true"))
                .andExpect(status().isNoContent());

        assertThat(repository.findAll())
                .extracting(Task::getTitle)
                .containsExactly("Pendente");
    }

    @Test
    void deleteAll_withoutFilter_removesEveryTask() throws Exception {
        createTask("Uma", false);
        createTask("Outra", true);

        mvc.perform(delete("/tasks"))
                .andExpect(status().isNoContent());

        assertThat(repository.count()).isZero();
    }

    // Cria pela própria API (e não pelo repository) para exercitar o mesmo caminho do front.
    private long createTask(String title, boolean completed) throws Exception {
        MvcResult result = mvc.perform(post("/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", title, "completed", completed))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }
}
