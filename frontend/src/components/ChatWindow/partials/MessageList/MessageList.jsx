"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "../MessageBubble";
import styles from "./styles.module.css";

export default function MessageList({ messages, loading, hasChats, hasActiveChat }) {
  const endRef = useRef(null);

  useEffect(() => {
    // Tras cada cambio relevante se hace scroll al final para mostrar el ultimo mensaje.
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  if (!hasChats) {
    // Primer estado vacio: todavia no existe ninguna conversacion.
    return (
      <div className={styles.emptyState}>
        <h3>Empieza una conversación</h3>
        <p>Crea tu primer chat desde la barra lateral para empezar.</p>
      </div>
    );
  }

  if (!hasActiveChat) {
    // Segundo estado vacio: hay chats creados pero ninguno seleccionado.
    return (
      <div className={styles.emptyState}>
        <h3>Selecciona un chat</h3>
        <p>Cuando elijas una conversación, verás aquí todos sus mensajes.</p>
      </div>
    );
  }

  if (loading) {
    // Mientras se recupera el detalle del chat, se evita mostrar contenido obsoleto.
    return <div className={styles.loadingState}>Cargando mensajes...</div>;
  }

  if (messages.length === 0) {
    // Estado intermedio: el chat existe pero aun no tiene mensajes.
    return (
      <div className={styles.emptyState}>
        <h3>Sin mensajes todavía</h3>
        <p>Escribe el primer mensaje y el modelo responderá en este mismo chat.</p>
      </div>
    );
  }

  return (
    <div className={styles.messages}>
      {/* Cada mensaje se renderiza con una clave estable para que React conserve bien el historial. */}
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
