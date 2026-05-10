import styles from "./styles.module.css";

export default function Footer() {
  return (
    // Pie comun para mantener identidad visual en todas las pantallas.
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p className={styles.text}>DAS Chat</p>
      </div>
    </footer>
  );
}
