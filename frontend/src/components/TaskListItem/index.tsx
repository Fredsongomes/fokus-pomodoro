import styles from './TaskListItem.module.css'
import {IconCheckCircle} from "../Icons/IconCheckCircle";
import {IconEdit} from "../Icons/IconEdit";

interface TaskListItemProps {
    complete: boolean
    active: boolean
    /** Título da tarefa (texto, porque também compõe o nome acessível dos botões). */
    children: string
    /** Pomodoros de foco já concluídos com esta tarefa. */
    focusSessions: number
    onToggleComplete: () => void
    onAskForEdit: () => void
    onSelect: () => void
}

export function TaskListItem({complete, active, children, focusSessions, onToggleComplete, onAskForEdit, onSelect}: TaskListItemProps) {
    return (
        <li className={`${styles.item} ${complete ? styles.complete : ''} ${active ? styles.active : ''}`}>
            <button
                type="button"
                className={styles.status}
                onClick={onToggleComplete}
                aria-label={complete ? `Desmarcar "${children}" como concluída` : `Marcar "${children}" como concluída`}
            >
                <IconCheckCircle checked={complete}/>
            </button>
            {/* Clicar no título escolhe a tarefa "em andamento"; tarefa concluída não pode ser escolhida. */}
            <button
                type="button"
                className={styles.description}
                onClick={onSelect}
                disabled={complete}
                aria-pressed={active}
                aria-label={`Selecionar "${children}" como tarefa em andamento`}
            >
                {children}
            </button>
            {focusSessions > 0 && (
                <span className={styles.sessions} aria-label={`${focusSessions} pomodoro(s) concluído(s)`}>
                    {focusSessions} 🍅
                </span>
            )}
            <button type="button" className={styles.edit} onClick={onAskForEdit} aria-label={`Editar "${children}"`}>
                <IconEdit/>
            </button>
        </li>
    )
}
