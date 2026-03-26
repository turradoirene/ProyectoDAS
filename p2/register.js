const API_BASE_URL = "http://localhost:8000";

function showMessage(elementId, text, type) {
  const messageElement = document.getElementById(elementId);
  if (!messageElement) return;

  messageElement.textContent = text;
  messageElement.className = `message ${type}`;
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    showMessage("registerMessage", "", "");

    if (!isValidEmail(email)) {
      showMessage("registerMessage", "El email no es válido.", "error");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("registerMessage", "Las contraseñas no coinciden.", "error");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(
          "registerMessage",
          data.message || "Error al registrar el usuario.",
          "error"
        );
        return;
      }

      showMessage("registerMessage", "Usuario registrado correctamente.", "success");

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);

    } catch (error) {
      showMessage("registerMessage", "No se pudo conectar con el servidor.", "error");
      console.error("Error en registro:", error);
    }
  });
}