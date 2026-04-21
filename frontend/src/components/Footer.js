import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p className={styles.text}>
          Desarrollo de Apps y Servicios · Práctica 3
        </p>
      </div>
    </footer>
  );
}