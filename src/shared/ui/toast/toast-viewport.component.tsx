import { cn } from '@/shared/lib/cn'
import { useToastStore } from './toast-store'
import styles from './toast.module.css'

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  if (toasts.length === 0) return null

  return (
    <div className={styles.viewport}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(styles.toast, toast.kind === 'success' ? styles.success : styles.error)}
          role="status"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            className={styles.close}
            onClick={() => dismiss(toast.id)}
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
