import logo from '../../assets/images/logo.png'
import styles from './Logo.module.css';

export function Logo() {
    return (
        <h1 className={styles.logo}>
            <img src={logo} alt="" />
        </h1>
    )
}