"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import AuthForm from "@/components/AuthForm";
import { isAuthenticated } from "@/lib/storage";
import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/validators";
import { getErrorMessage, getFieldErrors } from "@/services/api";
import { registerUser } from "@/services/auth";
import styles from "./register.module.css";

// PAGINA: Registro (`/register`).
// VISUALMENTE: es muy parecida al login, pero con mas campos. Se ve
// un formulario para crear cuenta y un panel lateral que explica
// para que sirve registrarse en la app.
const INITIAL_VALUES = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const router = useRouter();

  // ESTADO DEL FORMULARIO DE REGISTRO:
  // - `values`: datos escritos en los inputs.
  // - `errors`: mensajes por campo.
  // - `message`: mensaje general debajo de los campos.
  // - `isSubmitting`: desactiva el boton mientras llega la respuesta.
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Si ya existe una sesion, no tiene sentido permitir volver a registrarse desde esta vista.
    // En ese caso se redirige al perfil para mantener una navegacion coherente.
    if (isAuthenticated()) {
      router.replace("/profile");
    }
  }, [router]);

  function handleChange(event) {
    const { name, value } = event.target;

    // Igual que en login, se limpia el error del campo modificado para no dejar mensajes obsoletos.
    // Como el `name` del input coincide con la clave en `values`, una sola funcion
    // sirve para los cuatro campos del formulario.
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setMessage("");
  }

  function validateForm() {
    // Se validan los cuatro campos en cliente para dar feedback inmediato antes de llamar a la API.
    // Esta funcion no envia nada: solo construye un objeto de errores.
    return {
      username: validateUsername(values.username),
      email: validateEmail(values.email),
      password: validatePassword(values.password),
      confirmPassword: validateConfirmPassword(values.password, values.confirmPassword),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // El formulario solo envia datos al backend si toda la validacion local esta en verde.
    // `some(Boolean)` comprueba si alguno de los mensajes de error tiene contenido.
    const nextErrors = validateForm();
    const hasErrors = Object.values(nextErrors).some(Boolean);

    setErrors(nextErrors);

    if (hasErrors) {
      setMessage("Corrige los errores del formulario para registrarte.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      // Ojo: el backend espera `password2`, por eso aqui se transforma
      // `confirmPassword` antes de enviar la peticion.
      await registerUser({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
        password2: values.confirmPassword,
      });

      // Si el registro sale bien, no se inicia sesion automaticamente:
      // se redirige al login con un flag en la URL para enseñar un mensaje.
      router.push("/login?registered=1");
    } catch (error) {
      // Se traduce la forma de errores del backend al naming usado por el formulario.
      const backendFieldErrors = getFieldErrors(error);

      setErrors((currentErrors) => ({
        ...currentErrors,
        username: backendFieldErrors.username || currentErrors.username,
        email: backendFieldErrors.email || currentErrors.email,
        password:
          backendFieldErrors.password ||
          backendFieldErrors.non_field_errors ||
          currentErrors.password,
        confirmPassword: backendFieldErrors.password2 || currentErrors.confirmPassword,
      }));
      setMessage(getErrorMessage(error, "No se ha podido completar el registro."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    // Igual que en login, esta pagina delega casi toda la parte visual del formulario
    // en el componente reutilizable `AuthForm`.
    <section className={styles.page}>
      <AuthForm
        mode="register"
        values={values}
        errors={errors}
        message={message}
        loading={isSubmitting}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
