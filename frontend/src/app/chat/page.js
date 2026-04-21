"use client";

import Link from "next/link";

import styles from "./chat.module.css";

export default function ChatPage() {
  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <span className={styles.eyebrow}>Chat</span>
        <h2 className={styles.title}>La interfaz completa del chat va en una rama aparte</h2>
        <p className={styles.description}>
          Esta ruta queda operativa para que el proyecto compile y se pueda seguir
          integrando el resto de la práctica sin bloquear el frontend.
        </p>
        <Link href="/profile" className={styles.link}>
          Volver al perfil
        </Link>
      </div>
    </section>
  );
}
