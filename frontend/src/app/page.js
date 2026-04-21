"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { isAuthenticated, onAuthChange } from "../lib/storage";
import styles from "./page.module.css";

export default function Home() {
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const syncAuth = () => setAuthenticated(isAuthenticated());

    syncAuth();
    return onAuthChange(syncAuth);
  }, []);

  return (
    <section className={styles.page}>
      <div className={styles.hero}>
        <span className={styles.eyebrow}>Sistema DAS</span>
        <h2 className={styles.title}>Frontend final de la práctica 3 con NextJS</h2>
        <p className={styles.description}>
          Esta parte ya deja lista la autenticación, la persistencia de sesión y la
          gestión del perfil de usuario conectadas con el backend.
        </p>

        <div className={styles.actions}>
          {authenticated ? (
            <>
              <Link href="/profile" className={styles.primaryAction}>
                Ir a mi perfil
              </Link>
              <Link href="/chat" className={styles.secondaryAction}>
                Abrir chat
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.primaryAction}>
                Iniciar sesión
              </Link>
              <Link href="/register" className={styles.secondaryAction}>
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>

      <div className={styles.grid}>
        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Autenticación real</h3>
          <p className={styles.cardText}>
            Login y registro migrados desde la P2, con validaciones y conexión a los
            endpoints del backend.
          </p>
        </article>

        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Sesión persistente</h3>
          <p className={styles.cardText}>
            Guardado de tokens, cierre de sesión y refresco automático del access token.
          </p>
        </article>

        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Configuración de usuario</h3>
          <p className={styles.cardText}>
            Consulta del perfil, cambio de nombre, cambio de contraseña y contador de
            mensajes restantes.
          </p>
        </article>
      </div>
    </section>
  );
}
