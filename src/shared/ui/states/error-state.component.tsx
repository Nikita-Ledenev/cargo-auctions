import type { ReactNode } from 'react'
import styles from './states.module.css'

interface ErrorStateProps {
  title?: string
  description?: string
  action?: ReactNode
}

export function ErrorState({ title = 'Что-то пошло не так', description, action }: ErrorStateProps) {
  return (
    <div className={styles.state} role="alert">
      <div className={styles.iconDanger} aria-hidden>
        !
      </div>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
