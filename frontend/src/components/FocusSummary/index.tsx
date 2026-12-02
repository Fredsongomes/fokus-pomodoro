import styles from './FocusSummary.module.css'
import type {SessionSummary} from '../../types'

/** "Hoje: 3 pomodoros · 75 min de foco", com os números vindos da API. */
export function FocusSummary({summary}: {summary: SessionSummary | null}) {
    if (!summary) {
        return null
    }
    const minutes = Math.round(summary.focusSeconds / 60)
    const label = summary.focusSessions === 1 ? 'pomodoro' : 'pomodoros'
    return (
        <p className={styles.summary} aria-live="polite">
            Hoje: <strong>{summary.focusSessions} {label}</strong> · {minutes} min de foco
        </p>
    )
}
