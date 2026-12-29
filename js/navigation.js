
/* ==========================================
   KATHAVERSE - NAVIGATION SYSTEM
   Login / Guest / Profile / Logout
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    setActiveNavigation();
    updateUserNavigation();
    setupLogout();
    setupBecomeWriter();
    setupStartJourney();

    console.log("KathaVerse Navigation Initialized!");

});


/* ==========================================
   ACTIVE NAVIGATION
========================================== */

function setActiveNavigation() {

    const navLinks = document.querySelectorAll(".nav-links a");

    const currentPage =
        window.location.pathname.split("/").pop().toLowerCase()
        || "index.html";

    navLinks.forEach(link => {

        const href = link.getAttribute("href");

        if (!href) return;

        const linkPage = href.split("/").pop().toLowerCase();

        link.classList.toggle("active", linkPage === currentPage);

    });

}


/* ==========================================
   GET LOGGED IN USER
========================================== */

function getLoggedInUser() {

    try {

        const userData =
            localStorage.getItem("kathaverse-demo-user") ||
            sessionStorage.getItem("kathaverse-demo-user");

        if (!userData) return null;

        const user = JSON.parse(userData);

        if (user && user.email) {
            return user;
        }

        return null;

    } catch (error) {

        console.error("User Session Error:", error);
        return null;

    }

}


/* ==========================================
   UPDATE USER NAVIGATION
========================================== */

function updateUserNavigation() {

    const guestActions =
        document.getElementById("guestActions");

    const loggedInActions =
        document.getElementById("loggedInActions");

    if (!guestActions || !loggedInActions) return;

    const user = getLoggedInUser();

    if (user) {

        guestActions.hidden = true;
        loggedInActions.hidden = false;

        const displayName =
            user.name || user.email.split("@")[0];

        const navUserName =
            document.getElementById("navUserName");

        const navUserAvatar =
            document.getElementById("navUserAvatar");

        const dropdownUserName =
            document.getElementById("dropdownUserName");

        const dropdownUserEmail =
            document.getElementById("dropdownUserEmail");

        if (navUserName) {
            navUserName.textContent = displayName;
        }

        if (navUserAvatar) {
            navUserAvatar.textContent =
                displayName.charAt(0).toUpperCase();
        }

        if (dropdownUserName) {
            dropdownUserName.textContent = displayName;
        }

        if (dropdownUserEmail) {
            dropdownUserEmail.textContent = user.email;
        }

    } else {

        guestActions.hidden = false;
        loggedInActions.hidden = true;

    }

}


/* ==========================================
   LOGOUT SYSTEM
========================================== */

function setupLogout() {

    const logoutButton =
        document.getElementById("logoutButton");

    if (!logoutButton) return;

    logoutButton.addEventListener("click", function () {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) return;

        localStorage.removeItem("kathaverse-demo-user");
        sessionStorage.removeItem("kathaverse-demo-user");

        window.location.href = "index.html";

    });

}


/* ==========================================
   PAGE NAVIGATION
========================================== */

function navigateTo(page) {

    if (typeof page === "string" && page.trim()) {
        window.location.href = page;
    }

}


/* ==========================================
   BECOME A WRITER NAVIGATION
========================================== */

function setupBecomeWriter() {

    const becomeWriterBtn =
        document.getElementById("becomeWriterBtn");

    if (!becomeWriterBtn) return;

    becomeWriterBtn.addEventListener("click", function (event) {

        event.preventDefault();

        const user = getLoggedInUser();

        if (user) {
            window.location.href = "writer-dashboard.html";
        } else {
            window.location.href = "register.html";
        }

    });

}


/* ==========================================
   START YOUR JOURNEY NAVIGATION
========================================== */

function setupStartJourney() {

    const startJourneyBtn =
        document.getElementById("startJourneyBtn");

    if (!startJourneyBtn) return;

    startJourneyBtn.addEventListener("click", function (event) {

        event.preventDefault();

        const user = getLoggedInUser();

        if (user) {
            window.location.href = "writer-dashboard.html";
        } else {
            window.location.href = "register.html";
        }

    });

}
