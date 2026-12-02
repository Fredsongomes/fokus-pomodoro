package br.com.alura.pomodoro.api.session;

import br.com.alura.pomodoro.api.session.dto.SessionRequestDTO;
import br.com.alura.pomodoro.api.session.dto.SessionResponseDTO;
import br.com.alura.pomodoro.api.session.dto.SessionSummaryDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/sessions")
@Tag(name = "Sessões", description = "Ciclos de foco concluídos e o resumo do dia")
public class SessionController {

    private final SessionService service;

    public SessionController(SessionService service) {
        this.service = service;
    }

    // 201 sem Location: a sessão é um registro histórico, não há GET /sessions/{id} para consultá-la.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registra um ciclo de foco concluído, opcionalmente ligado a uma tarefa")
    public SessionResponseDTO record(@Valid @RequestBody SessionRequestDTO data) {
        return service.record(data);
    }

    @GetMapping("/summary")
    @Operation(summary = "Quantos pomodoros de foco foram concluídos em um dia")
    public SessionSummaryDTO summary(
            @Parameter(description = "Dia no formato AAAA-MM-DD; ausente = hoje")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @Parameter(description = "Fuso horário IANA de quem pergunta (ex.: America/Sao_Paulo); ausente = UTC")
            @RequestParam(required = false) String zone) {
        return service.summary(date, zone);
    }
}
