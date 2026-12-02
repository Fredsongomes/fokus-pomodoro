package br.com.alura.pomodoro.api.shared.exception;

import br.com.alura.pomodoro.api.task.TaskNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.Comparator;
import java.util.List;
import java.util.Map;

/**
 * Único ponto que transforma exceções em respostas de erro, sempre no formato RFC 9457
 * ({@code application/problem+json}): {@code type, title, status, detail, instance} e, em
 * falhas de validação, a lista {@code errors: [{field, message}]}.
 * <p>
 * Assim o front trata qualquer erro da API do mesmo jeito: lê {@code detail} para a mensagem
 * geral e {@code errors} para mostrar o problema ao lado de cada campo.
 * Nenhuma resposta expõe mensagem interna, nome de classe ou pilha de execução.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private static final Map<Integer, String> TITLES = Map.of(
            400, "Requisição inválida",
            404, "Não encontrado",
            405, "Método não permitido",
            415, "Tipo de conteúdo não suportado",
            500, "Erro interno");

    // Textos em português para os erros que o próprio Spring MVC detecta (JSON malformado, rota inexistente...).
    private static final Map<Integer, String> DEFAULT_DETAILS = Map.of(
            400, "a requisição não pôde ser interpretada; verifique os dados enviados",
            404, "recurso não encontrado",
            405, "método não permitido para este recurso",
            415, "tipo de conteúdo não suportado");

    @ExceptionHandler(TaskNotFoundException.class)
    ProblemDetail notFound(RuntimeException ex, HttpServletRequest request) {
        log.warn("{} {} -> 404: {}", request.getMethod(), request.getRequestURI(), ex.getMessage());
        return problem(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(InvalidRequestException.class)
    ProblemDetail invalidRequest(InvalidRequestException ex, HttpServletRequest request) {
        log.warn("{} {} -> 400: {}", request.getMethod(), request.getRequestURI(), ex.getMessage());
        return problem(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // Última barreira: qualquer erro não previsto vira 500 sem detalhes internos; a pilha vai para o log.
    @ExceptionHandler(Exception.class)
    ProblemDetail unexpected(Exception ex, HttpServletRequest request) {
        log.error("Erro inesperado em {} {}", request.getMethod(), request.getRequestURI(), ex);
        return problem(HttpStatus.INTERNAL_SERVER_ERROR, "erro interno no servidor");
    }

    // @Valid falhou: devolve a lista de campos inválidos, em ordem estável.
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
                                                                  HttpHeaders headers, HttpStatusCode status,
                                                                  WebRequest request) {
        List<FieldErrorResponse> errors = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> new FieldErrorResponse(error.getField(), error.getDefaultMessage()))
                .sorted(Comparator.comparing(FieldErrorResponse::field).thenComparing(FieldErrorResponse::message))
                .toList();

        ProblemDetail problem = problem(HttpStatus.BAD_REQUEST, "um ou mais campos são inválidos");
        problem.setProperty("errors", errors);
        log.warn("Validação falhou: {}", errors);
        return ResponseEntity.badRequest().body(problem);
    }

    // Erros padrão do Spring MVC chegam aqui com texto em inglês: troca o corpo por um equivalente em português.
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
                                                             HttpStatusCode statusCode, WebRequest request) {
        int status = statusCode.value();
        if (status >= 500) {
            log.error("Erro interno do Spring MVC", ex);
        }
        String detail = DEFAULT_DETAILS.getOrDefault(status,
                status >= 500 ? "erro interno no servidor" : "a requisição não pôde ser atendida");
        return super.handleExceptionInternal(ex, problem(statusCode, detail), headers, statusCode, request);
    }

    private static ProblemDetail problem(HttpStatusCode status, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setTitle(TITLES.getOrDefault(status.value(), "Erro"));
        return problem;
    }

    /** Item da lista "errors" em falhas de validação. */
    public record FieldErrorResponse(String field, String message) {
    }
}
