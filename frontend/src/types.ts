export type FokusMode = 'focus' | 'shortBreak' | 'longBreak'

export interface Task {
    id: number
    title: string
    completed: boolean
    focusSessions: number
}

export interface FocusSession {
    id: number
    taskId: number | null
    durationSeconds: number
    completedAt: string
}

export interface SessionSummary {
    date: string
    focusSessions: number
    focusSeconds: number
}
