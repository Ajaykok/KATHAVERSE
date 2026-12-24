
/* =====================================
   KATHAVERSE - WRITER DASHBOARD JS
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "kathaverse-stories";

    // SAFE JSON PARSER
    function getJSON(storage, key, fallback = null) {
        try {
            const data = JSON.parse(storage.getItem(key));
            return data ?? fallback;
        } catch (error) {
            return fallback;
        }
    }

    // SAFE HTML OUTPUT
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    // GET CURRENT USER
    const currentUser =
        getJSON(sessionStorage, "kathaverse-demo-user") ||
        getJSON(localStorage, "kathaverse-demo-user");

    const savedProfile = getJSON(
        localStorage,
        "kathaverse-demo-profile"
    );

    const writerName =
        currentUser?.name ||
        currentUser?.fullName ||
        savedProfile?.name ||
        savedProfile?.fullName ||
        "Student Writer";

    const writerCollege =
        currentUser?.college ||
        savedProfile?.college ||
        "College Student";

    const writerEmail =
        currentUser?.email ||
        savedProfile?.email ||
        "";

    // UPDATE PROFILE
    const writerNameElement = document.getElementById("writerName");
    const profileNameElement = document.getElementById("profileWriterName");
    const collegeElement = document.getElementById("writerCollege");
    const avatarElement = document.getElementById("writerAvatar");

    if (writerNameElement) writerNameElement.textContent = writerName;
    if (profileNameElement) profileNameElement.textContent = writerName;
    if (collegeElement) collegeElement.textContent = writerCollege;

    if (avatarElement) {
        avatarElement.textContent = writerName.charAt(0).toUpperCase();
    }

    // GET STATIC STORIES
    const staticStories = Array.isArray(window.KATHAVERSE_STORIES)
        ? window.KATHAVERSE_STORIES
        : [];

    // GET LOCALSTORAGE STORIES
    function getSavedStories() {
        const stories = getJSON(localStorage, STORAGE_KEY, []);
        return Array.isArray(stories) ? stories : [];
    }

    // CHECK STORY OWNERSHIP
    function isMyStory(story) {

        const sameEmail =
            writerEmail &&
            story.authorEmail &&
            story.authorEmail.toLowerCase() === writerEmail.toLowerCase();

        const sameName =
            story.author &&
            story.author.toLowerCase() === writerName.toLowerCase();

        return Boolean(sameEmail || sameName);
    }

    // FORMAT DATE
    function formatDate(story) {

        const rawDate = story.createdAt || story.date;

        if (!rawDate) return "Recently";

        const date = new Date(rawDate);

        if (isNaN(date.getTime())) return String(rawDate);

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // RENDER DASHBOARD
    function renderDashboard() {

        const savedStories = getSavedStories();

        // Combine static and saved stories
        const allStories = [
            ...staticStories,
            ...savedStories
        ];

        // Remove duplicate IDs
        const uniqueStories = Array.from(
            new Map(
                allStories.map((story, index) => [
                    story.id || `${story.title}-${index}`,
                    story
                ])
            ).values()
        );

        // Current writer stories
        const myStories = uniqueStories.filter(isMyStory);

        // Published and Draft
        const published = myStories.filter(story =>
            (story.status || "published").toLowerCase() === "published"
        );

        const drafts = myStories.filter(story =>
            (story.status || "").toLowerCase() === "draft"
        );

        // Statistics
        const totalViews = myStories.reduce(
            (sum, story) => sum + Number(story.views || 0), 0
        );

        const totalLikes = myStories.reduce(
            (sum, story) => sum + Number(story.likes || 0), 0
        );

        const totalComments = myStories.reduce(
            (sum, story) => sum + Number(story.comments || 0), 0
        );

        // UPDATE STAT CARDS
        const updateText = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };

        updateText("totalStories", myStories.length);
        updateText("publishedStories", published.length);
        updateText("draftStories", drafts.length);
        updateText("totalViews", totalViews);
        updateText("totalLikes", totalLikes);
        updateText("totalComments", totalComments);

        // STORIES TABLE
        const tableBody = document.getElementById("writerStoriesTable");

        if (!tableBody) return;

        if (myStories.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-table">
                        No stories found. Create your first story!
                    </td>
                </tr>
            `;

            return;
        }

        // Recent stories
        const recentStories = [...myStories]
            .sort((a, b) => {
                return new Date(b.createdAt || b.date || 0) -
                       new Date(a.createdAt || a.date || 0);
            })
            .slice(0, 5);

        tableBody.innerHTML = recentStories.map(story => {

            const status = story.status || "Published";
            const date = formatDate(story);
            const views = Number(story.views || 0);

            const isDraft =
                String(status).toLowerCase() === "draft";

            // Only stories saved in LocalStorage can be edited/deleted
            const isSavedStory = savedStories.some(saved =>
                String(saved.id) === String(story.id)
            );

            const canManage = isSavedStory && isMyStory(story);

            const storyId = encodeURIComponent(story.id || "");

            let actions = "";

            if (!isDraft) {
                actions += `
                    <a href="story-details.html?id=${storyId}"
                       class="story-action-link">
                       View
                    </a>
                `;
            }

            if (canManage) {
                actions += `
                    <a href="create-story.html?id=${storyId}"
                       class="story-action-link edit-story-link">
                       Edit
                    </a>

                    <button
                        type="button"
                        class="delete-story-btn"
                        data-story-id="${escapeHTML(story.id)}">
                        Delete
                    </button>
                `;
            }

            if (!actions) {
                actions = `<span class="draft-label">Not Published</span>`;
            }

            return `
                <tr>
                    <td>${escapeHTML(story.title || "Untitled Story")}</td>

                    <td>${escapeHTML(story.category || "General")}</td>

                    <td>${escapeHTML(date)}</td>

                    <td>
                        <span class="story-status ${isDraft ? "draft" : "published"}">
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>${views}</td>

                    <td class="story-actions">
                        ${actions}
                    </td>
                </tr>
            `;

        }).join("");
    }

    // DELETE STORY
    const tableBody = document.getElementById("writerStoriesTable");

    if (tableBody) {

        tableBody.addEventListener("click", function (event) {

            const deleteButton = event.target.closest(".delete-story-btn");

            if (!deleteButton) return;

            const storyId = deleteButton.dataset.storyId;

            const confirmed = confirm(
                "Are you sure you want to delete this story? This action cannot be undone."
            );

            if (!confirmed) return;

            const savedStories = getSavedStories();

            const storyToDelete = savedStories.find(story =>
                String(story.id) === String(storyId)
            );

            // Verify ownership before deleting
            if (!storyToDelete || !isMyStory(storyToDelete)) {
                alert("You are not authorized to delete this story.");
                return;
            }

            const updatedStories = savedStories.filter(story =>
                String(story.id) !== String(storyId)
            );

            try {

                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(updatedStories)
                );

                alert("Story deleted successfully!");

                renderDashboard();

            } catch (error) {

                alert("Unable to delete story. Please try again.");

            }

        });
    }

    // MOBILE NAVIGATION
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileNav = document.getElementById("mobileNav");

    if (mobileMenuBtn && mobileNav) {

        mobileMenuBtn.addEventListener("click", function () {

            mobileNav.classList.toggle("open");

            const isOpen = mobileNav.classList.contains("open");

            mobileMenuBtn.textContent = isOpen ? "✕" : "☰";

            mobileMenuBtn.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

        });

    }

    // INITIAL RENDER
    renderDashboard();

});
