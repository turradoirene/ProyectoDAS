"use client";

import { useState } from "react";
import styles from "./styles.module.css";

export default function MessageInput({ disabled, loading, onSend }) {
  const [value, setValue] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Se evita enviar contenido vacio o lanzar peticiones duplicadas mientras hay una en curso.
    const trimmedValue = value.trim();
    if (!trimmedValue || disabled || loading) {
      return;
    }

    const sent = await onSend(trimmedValue);

    if (sent) {
      setValue("");
    }
  };

  const isSubmitDisabled = disabled || loading || value.trim().length === 0;

  return (
    // El formulario se mantiene controlado para limpiar el textarea solo cuando el envio ha tenido exito.
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor="chat-message">
        Escribe tu mensaje
      </label>

      <div className={styles.controls}>
        <textarea
          id="chat-message"
          className={styles.textarea}
          placeholder="Pregunta algo, continúa la conversación o pide una nueva idea..."
          value={value}
          onChange={(event) => setValue(event.target.value)}
          rows={1}
          disabled={disabled}
        />

        <button type="submit" className={styles.submitButton} disabled={isSubmitDisabled}>
          {loading ? "Enviando..." : "Enviar"}
        </button>
      </div>
    </form>
  );
}
