import styles from './CurrentTask.module.css'

export function CurrentTask({name, locked = false}: {name?: string, locked?: boolean}) {
    return (
        <p className={styles.currentTask} aria-live="polite">
            <span className={styles.label}>#Em andamento:</span>
            {name
                ? <strong className={styles.name}>{name}</strong>
                : <span className={styles.empty}>Clique em uma tarefa da lista para selecioná-la</span>}
            {locked && <span className={styles.lockNote}>Travada até o fim do foco</span>}
        </p>
    )
}
