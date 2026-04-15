import styles from "./Header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <h1 className={styles.title}>DAS Chat</h1>
        <p className={styles.subtitle}>Práctica 3 · React y NextJS</p>
      </div>
    </header>
  );
}