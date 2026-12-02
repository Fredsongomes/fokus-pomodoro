import type {ReactNode} from 'react'
import styles from './TaskForm.module.css'
import {Label} from "../Label/index";
import {Textarea} from "../Textarea/index";

// Mesmas regras do TaskRequestDTO na API (@Size(min = 3, max = 100)).
// O navegador avisa antes de enviar; a API continua validando por conta própria.
export const TITLE_MIN_LENGTH = 3
export const TITLE_MAX_LENGTH = 100

interface TaskFormProps {
    label: string
    children: ReactNode
    action: (formData: FormData) => void
    defaultValue?: string
    /** Mensagem de erro vinda da API (ex.: validação do título). */
    error?: string | null
}

export function TaskForm({label, children, action, defaultValue, error}: TaskFormProps) {
    return (
        <form className={styles.taskForm} action={action}>
            <Label htmlFor="task-input">{label}</Label>
            <Textarea
                id="task-input"
                name="task"
                required
                minLength={TITLE_MIN_LENGTH}
                maxLength={TITLE_MAX_LENGTH}
                placeholder="No que você está trabalhando?"
                defaultValue={defaultValue}
                errorId={error ? 'task-input-error' : undefined}
            />
            {error && (
                <p id="task-input-error" className={styles.error} role="alert">
                    {error}
                </p>
            )}
            <div className={styles.footer}>
                {children}
            </div>
        </form>
    )
}
