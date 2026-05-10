"use client";

import styles from "./styles.module.css";

export default function ProfileForm({
  values,
  errors,
  message,
  messageType = "error",
  loading,
  onChange,
  onSubmit,
}) {
  return (
    // Formulario dedicado a editar datos basicos del usuario autenticado.
    <section className={styles.card}>
      <div className={styles.header}>
        <span className={styles.eyebrow}>Perfil</span>
        <h2 className={styles.title}>Datos de usuario</h2>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <label className={styles.field}>
          <span>Nombre de usuario</span>
          <input
            className={errors.username ? styles.inputError : styles.input}
            name="username"
            type="text"
            value={values.username}
            onChange={onChange}
          />
          {errors.username ? <small className={styles.error}>{errors.username}</small> : null}
        </label>

        <label className={styles.field}>
          <span>Email</span>
          <input
            className={errors.email ? styles.inputError : styles.input}
            name="email"
            type="email"
            value={values.email}
            onChange={onChange}
          />
          {errors.email ? <small className={styles.error}>{errors.email}</small> : null}
        </label>

        {message ? (
          <p className={messageType === "success" ? styles.success : styles.errorBanner}>
            {message}
          </p>
        ) : null}

        <button className={styles.button} type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>
    </section>
  );
}
