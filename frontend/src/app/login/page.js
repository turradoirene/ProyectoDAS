"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import AuthForm from "@/components/AuthForm";
import { isAuthenticated } from "@/lib/storage";
import { validateUsername } from "@/lib/validators";
import { getErrorMessage, getFieldErrors } from "@/services/api";
import { loginUser } from "@/services/auth";
import styles from "./login.module.css";

// PAGINA: Login (`/login`).
// VISUALMENTE: es la pantalla de acceso. Se ve un formulario principal
// para usuario y contraseña, y al lado un panel informativo con texto
// de apoyo y recordatorio de lo que podra hacer el usuario al entrar.
const INITIAL_VALUES = {
  username: "",
  password: "",
};

function LoginPageContent() {
  const router = useRouter();
  // `useSearchParams` permite leer cosas como `?registered=1` en la URL.
  const searchParams = useSearchParams();

  // ESTADO DEL FORMULARIO:
  // - `values`: lo que el usuario ha escrito.
  // - `errors`: errores por campo.
  // - `message`: mensaje general (exito o error global).
  // - `messageType`: tipo visual del mensaje.
  // - `isSubmitting`: bloquea el envio mientras se espera al backend.
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Se lee una query string simple para mostrar feedback tras un registro exitoso.
  // Aqui no se navega: solo se interpreta la URL para decidir si hay que mostrar
  // el aviso "ya puedes iniciar sesion".
  const registered = useMemo(() => searchParams.get("registered") === "1", [searchParams]);

  useEffect(() => {
    // Evita que un usuario ya autenticado vuelva a la pantalla de login.
    // Si ya tiene token, esta vista deja de tener sentido y se le manda al perfil.
    if (isAuthenticated()) {
      router.replace("/profile");
    }
  }, [router]);

  useEffect(() => {
    // Este efecto solo sirve para pintar un mensaje de exito tras venir del registro.
    if (registered) {
      setMessage("Usuario registrado correctamente. Ya puedes iniciar sesión.");
      setMessageType("success");
    }
  }, [registered]);

  function handleChange(event) {
    const { name, value } = event.target;

    // Cada cambio limpia solo el error del campo editado y cualquier mensaje global anterior.
    // `name` coincide con el atributo `name` del input, por eso se puede actualizar
    // dinamicamente `username` o `password` con la misma funcion.
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setMessage("");
  }

  function validateForm() {
    // La validacion en cliente es minima; el resto lo confirma el backend.
    // Aqui solo se comprueba que el formulario tenga la forma basica correcta.
    return {
      username: validateUsername(values.username),
      password: values.password ? "" : "La contraseña es obligatoria.",
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // Primero se valida localmente para evitar peticiones innecesarias.
    // Si algo ya esta mal en frontend, se avisa al usuario sin llamar a la API.
    const nextErrors = validateForm();
    const hasErrors = Object.values(nextErrors).some(Boolean);

    setErrors(nextErrors);

    if (hasErrors) {
      setMessage("Revisa los campos marcados antes de continuar.");
      setMessageType("error");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      // Si el login es correcto, la sesion queda guardada dentro de loginUser.
      // Ese guardado ocurre en `services/auth.js`, no en este componente.
      await loginUser({
        username: values.username.trim(),
        password: values.password,
      });

      // Tras iniciar sesion se manda al usuario a su zona privada principal.
      router.push("/profile");
    } catch (error) {
      // Se combinan errores de campo y mensaje general para cubrir todos los formatos del backend.
      setErrors((currentErrors) => ({ ...currentErrors, ...getFieldErrors(error) }));
      setMessage(getErrorMessage(error, "No se ha podido iniciar sesión."));
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    // VISUALMENTE este `section` solo actua como contenedor de la pantalla de login.
    // El formulario real y el panel lateral se renderizan dentro de `AuthForm`.
    <section className={styles.page}>
      <AuthForm
        mode="login"
        values={values}
        errors={errors}
        message={message}
        messageType={messageType}
        loading={isSubmitting}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />
    </section>
  );
}

export default function LoginPage() {
  return (
    // Suspense es necesario porque useSearchParams es asincrono en App Router.
    // Mientras Next resuelve esos parametros, se pinta un contenedor vacio con el mismo layout.
    <Suspense fallback={<section className={styles.page} />}>
      <LoginPageContent />
    </Suspense>
  );
}
