"use client";

import styles from "./styles.module.css";

function formatDate(value) {
  // La fecha del sidebar se presenta resumida para que quepa junto al titulo del chat.
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

export default function ChatSidebar({
  chats,
  selectedChatId,
  loading,
  onSelectChat,
  onCreateChat,
  onDeleteChat,
  createError,
  deleteError,
  loadError,
  creatingChat,
  deletingChatId,
}) {
  return (
    // El sidebar concentra las acciones de gestion de conversaciones:
    // listar, seleccionar, crear y borrar chats.
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Workspace</p>
          <h1 className={styles.title}>Tus chats</h1>
        </div>

        <button
          type="button"
          className={styles.newChatButton}
          onClick={onCreateChat}
          disabled={creatingChat}
        >
          {creatingChat ? "Creando..." : "Nuevo chat"}
        </button>
      </div>

      {(loadError || createError || deleteError) && (
        <div className={styles.errorBox} role="alert">
          {loadError || createError || deleteError}
        </div>
      )}

      <div className={styles.listContainer}>
        {loading ? (
          <div className={styles.stateBox}>Cargando chats...</div>
        ) : chats.length === 0 ? (
          // Estado vacio inicial cuando el usuario aun no ha creado conversaciones.
          <div className={styles.stateBox}>
            <p className={styles.emptyTitle}>Todavía no tienes chats</p>
            <p className={styles.emptyText}>Crea uno nuevo para empezar a conversar.</p>
          </div>
        ) : (
          <ul className={styles.chatList}>
            {chats.map((chat) => {
              // Se usa el ultimo mensaje como resumen rapido y, si no existe,
              // se cae al titulo o a un texto por defecto.
              const isSelected = chat.id === selectedChatId;
              const preview =
                chat.messages?.[chat.messages.length - 1]?.content ||
                (chat.title ? `Tema: ${chat.title}` : "Sin mensajes todavía");

              return (
                <li key={chat.id}>
                  <button
                    type="button"
                    className={`${styles.chatItem} ${isSelected ? styles.chatItemActive : ""}`}
                    onClick={() => onSelectChat(chat.id)}
                  >
                    {/* Este boton cambia el chat activo y hace que la ventana cargue su detalle. */}
                    <div className={styles.chatMeta}>
                      <span className={styles.chatName}>{chat.title || "Chat sin título"}</span>
                      <span className={styles.chatDate}>{formatDate(chat.created_at)}</span>
                    </div>

                    <span className={styles.chatPreview}>{preview}</span>
                  </button>

                  <button
                    type="button"
                    className={styles.deleteButton}
                    onClick={() => onDeleteChat(chat.id)}
                    disabled={deletingChatId === chat.id}
                    aria-label={`Borrar chat ${chat.title || chat.id}`}
                  >
                    {/* El borrado se deshabilita mientras ese chat concreto se esta eliminando. */}
                    {deletingChatId === chat.id ? "..." : "Borrar"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
