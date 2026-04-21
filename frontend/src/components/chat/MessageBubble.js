"use client";

import styles from "./MessageBubble.module.css";

function formatTime(value) {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <article className={`${styles.messageRow} ${isUser ? styles.userRow : styles.assistantRow}`}>
      <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.assistantBubble}`}>
        <p className={styles.content}>{message.content}</p>
        <span className={styles.meta}>
          {isUser ? "Tú" : "Modelo"}
          {message.created_at ? ` · ${formatTime(message.created_at)}` : ""}
        </span>
      </div>
    </article>
  );
}
