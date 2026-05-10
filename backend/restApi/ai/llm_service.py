import os
from typing import Dict, List

import ollama

OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")
MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:3b")

# Ejemplo de la variable mensajes:
# msgs: List[Dict[str, str]] = [
# {"role": "assistant", "content": "Eres un asistente útil que responde en español."},
# {"role": "user", "content": "Explícame qué es Docker en pocas líneas."},
# ]
#
#

SYS_PROMPT: List[Dict[str, str]] = [
    # El prompt del sistema fija el tono general del asistente para todas las conversaciones.
    {"role": "system", "content": "Eres un asistente útil que responde en español."},
]


def call_llm(messages: List[Dict[str, str]]) -> str:
    """
    Llama a Ollama con un historial de mensajes.
    Dicho historial no incluye el prompt del sistema.
    Se añade de manera manual
    """
    client = ollama.Client(host=OLLAMA_HOST)

    # El historial real del chat se complementa aqui con el mensaje de sistema
    # para no obligar a almacenarlo como si fuera una intervencion del usuario.
    messages_with_promt = SYS_PROMPT + messages

    response = client.chat(
        model=MODEL,
        messages=messages_with_promt,
    )

    return response["message"]["content"]
