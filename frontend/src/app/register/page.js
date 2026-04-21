"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import AuthForm from "../../components/AuthForm";
import { isAuthenticated } from "../../lib/storage";
import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateUsername,
} from "../../lib/validators";
import { getErrorMessage, getFieldErrors } from "../../services/api";
import { registerUser } from "../../services/auth";
import styles from "./register.module.css";

const INITIAL_VALUES = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/profile");
    }
  }, [router]);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setMessage("");
  }

  function validateForm() {
    return {
      username: validateUsername(values.username),
      email: validateEmail(values.email),
      password: validatePassword(values.password),
      confirmPassword: validateConfirmPassword(values.password, values.confirmPassword),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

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
      await registerUser({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
        password2: values.confirmPassword,
      });

      router.push("/login?registered=1");
    } catch (error) {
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
