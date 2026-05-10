"use client";

import styles from "./styles.module.css";

export default function ErrorState({
  title = "Ha ocurrido un error",
  description = "No ha sido posible completar la operación.",
  actionLabel,
  onAction,
}) {
  return (
    // Estado de error generico con accion opcional para reintentar desde la propia vista.
    <div className={styles.card} role="alert">
      <span className={styles.badge}>Error</span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>

      {actionLabel && onAction ? (
        // El boton solo se pinta cuando la pantalla puede ofrecer una recuperacion real.
        <button type="button" className={styles.button} onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
