package br.com.alura.pomodoro.api.service;

import java.util.Collection;
import java.util.Map;

public interface FocusSessionCounter {

    Map<Long, Long> countByTaskIds(Collection<Long> taskIds);
}
