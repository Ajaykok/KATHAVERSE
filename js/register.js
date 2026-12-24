
// =======================================
// KATHAVERSE - REGISTER PAGE JAVASCRIPT
// =======================================

document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");

    const fullName = document.getElementById("fullName");
    const email = document.getElementById("registerEmail");
    const college = document.getElementById("collegeName");

    const password = document.getElementById("registerPassword");
    const confirmPassword = document.getElementById("confirmPassword");

    const termsAccepted = document.getElementById("termsAccepted");
    const registerMessage = document.getElementById("registerMessage");

    // SHOW / HIDE PASSWORD

    const passwordButtons = document.querySelectorAll(".password-toggle");

    passwordButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const targetId = button.getAttribute("data-target");
            const targetInput = document.getElementById(targetId);

            if (targetInput.type === "password") {

                targetInput.type = "text";
                button.textContent = "Hide";

            } else {

                targetInput.type = "password";
                button.textContent = "Show";

            }

        });

    });

    // PASSWORD MATCHING

    confirmPassword.addEventListener("input", function () {

        if (confirmPassword.value === "") {
            confirmPassword.setCustomValidity("");
        } else if (password.value !== confirmPassword.value) {
            confirmPassword.setCustomValidity("Passwords do not match.");
        } else {
            confirmPassword.setCustomValidity("");
        }

    });

    password.addEventListener("input", function () {

        if (confirmPassword.value !== "") {

            if (password.value !== confirmPassword.value) {
                confirmPassword.setCustomValidity("Passwords do not match.");
            } else {
                confirmPassword.setCustomValidity("");
            }

        }

    });

    // REGISTER FORM SUBMISSION

    registerForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const nameValue = fullName.value.trim();
        const emailValue = email.value.trim().toLowerCase();
        const collegeValue = college.value.trim();

        const passwordValue = password.value;
        const confirmValue = confirmPassword.value;

        // BASIC VALIDATION

        if (!nameValue || !emailValue || !collegeValue) {

            showMessage("Please complete all required fields.", "error");
            return;

        }

        if (nameValue.length < 3) {

            showMessage("Name must contain at least 3 characters.", "error");
            return;

        }

        if (passwordValue.length < 6) {

            showMessage("Password must contain at least 6 characters.", "error");
            return;

        }

        if (passwordValue !== confirmValue) {

            showMessage("Passwords do not match.", "error");
            return;

        }

        if (!termsAccepted.checked) {

            showMessage("Please accept Terms & Conditions.", "error");
            return;

        }

        // DEMO ACCOUNT DATA
        // Do not store passwords in localStorage.

        const demoUser = {
            id: "user-" + Date.now(),
            name: nameValue,
            email: emailValue,
            college: collegeValue,
            role: "reader",
            createdAt: new Date().toISOString()
        };

        // Save demo profile only

        localStorage.setItem(
            "kathaverse-demo-profile",
            JSON.stringify(demoUser)
        );

        // Demo session

        sessionStorage.setItem(
            "kathaverse-demo-user",
            JSON.stringify(demoUser)
        );

        showMessage(
            "Account created successfully! Redirecting to login...",
            "success"
        );

        registerForm.reset();

        setTimeout(function () {

            window.location.href = "login.html";

        }, 1500);

    });

    // TERMS AND PRIVACY PLACEHOLDER

    document.getElementById("termsLink").addEventListener("click", function (event) {

        event.preventDefault();

        showMessage(
            "Terms & Conditions page will be added later.",
            "error"
        );

    });

    document.getElementById("privacyLink").addEventListener("click", function (event) {

        event.preventDefault();

        showMessage(
            "Privacy Policy page will be added later.",
            "error"
        );

    });

    // MESSAGE FUNCTION

    function showMessage(message, type) {

        registerMessage.textContent = message;

        if (type === "success") {
            registerMessage.style.color = "#7EE0A3";
        } else {
            registerMessage.style.color = "#FF8D9B";
        }

    }

});
