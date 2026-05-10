"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { isAuthenticated, onAuthChange } from "../lib/storage";
import styles from "./page.module.css";

// PAGINA: Inicio general de la web (`/`).
// VISUALMENTE: es la portada. Arriba muestra un bloque grande de bienvenida
// con botones principales, y debajo una fila de tarjetas que resumen
// las funciones de la aplicacion.
export default function Home() {
  // Este estado solo guarda si ahora mismo el usuario tiene sesion abierta
  // para decidir a donde apuntan los botones principales de la portada.
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    // La portada adapta sus llamadas a la accion segun el estado de sesion actual.
    // `syncAuth` lee localStorage a traves de `isAuthenticated` y actualiza la UI.
    const syncAuth = () => setAuthenticated(isAuthenticated());

    // Al entrar en la pagina se sincroniza una vez...
    syncAuth();
    // ...y luego se deja escuchando cambios de login/logout para que la portada
    // se actualice sola sin necesidad de recargar.
    return onAuthChange(syncAuth);
  }, []);

  return (
    // ESTRUCTURA VISUAL:
    // 1. `hero`: gran bloque de bienvenida con texto y botones.
    // 2. `grid`: tarjetas-resumen con las tres areas principales de la app.
    <section className={styles.page}>
      {/* Bloque superior "hero": presenta la app y ofrece la accion principal. */}
      <div className={styles.hero}>
        <span className={styles.eyebrow}>DAS</span>
        <h2 className={styles.title}>Bienvenidos a DAS Chat</h2>
        <p className={styles.description}>
          Accede a tu cuenta para consultar tus chats y gestionar tu perfil.
        </p>

        {/* Los botones cambian segun haya sesion o no. */}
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

      {/* Bloque inferior: tarjetas simples que explican de un vistazo que ofrece la web. */}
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
