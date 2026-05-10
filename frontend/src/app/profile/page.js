"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import ErrorState from "@/components/ErrorState";
import LoadingState from "@/components/LoadingState";
import PasswordForm from "@/components/PasswordForm";
import ProfileForm from "@/components/ProfileForm";
import { clearSession, isAuthenticated } from "@/lib/storage";
import { validateEmail, validatePassword, validateUsername } from "@/lib/validators";
import { getErrorMessage, getFieldErrors } from "@/services/api";
import { changePassword, getProfile, updateProfile } from "@/services/user";
import { getUsage } from "@/services/usage";
import styles from "./profile.module.css";

// PAGINA: Perfil (`/profile`).
// VISUALMENTE: es la zona de configuracion de la cuenta. Arriba hay una cabecera
// con el titulo de la pantalla y una tarjeta con el uso de mensajes. Debajo
// aparecen dos formularios: uno para editar usuario/email y otro para cambiar contraseña.
const INITIAL_PASSWORDS = {
  oldPassword: "",
  newPassword: "",
};

export default function ProfilePage() {
  const router = useRouter();

  // ESTADO DE DATOS:
  // - `profile`: datos actuales del usuario.
  // - `usage`: cuota o consumo de mensajes.
  // - `loading`: controla la pantalla de carga inicial.
  // - `screenError`: error grande de la vista completa.
  const [profile, setProfile] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [screenError, setScreenError] = useState("");

  // ESTADO DE LOS DOS FORMULARIOS:
  // Se separan errores y mensajes de perfil y contraseña para que cada bloque
  // funcione de forma independiente dentro de la misma pagina.
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileMessageType, setProfileMessageType] = useState("error");
  const [passwordMessageType, setPasswordMessageType] = useState("error");
  const [passwordValues, setPasswordValues] = useState(INITIAL_PASSWORDS);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    // La vista de perfil es privada; si no hay sesion se redirige antes de cargar datos.
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    let active = true;

    async function loadData() {
      try {
        // Perfil y uso se cargan en paralelo porque ambas piezas se muestran juntas en la pagina.
        // Asi la pantalla tarda menos y solo usa un ciclo de carga principal.
        const [profileData, usageData] = await Promise.all([getProfile(), getUsage()]);

        if (!active) return;

        // Se adapta la respuesta del backend al shape concreto que esperan los formularios.
        setProfile({
          username: profileData.username ?? "",
          email: profileData.email ?? "",
        });
        setUsage(usageData);
        setScreenError("");
      } catch (error) {
        if (!active) return;

        if (error?.status === 401) {
          // Si el token ya no es valido, se limpia la sesion y se fuerza nuevo login.
          clearSession();
          router.replace("/login");
          return;
        }

        setScreenError(getErrorMessage(error, "No se han podido cargar tus datos."));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      // Esta bandera evita actualizar estado si el usuario sale de la pagina
      // antes de que terminen las peticiones asincronas.
      active = false;
    };
  }, [router]);

  const remainingMessages = useMemo(() => {
    // Este dato es derivado: no se guarda aparte para evitar inconsistencias con usage.
    if (!usage) return null;

    return Math.max(usage.messages_limit - usage.messages_used, 0);
  }, [usage]);

  function handleProfileChange(event) {
    const { name, value } = event.target;

    // Mantiene el formulario controlado y limpia mensajes antiguos al editar.
    // Solo toca el bloque de perfil; la parte de contraseña no se altera.
    setProfile((currentProfile) => ({ ...currentProfile, [name]: value }));
    setProfileErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setProfileMessage("");
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target;

    // La contraseña nueva no se mezcla con profile para separar responsabilidades y errores.
    setPasswordValues((currentValues) => ({ ...currentValues, [name]: value }));
    setPasswordErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setPasswordMessage("");
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();

    // Antes de guardar, se repiten en cliente las reglas basicas del backend.
    // Esto da feedback rapido al usuario y evita peticiones obvias con datos vacios o invalidos.
    const nextErrors = {
      username: validateUsername(profile.username),
      email: validateEmail(profile.email),
    };
    const hasErrors = Object.values(nextErrors).some(Boolean);

    setProfileErrors(nextErrors);

    if (hasErrors) {
      setProfileMessage("Revisa los datos antes de guardar.");
      setProfileMessageType("error");
      return;
    }

    setSavingProfile(true);
    setProfileMessage("");

    try {
      // Se hace PUT al endpoint de perfil y, si sale bien, se actualiza el formulario
      // con la respuesta confirmada por el backend.
      const updatedProfile = await updateProfile({
        username: profile.username.trim(),
        email: profile.email.trim(),
      });

      setProfile({
        username: updatedProfile.username ?? "",
        email: updatedProfile.email ?? "",
      });
      setProfileMessage("Perfil actualizado correctamente.");
      setProfileMessageType("success");
    } catch (error) {
      // Si el backend rechaza username o email, esos mensajes se reflejan en sus campos concretos.
      setProfileErrors((currentErrors) => ({ ...currentErrors, ...getFieldErrors(error) }));
      setProfileMessage(getErrorMessage(error, "No se ha podido actualizar el perfil."));
      setProfileMessageType("error");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    // La contraseña actual se valida por presencia en cliente; la correccion real la decide el backend.
    // La nueva contraseña, en cambio, si reutiliza la validacion local definida en `lib/validators`.
    const nextErrors = {
      oldPassword: passwordValues.oldPassword
        ? ""
        : "Debes introducir tu contraseña actual.",
      newPassword: validatePassword(passwordValues.newPassword),
    };
    const hasErrors = Object.values(nextErrors).some(Boolean);

    setPasswordErrors(nextErrors);

    if (hasErrors) {
      setPasswordMessage("Corrige los datos de la contraseña.");
      setPasswordMessageType("error");
      return;
    }

    setSavingPassword(true);
    setPasswordMessage("");

    try {
      // Ojo al mapeo: el backend usa snake_case, asi que aqui se traduce
      // desde los nombres del formulario (`oldPassword`, `newPassword`).
      await changePassword({
        old_password: passwordValues.oldPassword,
        new_password: passwordValues.newPassword,
      });

      setPasswordValues(INITIAL_PASSWORDS);
      setPasswordMessage("Contraseña actualizada correctamente.");
      setPasswordMessageType("success");
    } catch (error) {
      // El backend usa snake_case y el formulario camelCase, por eso hace falta mapear manualmente.
      const backendErrors = getFieldErrors(error);

      setPasswordErrors((currentErrors) => ({
        ...currentErrors,
        oldPassword: backendErrors.old_password || currentErrors.oldPassword,
        newPassword: backendErrors.new_password || currentErrors.newPassword,
      }));
      setPasswordMessage(
        getErrorMessage(error, "No se ha podido actualizar la contraseña."),
      );
      setPasswordMessageType("error");
    } finally {
      setSavingPassword(false);
    }
  }

  function retryLoad() {
    // Recargar la pagina es suficiente porque toda la informacion se obtiene al montar la vista.
    window.location.reload();
  }

  if (loading) {
    // Mientras no llegan perfil y uso, se muestra un estado de carga unificado.
    return (
      <LoadingState
        title="Cargando perfil"
        description="Estamos recuperando tus datos y el uso actual de mensajes."
      />
    );
  }

  if (screenError || !profile || !usage) {
    // Si falta cualquiera de los datos esenciales, se evita renderizar formularios a medias.
    return (
      <ErrorState
        title="No hemos podido cargar tu perfil"
        description={screenError || "Faltan datos para mostrar la configuración del usuario."}
        actionLabel="Reintentar"
        onAction={retryLoad}
      />
    );
  }

  return (
    // ESTRUCTURA VISUAL DE LA PAGINA:
    // 1. `hero`: cabecera con titulo y tarjeta de uso.
    // 2. `grid`: dos formularios independientes, perfil y contraseña.
    <section className={styles.page}>
      {/* Cabecera superior de configuracion. */}
      <div className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>Configuración</span>
          <h1 className={styles.title}>Gestiona tu cuenta</h1>
        </div>

        {/* Tarjeta-resumen de cuota: no edita nada, solo informa del uso actual. */}
        <div className={styles.usageCard}>
          {/* La tarjeta de uso resume el control de cuota sin mezclarlo con los formularios de perfil. */}
          <p className={styles.usageLabel}>Mensajes restantes</p>
          <p className={styles.usageValue}>{remainingMessages}</p>
          <p className={styles.usageMeta}>
            Usados {usage.messages_used} de {usage.messages_limit}
          </p>
          <p className={styles.usageMeta}>
            Reinicio:{" "}
            {new Intl.DateTimeFormat("es-ES", { dateStyle: "medium" }).format(
              new Date(usage.reset_date),
            )}
          </p>
        </div>
      </div>

      {/* Zona principal con los dos bloques editables de la cuenta. */}
      <div className={styles.grid}>
        <ProfileForm
          values={profile}
          errors={profileErrors}
          message={profileMessage}
          messageType={profileMessageType}
          loading={savingProfile}
          onChange={handleProfileChange}
          onSubmit={handleProfileSubmit}
        />

        <PasswordForm
          values={passwordValues}
          errors={passwordErrors}
          message={passwordMessage}
          messageType={passwordMessageType}
          loading={savingPassword}
          onChange={handlePasswordChange}
          onSubmit={handlePasswordSubmit}
        />
      </div>
    </section>
  );
}
