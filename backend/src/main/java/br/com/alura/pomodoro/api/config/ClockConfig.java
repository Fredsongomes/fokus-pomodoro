package br.com.alura.pomodoro.api.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/**
 * O "agora" da aplicação vem deste Clock, e não de Instant.now() espalhado pelo código.
 * Nos testes, um Clock fixo deixa o horário previsível (ex.: sessão concluída às 23h59).
 */
@Configuration
public class ClockConfig {

    @Bean
    public Clock clock() {
        return Clock.systemUTC();
    }
}
