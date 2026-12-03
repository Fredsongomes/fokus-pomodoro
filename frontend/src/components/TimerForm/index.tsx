import type {ReactNode} from 'react'
import styles from './TimerForm.module.css'

export function TimerForm({children}: {children: ReactNode}) {
    return (
        <form className={styles.form}>
            {children}
        </form>
    )
}