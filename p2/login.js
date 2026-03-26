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

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    showMessage("loginMessage", "", "");

    if (!isValidEmail(email)) {
      showMessage("loginMessage", "El email no es válido.", "error");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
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
          "loginMessage",
          data.message || "Credenciales incorrectas.",
          "error"
        );
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      showMessage("loginMessage", "Login correcto.", "success");

      // window.location.href = "chats.html";

    } catch (error) {
      showMessage("loginMessage", "No se pudo conectar con el servidor.", "error");
      console.error("Error en login:", error);
    }
  });
}