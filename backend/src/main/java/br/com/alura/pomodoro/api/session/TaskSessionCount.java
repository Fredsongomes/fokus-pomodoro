package br.com.alura.pomodoro.api.session;

/** Linha da contagem agrupada: quantas sessões de foco uma tarefa já recebeu. */
public record TaskSessionCount(Long taskId, long sessions) {
}
