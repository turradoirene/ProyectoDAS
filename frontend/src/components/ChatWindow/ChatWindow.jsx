"use client";

import MessageInput from "./partials/MessageInput";
import MessageList from "./partials/MessageList";
import styles from "./styles.module.css";

export default function ChatWindow({
  activeChat,
  messages,
  loadingMessages,
  sendingMessage,
  error,
  hasChats,
  onSendMessage,
}) {
  // Si el chat no tiene titulo aun, se muestra un texto neutro en cabecera.
  const title = activeChat?.title || "Nuevo chat";

  return (
    <section className={styles.window}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Conversación</p>
          <h2 className={styles.title}>{title}</h2>
        </div>

        {sendingMessage && <span className={styles.statusBadge}>Generando respuesta...</span>}
      </header>

      <div className={styles.body}>
        {error && (
          // Los errores de carga y de envio se muestran dentro de la ventana
          // porque afectan directamente a la conversacion actual.
          <div className={styles.errorBox} role="alert">
            {error}
          </div>
        )}

        <MessageList
          messages={messages}
          loading={loadingMessages}
          hasChats={hasChats}
          hasActiveChat={Boolean(activeChat)}
        />
      </div>

      <MessageInput
        disabled={!activeChat || loadingMessages || sendingMessage}
        loading={sendingMessage}
        onSend={onSendMessage}
      />
    </section>
  );
}
