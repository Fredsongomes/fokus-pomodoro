import type {FocusSession, SessionSummary} from '../types'
import {request} from './api'

export const sessionService = {
    record(taskId: number | null, durationSeconds: number): Promise<FocusSession> {
        return request<FocusSession>('/sessions', {
            method: 'POST',
            body: JSON.stringify({taskId, durationSeconds}),
        })
    },

    todaySummary(now: Date = new Date()): Promise<SessionSummary> {
        const params = new URLSearchParams({
            date: toLocalIsoDate(now),
            zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        })
        return request<SessionSummary>(`/sessions/summary?${params}`)
    },
}

export function toLocalIsoDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
}
