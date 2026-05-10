"use client";

import styles from "./styles.module.css";

export default function PasswordForm({
  values,
  errors,
  message,
  messageType = "error",
  loading,
  onChange,
  onSubmit,
}) {
  return (
    // Este formulario separa la gestion de contraseña del perfil general
    // porque sus validaciones y mensajes de error son distintos.
    <section className={styles.card}>
      <div className={styles.header}>
        <span className={styles.eyebrow}>Seguridad</span>
        <h2 className={styles.title}>Cambiar contraseña</h2>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <label className={styles.field}>
          <span>Contraseña actual</span>
          <input
            className={errors.oldPassword ? styles.inputError : styles.input}
            name="oldPassword"
            type="password"
            value={values.oldPassword}
            onChange={onChange}
          />
          {errors.oldPassword ? (
            <small className={styles.error}>{errors.oldPassword}</small>
          ) : null}
        </label>

        <label className={styles.field}>
          <span>Nueva contraseña</span>
          <input
            className={errors.newPassword ? styles.inputError : styles.input}
            name="newPassword"
            type="password"
            value={values.newPassword}
            onChange={onChange}
          />
          {errors.newPassword ? (
            <small className={styles.error}>{errors.newPassword}</small>
          ) : null}
        </label>

        {message ? (
          <p className={messageType === "success" ? styles.success : styles.errorBanner}>
            {message}
          </p>
        ) : null}

        <button className={styles.button} type="submit" disabled={loading}>
          {loading ? "Actualizando..." : "Actualizar contraseña"}
        </button>
      </form>
    </section>
  );
}
