export type FokusMode = 'focus' | 'shortBreak' | 'longBreak'

/** Tarefa como a API devolve (TaskResponseDTO no back-end). */
export interface Task {
    id: number
    title: string
    completed: boolean
}
