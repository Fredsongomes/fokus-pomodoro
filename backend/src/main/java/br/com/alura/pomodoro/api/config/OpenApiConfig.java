package br.com.alura.pomodoro.api.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI pomodoroOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Pomodoro API")
                        .description("API REST do Fokus Pomodoro: tarefas executadas nos ciclos de foco e as sessões de foco concluídas, com o resumo do dia.")
                        .version("1.0.0"));
    }
}
