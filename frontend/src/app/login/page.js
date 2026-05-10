"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import AuthForm from "@/components/AuthForm";
import { isAuthenticated } from "@/lib/storage";
import { validateUsername } from "@/lib/validators";
import { getErrorMessage, getFieldErrors } from "@/services/api";
import { loginUser } from "@/services/auth";
import styles from "./login.module.css";

const INITIAL_VALUES = {
  username: "",
  password: "",
};

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Se lee una query string simple para mostrar feedback tras un registro exitoso.
  const registered = useMemo(() => searchParams.get("registered") === "1", [searchParams]);

  useEffect(() => {
    // Evita que un usuario ya autenticado vuelva a la pantalla de login.
    if (isAuthenticated()) {
      router.replace("/profile");
    }
  }, [router]);

  useEffect(() => {
    if (registered) {
      setMessage("Usuario registrado correctamente. Ya puedes iniciar sesión.");
      setMessageType("success");
    }
  }, [registered]);

  function handleChange(event) {
    const { name, value } = event.target;

    // Cada cambio limpia solo el error del campo editado y cualquier mensaje global anterior.
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setMessage("");
  }

  function validateForm() {
    // La validacion en cliente es minima; el resto lo confirma el backend.
    return {
      username: validateUsername(values.username),
      password: values.password ? "" : "La contraseña es obligatoria.",
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // Primero se valida localmente para evitar peticiones innecesarias.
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
      await loginUser({
        username: values.username.trim(),
        password: values.password,
      });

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
    <Suspense fallback={<section className={styles.page} />}>
      <LoginPageContent />
    </Suspense>
  );
}
