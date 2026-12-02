package br.com.alura.pomodoro.api.task;

/** Lançada quando o id pedido não existe; o GlobalExceptionHandler transforma em 404. */
public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(Long id) {
        super("tarefa " + id + " não encontrada");
    }
}
