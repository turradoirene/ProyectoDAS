"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { logoutUser } from "../services/auth";
import { isAuthenticated, onAuthChange } from "../lib/storage";
import styles from "./Header.module.css";

function getLinkClass(currentPath, href, baseClass, activeClass) {
  return currentPath === href ? `${baseClass} ${activeClass}` : baseClass;
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const syncAuth = () => setAuthenticated(isAuthenticated());

    syncAuth();
    return onAuthChange(syncAuth);
  }, []);

  function handleLogout() {
    logoutUser();
    router.push("/login");
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.brand}>
          <span className={styles.kicker}>Práctica 3</span>
          <h1 className={styles.title}>DAS Chat</h1>
          <p className={styles.subtitle}>React, NextJS y consumo de servicios</p>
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
