import styles from './FocusTarget.module.css'

export function FocusTarget({name}: {name?: string}) {
    return (
        <p className={styles.focusTarget} aria-label="Tarefa em foco">
            {name
                ? <>Focando em: <strong className={styles.name}>{name}</strong></>
                : <span className={styles.empty}>Nenhuma tarefa selecionada</span>}
        </p>
    )
}
