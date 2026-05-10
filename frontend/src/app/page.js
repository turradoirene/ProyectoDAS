"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { isAuthenticated, onAuthChange } from "../lib/storage";
import styles from "./page.module.css";

export default function Home() {
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    // La portada adapta sus llamadas a la accion segun el estado de sesion actual.
    const syncAuth = () => setAuthenticated(isAuthenticated());

    syncAuth();
    return onAuthChange(syncAuth);
  }, []);

  return (
    <section className={styles.page}>
      <div className={styles.hero}>
        <span className={styles.eyebrow}>DAS</span>
        <h2 className={styles.title}>Bienvenidos a DAS Chat</h2>
        <p className={styles.description}>
          Accede a tu cuenta para consultar tus chats y gestionar tu perfil.
        </p>

        <div className={styles.actions}>
          {authenticated ? (
            // Si ya hay sesion abierta, la portada prioriza accesos directos al uso real de la app.
            <>
              <Link href="/profile" className={styles.primaryAction}>
                Ir a mi perfil
              </Link>
              <Link href="/chat" className={styles.secondaryAction}>
                Abrir chat
              </Link>
            </>
          ) : (
            // Si no hay sesion, la portada actua como punto de entrada a autenticacion.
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
        {/* Estas tarjetas resumen las tres capacidades principales de la aplicacion. */}
        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Acceso</h3>
          <p className={styles.cardText}>Inicia sesión o crea tu cuenta para continuar.</p>
        </article>

        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Chats</h3>
          <p className={styles.cardText}>Consulta tus conversaciones y crea una nueva.</p>
        </article>

        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Perfil</h3>
          <p className={styles.cardText}>Actualiza tus datos y cambia tu contraseña.</p>
        </article>
      </div>
    </section>
  );
}
