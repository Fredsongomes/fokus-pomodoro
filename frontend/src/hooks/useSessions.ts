import {useEffect, useState} from 'react'
import type {SessionSummary} from '../types'
import {sessionService} from '../services/sessionService'
import {getErrorMessage} from '../services/api'

/**
 * Sessões de foco: o resumo de hoje e o registro de um ciclo concluído.
 * O timer continua no navegador; aqui só guardamos o resultado de cada ciclo na API.
 */
export function useSessions() {
    const [summary, setSummary] = useState<SessionSummary | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let ignore = false
        sessionService.todaySummary()
            .then(data => !ignore && setSummary(data))
            // Sem resumo, o contador só não aparece: o aviso de "API fora do ar" já vem da lista de tarefas.
            .catch(() => !ignore && setSummary(null))
        return () => {
            ignore = true
        }
    }, [])

    /** Devolve true se a API registrou, para o App atualizar o contador da tarefa. */
    async function recordFocusSession(taskId: number | null, durationSeconds: number): Promise<boolean> {
        setError(null)
        try {
            await sessionService.record(taskId, durationSeconds)
            // Busca o resumo de novo em vez de somar na tela: o número é o que a API tem.
            setSummary(await sessionService.todaySummary())
            return true
        } catch (e) {
            setError(`Não foi possível registrar o pomodoro. ${getErrorMessage(e)}`)
            return false
        }
    }

    return {summary, error, recordFocusSession}
}
