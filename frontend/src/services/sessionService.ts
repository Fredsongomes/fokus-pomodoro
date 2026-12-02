import type {FocusSession, SessionSummary} from '../types'
import {request} from './api'

/** Chamadas de /api/sessions (SessionController no back-end). */
export const sessionService = {
    /** Registra um ciclo de foco concluído; taskId null = foco sem tarefa selecionada. */
    record(taskId: number | null, durationSeconds: number): Promise<FocusSession> {
        return request<FocusSession>('/sessions', {
            method: 'POST',
            body: JSON.stringify({taskId, durationSeconds}),
        })
    },

    /**
     * Resumo de HOJE no fuso de quem está usando o app. O servidor não sabe o fuso do navegador,
     * então enviamos a data local e o fuso (ex.: America/Sao_Paulo).
     */
    todaySummary(now: Date = new Date()): Promise<SessionSummary> {
        const params = new URLSearchParams({
            date: toLocalIsoDate(now),
            zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        })
        return request<SessionSummary>(`/sessions/summary?${params}`)
    },
}

// AAAA-MM-DD no horário local (toISOString usaria UTC e erraria o dia depois das 21h no Brasil).
export function toLocalIsoDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
}
