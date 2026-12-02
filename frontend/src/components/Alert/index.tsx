import type {ReactNode} from 'react'
import styles from './Alert.module.css'

interface AlertProps {
    children: ReactNode
    /** "error" é anunciado na hora por leitores de tela; "info" (ex.: carregando) de forma educada. */
    variant?: 'error' | 'info'
    action?: ReactNode
}

/** Mensagem acima da lista de tarefas: erro da API ou "carregando". */
export function Alert({children, variant = 'error', action}: AlertProps) {
    return (
        <div
            className={`${styles.alert} ${styles[variant]}`}
            role={variant === 'error' ? 'alert' : 'status'}
        >
            <p className={styles.message}>{children}</p>
            {action}
        </div>
    )
}
