package br.com.alura.pomodoro.api.shared.exception;

/** Requisição com um valor que o Bean Validation não cobre (ex.: fuso horário inexistente); vira 400. */
public class InvalidRequestException extends RuntimeException {

    public InvalidRequestException(String message) {
        super(message);
    }
}
