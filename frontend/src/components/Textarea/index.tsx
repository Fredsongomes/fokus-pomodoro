import styles from './Textarea.module.css'

interface TextareaProps {
    id: string
    name: string
    placeholder?: string
    required?: boolean
    minLength?: number
    maxLength?: number
    defaultValue?: string
    errorId?: string
}

export function Textarea({id, name, placeholder, required, minLength, maxLength, defaultValue, errorId}: TextareaProps) {
    return (
        <textarea
            className={styles.textarea}
            id={id}
            name={name}
            required={required}
            minLength={minLength}
            maxLength={maxLength}
            placeholder={placeholder}
            defaultValue={defaultValue}
            aria-invalid={errorId ? true : undefined}
            aria-describedby={errorId}
        />
    )
}
