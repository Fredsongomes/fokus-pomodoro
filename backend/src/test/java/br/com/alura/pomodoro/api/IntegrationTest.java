package br.com.alura.pomodoro.api;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

/**
 * Base dos testes de integração: a aplicação completa (controller → service → repository)
 * contra um PostgreSQL real, com as migrations do Flyway aplicadas.
 * <p>
 * Todas as classes que herdam daqui compartilham o mesmo contexto e o mesmo banco,
 * então o contêiner sobe uma vez só.
 * <p>
 * O MockMvc chama os controllers sem passar pelo context-path: aqui é "/tasks",
 * na aplicação rodando é "/api/tasks".
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
public abstract class IntegrationTest {

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected ObjectMapper objectMapper;

    protected String json(Object body) {
        return objectMapper.writeValueAsString(body);
    }
}
