package br.com.alura.pomodoro.api.exception;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(Long id) {
        super("tarefa " + id + " não encontrada");
    }
}
