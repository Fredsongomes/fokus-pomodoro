export type FokusMode = 'focus' | 'shortBreak' | 'longBreak'

/** Tarefa como a API devolve (TaskResponseDTO no back-end). */
export interface Task {
    id: number
    title: string
    completed: boolean
    /** Quantos ciclos de foco já foram concluídos com esta tarefa selecionada. */
    focusSessions: number
}

/** Sessão de foco registrada (SessionResponseDTO). */
export interface FocusSession {
    id: number
    taskId: number | null
    durationSeconds: number
    completedAt: string
}

/** Resumo do dia (SessionSummaryDTO). */
export interface SessionSummary {
    date: string
    focusSessions: number
    focusSeconds: number
}
