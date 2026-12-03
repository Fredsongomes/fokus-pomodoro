import {useEffect, useState} from 'react'
import type {SessionSummary} from '../types'
import {sessionService} from '../services/sessionService'
import {getErrorMessage} from '../services/api'

export function useSessions() {
    const [summary, setSummary] = useState<SessionSummary | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let ignore = false
        sessionService.todaySummary()
            .then(data => !ignore && setSummary(data))
            .catch(() => !ignore && setSummary(null))
        return () => {
            ignore = true
        }
    }, [])

    async function recordFocusSession(taskId: number | null, durationSeconds: number): Promise<boolean> {
        setError(null)
        try {
            await sessionService.record(taskId, durationSeconds)
            setSummary(await sessionService.todaySummary())
            return true
        } catch (e) {
            setError(`Não foi possível registrar o pomodoro. ${getErrorMessage(e)}`)
            return false
        }
    }

    return {summary, error, recordFocusSession}
}
