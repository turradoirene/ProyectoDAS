export function validateUsername(username) {
  // Validacion minima en cliente para evitar peticiones innecesarias.
  const value = username.trim();

  if (!value) {
    return "El nombre de usuario es obligatorio.";
  }

  return "";
}

export function validateEmail(email) {
  // Se aplica una validacion basica de formato antes de delegar en el backend.
  const value = email.trim();

  if (!value) {
    return "El email es obligatorio.";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(value)) {
    return "Introduce un email válido.";
  }

  return "";
}

export function validatePassword(password) {
  // Las reglas replican las restricciones principales del backend para dar feedback inmediato.
  if (!password) {
    return "La contraseña es obligatoria.";
  }

  if (password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }

  if (!/[A-Z]/.test(password)) {
    return "La contraseña debe incluir al menos una mayúscula.";
  }

  if (!/[a-z]/.test(password)) {
    return "La contraseña debe incluir al menos una minúscula.";
  }

  return "";
}

export function validateConfirmPassword(password, confirmPassword) {
  // Este chequeo solo tiene sentido en formularios que piden confirmacion explicita.
  if (!confirmPassword) {
    return "Debes confirmar la contraseña.";
  }

  if (password !== confirmPassword) {
    return "Las contraseñas no coinciden.";
  }

  return "";
}
