
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const togglePassword = document.getElementById("togglePassword");
    const rememberMe = document.getElementById("rememberMe");
    const loginMessage = document.getElementById("loginMessage");
    const forgotPassword = document.getElementById("forgotPassword");

    if (!loginForm || !emailInput || !passwordInput) {
        console.error("Login form elements not found.");
        return;
    }

    if (togglePassword) {
        togglePassword.addEventListener("click", function () {
            const show = passwordInput.type === "password";
            passwordInput.type = show ? "text" : "password";
            togglePassword.textContent = show ? "Hide" : "Show";
        });
    }

    const savedEmail = localStorage.getItem("kathaverse-remembered-email");

    if (savedEmail) {
        emailInput.value = savedEmail;
        if (rememberMe) rememberMe.checked = true;
    }

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        if (!email || !password) {
            showMessage("Please enter email and password.", "error");
            return;
        }

        if (password.length < 6) {
            showMessage("Password must contain at least 6 characters.", "error");
            return;
        }

        if (rememberMe && rememberMe.checked) {
            localStorage.setItem("kathaverse-remembered-email", email);
        } else {
            localStorage.removeItem("kathaverse-remembered-email");
        }

        const demoUser = {
            name: email.split("@")[0],
            email: email,
            role: "reader"
        };

        const userData = JSON.stringify(demoUser);

        localStorage.setItem("kathaverse-demo-user", userData);
        sessionStorage.setItem("kathaverse-demo-user", userData);

        showMessage("Login successful! Opening KathaVerse...", "success");

        setTimeout(function () {
            window.location.href = "index.html";
        }, 1000);
    });

    if (forgotPassword) {
        forgotPassword.addEventListener("click", function (event) {
            event.preventDefault();
            showMessage(
                "Password recovery will be available in the full-stack version.",
                "error"
            );
        });
    }

    function showMessage(message, type) {
        if (!loginMessage) return;

        loginMessage.textContent = message;
        loginMessage.style.color =
            type === "success" ? "#7EE0A3" : "#FF8D9B";
    }

});
