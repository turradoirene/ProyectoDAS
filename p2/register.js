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

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    showMessage("registerMessage", "", "");

    if (username === "") {
      showMessage("registerMessage", "El nombre de usuario es obligatorio.", "error");
      return;
    }

    if (!isValidEmail(email)) {
      showMessage("registerMessage", "El email no es válido.", "error");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("registerMessage", "Las contraseñas no coinciden.", "error");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username,
          email: email,
          password: password,
          password2: confirmPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        let errorMessage = "Error al registrar el usuario.";

        if (data.username) {
          errorMessage = `Usuario: ${data.username.join(", ")}`;
        } else if (data.email) {
          errorMessage = `Email: ${data.email.join(", ")}`;
        } else if (data.password) {
          errorMessage = `Contraseña: ${data.password.join(", ")}`;
        } else if (data.password2) {
          errorMessage = `Confirmación: ${data.password2.join(", ")}`;
        } else if (data.detail) {
          errorMessage = data.detail;
        }

        showMessage("registerMessage", errorMessage, "error");
        return;
      }

      showMessage("registerMessage", "Usuario registrado correctamente.", "success");

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);

    } catch (error) {
      showMessage("registerMessage", "Error al realizar el registro.", "error");
      console.error("Error en registro:", error);
    }
  });
}