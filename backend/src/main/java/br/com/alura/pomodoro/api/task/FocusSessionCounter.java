package br.com.alura.pomodoro.api.task;

import java.util.Collection;
import java.util.Map;

public interface FocusSessionCounter {

    Map<Long, Long> countByTaskIds(Collection<Long> taskIds);
}
