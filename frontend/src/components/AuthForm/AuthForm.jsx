"use client";

import Link from "next/link";

import styles from "./styles.module.css";

export default function AuthForm({
  mode,
  values,
  errors,
  message,
  messageType = "error",
  loading,
  onChange,
  onSubmit,
}) {
  // Un mismo componente cubre login y registro; solo cambia campos,
  // textos y llamadas del contenedor que lo usa.
  const isRegister = mode === "register";

  return (
    <section className={styles.wrapper}>
      <div className={styles.card}>
        <span className={styles.eyebrow}>{isRegister ? "Nueva cuenta" : "Acceso"}</span>
        <h2 className={styles.title}>{isRegister ? "Crear cuenta" : "Iniciar sesión"}</h2>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          {/* Los errores se pintan campo a campo para mezclar validacion local y respuesta del backend. */}
          <label className={styles.field}>
            <span>Usuario</span>
            <input
              autoComplete="username"
              className={errors.username ? styles.inputError : styles.input}
              name="username"
              type="text"
              value={values.username}
              onChange={onChange}
            />
            {errors.username ? <small className={styles.error}>{errors.username}</small> : null}
          </label>

          {isRegister ? (
            <label className={styles.field}>
              <span>Email</span>
              <input
                autoComplete="email"
                className={errors.email ? styles.inputError : styles.input}
                name="email"
                type="email"
                value={values.email}
                onChange={onChange}
              />
              {errors.email ? <small className={styles.error}>{errors.email}</small> : null}
            </label>
          ) : null}

          <label className={styles.field}>
            <span>Contraseña</span>
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              className={errors.password ? styles.inputError : styles.input}
              name="password"
              type="password"
              value={values.password}
              onChange={onChange}
            />
            {errors.password ? <small className={styles.error}>{errors.password}</small> : null}
          </label>

          {isRegister ? (
            <label className={styles.field}>
              <span>Confirmación de contraseña</span>
              <input
                autoComplete="new-password"
                className={errors.confirmPassword ? styles.inputError : styles.input}
                name="confirmPassword"
                type="password"
                value={values.confirmPassword}
                onChange={onChange}
              />
              {errors.confirmPassword ? (
                <small className={styles.error}>{errors.confirmPassword}</small>
              ) : null}
            </label>
          ) : null}

          {message ? (
            // Mensaje global para casos no ligados a un solo campo: exito de registro, credenciales invalidas, etc.
            <p className={messageType === "success" ? styles.success : styles.errorBanner}>
              {message}
            </p>
          ) : null}

          <button className={styles.submitButton} type="submit" disabled={loading}>
            {loading
              ? isRegister
                ? "Creando cuenta..."
                : "Entrando..."
              : isRegister
                ? "Registrarse"
                : "Entrar"}
          </button>
        </form>

        <p className={styles.footerText}>
          {isRegister ? "¿Ya tienes cuenta?" : "¿Todavía no tienes cuenta?"}{" "}
          <Link href={isRegister ? "/login" : "/register"} className={styles.footerLink}>
            {isRegister ? "Inicia sesión" : "Crear una cuenta"}
          </Link>
        </p>
      </div>

      <aside className={styles.sidePanel}>
        {/* Panel lateral puramente informativo para contextualizar la accion principal del formulario. */}
        <span className={styles.panelEyebrow}>{isRegister ? "Registro" : "Acceso"}</span>
        <h3 className={styles.panelTitle}>
          {isRegister ? "Empieza a usar tu cuenta" : "Vuelve a tus conversaciones"}
        </h3>
        <p className={styles.panelDescription}>
          {isRegister
            ? "Crea tu cuenta para acceder al chat y gestionar tu perfil."
            : "Inicia sesion para consultar tus chats y continuar donde lo dejaste."}
        </p>
        <div className={styles.panelHighlights}>
          <div className={styles.highlightCard}>
            <span className={styles.highlightLabel}>Perfil</span>
            <strong className={styles.highlightValue}>Actualizable</strong>
          </div>
          <div className={styles.highlightCard}>
            <span className={styles.highlightLabel}>Chats</span>
            <strong className={styles.highlightValue}>Siempre accesibles</strong>
          </div>
        </div>
      </aside>
    </section>
  );
}
