package br.com.alura.pomodoro.api;

import org.junit.jupiter.api.Test;

/**
 * Sobe a aplicação inteira contra o PostgreSQL do Testcontainers: falha se o Flyway não
 * conseguir criar as tabelas ou se uma entidade não bater com elas (ddl-auto=validate).
 */
class PomodoroApiApplicationTests extends IntegrationTest {

	@Test
	void contextLoads() {
	}

}
