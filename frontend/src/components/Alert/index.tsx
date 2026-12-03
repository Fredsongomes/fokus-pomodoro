import type {ReactNode} from 'react'
import styles from './Alert.module.css'

interface AlertProps {
    children: ReactNode
    variant?: 'error' | 'info'
    action?: ReactNode
}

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
