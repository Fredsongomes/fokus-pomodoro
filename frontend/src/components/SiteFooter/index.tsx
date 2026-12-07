import styles from './SiteFooter.module.css'

export function SiteFooter() {
    return (
        <footer className={styles.siteFooter}>
            <p className={styles.text}>
                Projeto fictício e sem fins comerciais. Desenvolvido por Fredson Gomes.
            </p>
        </footer>
    )
}
