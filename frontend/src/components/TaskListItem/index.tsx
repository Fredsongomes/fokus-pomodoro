import styles from './TaskListItem.module.css'
import {IconCheckCircle} from "../Icons/IconCheckCircle";
import {IconEdit} from "../Icons/IconEdit";

interface TaskListItemProps {
    complete: boolean
    active: boolean
    children: string
    focusSessions: number
    onToggleComplete: () => void
    onAskForEdit: () => void
    onSelect: () => void
    /** Durante um foco com tarefa travada, nenhuma tarefa pode ser (des)selecionada. */
    selectionLocked?: boolean
}

export function TaskListItem({complete, active, children, focusSessions, onToggleComplete, onAskForEdit, onSelect, selectionLocked = false}: TaskListItemProps) {
    const selectable = !complete && !selectionLocked
    return (
        <li className={`${styles.item} ${complete ? styles.complete : ''} ${active ? styles.active : ''} ${selectable ? styles.selectable : ''}`}>
            <button
                type="button"
                className={styles.status}
                onClick={onToggleComplete}
                aria-label={complete ? `Desmarcar "${children}" como concluída` : `Marcar "${children}" como concluída`}
            >
                <IconCheckCircle checked={complete}/>
            </button>
            <button
                type="button"
                className={styles.description}
                onClick={onSelect}
                disabled={!selectable}
                title={selectionLocked && !complete ? 'Termine o foco (ou troque de aba) para mudar de tarefa' : undefined}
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
