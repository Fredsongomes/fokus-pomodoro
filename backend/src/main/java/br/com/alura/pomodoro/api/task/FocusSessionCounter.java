package br.com.alura.pomodoro.api.task;

import java.util.Collection;
import java.util.Map;

/**
 * O que a funcionalidade de tarefas precisa saber sobre sessões: quantos pomodoros cada tarefa recebeu.
 * <p>
 * A interface fica aqui (em task/) e a implementação em session/. Assim TaskService não depende
 * das classes de sessão, só deste contrato, e o teste do service simula a contagem com facilidade.
 */
public interface FocusSessionCounter {

    /** Mapa taskId -> quantidade de sessões. Tarefas sem sessão não aparecem no mapa. */
    Map<Long, Long> countByTaskIds(Collection<Long> taskIds);
}
