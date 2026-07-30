import { Link, Outlet } from '@tanstack/react-router'
import { CURRENT_USER } from '@/shared/config/session'
import { ToastViewport } from '@/shared/ui'
import styles from './root-layout.module.css'

export function RootLayout() {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <Link to="/auctions" className={styles.logo}>
            Грузовые аукционы
          </Link>
          <span className={styles.user}>{CURRENT_USER.organizationName}</span>
        </div>
      </header>
      <div className={`${styles.container} ${styles.main}`}>
        <Outlet />
      </div>
      <ToastViewport />
    </>
  )
}
