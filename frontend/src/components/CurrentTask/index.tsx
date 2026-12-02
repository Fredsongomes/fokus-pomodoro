import styles from './CurrentTask.module.css'

/** Tarefa em andamento: a que vai receber o próximo pomodoro de foco. */
export function CurrentTask({name}: {name?: string}) {
    return (
        <p className={styles.currentTask} aria-live="polite">
            <span className={styles.label}>#Em andamento:</span>
            {name
                ? <strong className={styles.name}>{name}</strong>
                : <span className={styles.empty}>Selecione uma tarefa da lista</span>}
        </p>
    )
}
