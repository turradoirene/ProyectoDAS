const API_BASE_URL = "http://localhost:8000";

function showMessage(elementId, text, type) {
  const messageElement = document.getElementById(elementId);
  if (!messageElement) return;

  messageElement.textContent = text;
  messageElement.className = `message ${type}`;
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    showMessage("loginMessage", "", "");

    if (username === "") {
      showMessage("loginMessage", "El nombre de usuario es obligatorio.", "error");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username,
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(
          "loginMessage",
          data.detail || "Credenciales incorrectas.",
          "error"
        );
        return;
      }

      if (data.access) {
        localStorage.setItem("access", data.access);
      }

      if (data.refresh) {
        localStorage.setItem("refresh", data.refresh);
      }

      showMessage("loginMessage", "Login correcto.", "success");

      // window.location.href = "index.html";

    } catch (error) {
      showMessage("loginMessage", "Error al realizar el login.", "error");
      console.error("Error en login:", error);
    }
  });
}