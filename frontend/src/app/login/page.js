"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import AuthForm from "../../components/AuthForm";
import { validateUsername } from "../../lib/validators";
import { isAuthenticated } from "../../lib/storage";
import { loginUser } from "../../services/auth";
import { getErrorMessage, getFieldErrors } from "../../services/api";
import styles from "./login.module.css";

const INITIAL_VALUES = {
  username: "",
  password: "",
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const registered = useMemo(
    () => searchParams.get("registered") === "1",
    [searchParams],
  );

  useEffect(() => {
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

    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setMessage("");
  }

  function validateForm() {
    return {
      username: validateUsername(values.username),
      password: values.password ? "" : "La contraseña es obligatoria.",
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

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
      await loginUser({
        username: values.username.trim(),
        password: values.password,
      });

      router.push("/profile");
    } catch (error) {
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
