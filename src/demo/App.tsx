import { Button } from '../components/Button';
import { ToastProvider } from '../components/Toast';
import { useTheme } from '../hooks/useTheme';
import styles from './App.module.css';
import { ComponentGallery } from './ComponentGallery';
import { DataGridDemo } from './DataGridDemo';

export interface AppProps {
  githubUrl?: string;
}

export function App({
  githubUrl = 'https://github.com/accessible-ui/accessible-ui-datagrid',
}: AppProps) {
  const { theme, toggleTheme } = useTheme('light');

  return (
    <ToastProvider>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <div className={styles.brand}>
              <h1 className={styles.brandTitle}>Accessible UI</h1>
              <span className={styles.brandBadge}>100K Data Grid</span>
            </div>

            <nav aria-label="Primary navigation" className={styles.nav}>
              <a href="#data-grid" className={styles.navLink}>
                Data Grid
              </a>
              <a href="#components" className={styles.navLink}>
                Components
              </a>
            </nav>

            <div className={styles.headerActions}>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTheme}
                aria-pressed={theme === 'dark'}
                data-testid="theme-toggle"
              >
                {theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
              </Button>
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className={styles.githubLink}
              >
                GitHub
              </a>
            </div>
          </div>
        </header>

        <main className={styles.main}>
          <DataGridDemo />
          <ComponentGallery />
        </main>

        <footer className={styles.footer}>
          Accessible UI Component Library &amp; High-Performance Virtualized Data Grid
        </footer>
      </div>
    </ToastProvider>
  );
}
