"use client";

import styles from "./styles.module.css";

export default function LoadingState({
  title = "Cargando datos",
  description = "Espera un momento mientras recuperamos la información.",
}) {
  return (
    // Componente reutilizable para no duplicar estados de carga en varias paginas.
    <div className={styles.card} role="status" aria-live="polite">
      <div className={styles.spinner} />
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
    </div>
  );
}
