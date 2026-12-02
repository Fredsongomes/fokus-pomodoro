package br.com.alura.pomodoro.api;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

/**
 * PostgreSQL real e descartável para os testes. A versão é a mesma do docker-compose.yml,
 * para que as migrations do Flyway sejam validadas no mesmo banco em que vão rodar.
 * <p>
 * O {@code @ServiceConnection} entrega URL, usuário e senha do contêiner ao Spring:
 * não é preciso configurar datasource para os testes.
 */
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

    @Bean
    @ServiceConnection
    PostgreSQLContainer postgresContainer() {
        return new PostgreSQLContainer(DockerImageName.parse("postgres:16-alpine"));
    }
}
