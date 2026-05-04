"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "../MessageBubble";
import styles from "./styles.module.css";

export default function MessageList({ messages, loading, hasChats, hasActiveChat }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  if (!hasChats) {
    return (
      <div className={styles.emptyState}>
        <h3>Empieza una conversación</h3>
        <p>Crea tu primer chat desde la barra lateral para empezar.</p>
      </div>
    );
  }

  if (!hasActiveChat) {
    return (
      <div className={styles.emptyState}>
        <h3>Selecciona un chat</h3>
        <p>Cuando elijas una conversación, verás aquí todos sus mensajes.</p>
      </div>
    );
  }

  if (loading) {
    return <div className={styles.loadingState}>Cargando mensajes...</div>;
  }

  if (messages.length === 0) {
    return (
      <div className={styles.emptyState}>
        <h3>Sin mensajes todavía</h3>
        <p>Escribe el primer mensaje y el modelo responderá en este mismo chat.</p>
      </div>
    );
  }

  return (
    <div className={styles.messages}>
      {messages.map((message) => (
        <MessageBubble
          key={message.id ?? `${message.role}-${message.created_at}`}
          message={message}
        />
      ))}
      <div ref={endRef} />
    </div>
  );
}
