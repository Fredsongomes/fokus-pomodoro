package br.com.alura.pomodoro.api.task;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(Long id) {
        super("tarefa " + id + " não encontrada");
    }
}
