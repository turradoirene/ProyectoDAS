"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { logoutUser } from "@/services/auth";
import { isAuthenticated, onAuthChange } from "@/lib/storage";
import styles from "./styles.module.css";

function getLinkClass(currentPath, href, baseClass, activeClass) {
  // Centraliza la logica visual del enlace activo para no repetir condiciones en cada link.
  return currentPath === href ? `${baseClass} ${activeClass}` : baseClass;
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    // El header escucha cambios de sesion para actualizar el menu
    // aunque el login o logout ocurran desde otra pantalla.
    const syncAuth = () => setAuthenticated(isAuthenticated());

    syncAuth();
    return onAuthChange(syncAuth);
  }, []);

  function handleLogout() {
    // Tras cerrar sesion se redirige al login para evitar que el usuario permanezca en rutas privadas.
    logoutUser();
    router.push("/login");
  }

  return (
    // La cabecera cambia sus acciones segun el usuario este autenticado o no.
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.brand}>
          <span className={styles.kicker}>DAS</span>
          <h1 className={styles.title}>DAS Chat</h1>
        </Link>

        <nav className={styles.nav} aria-label="Navegación principal">
          <Link
            href="/"
            className={getLinkClass(pathname, "/", styles.link, styles.linkActive)}
          >
            Inicio
          </Link>

          {authenticated ? (
            <>
              <Link
                href="/profile"
                className={getLinkClass(
                  pathname,
                  "/profile",
                  styles.link,
                  styles.linkActive,
                )}
              >
                Perfil
              </Link>

              <Link
                href="/chat"
                className={getLinkClass(
                  pathname,
                  "/chat",
                  styles.link,
                  styles.linkActive,
                )}
              >
                Chat
              </Link>

              <button type="button" className={styles.logoutButton} onClick={handleLogout}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={getLinkClass(
                  pathname,
                  "/login",
                  styles.link,
                  styles.linkActive,
                )}
              >
                Login
              </Link>

              <Link href="/register" className={styles.ctaLink}>
                Registro
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
