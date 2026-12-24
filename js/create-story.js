
/* =========================================
   KATHAVERSE - STORY PARTS SYSTEM
   CREATE / EDIT / SAVE STORY
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("createStoryForm");

    const titleInput = document.getElementById("storyTitle");
    const categoryInput = document.getElementById("storyCategory");
    const coverInput = document.getElementById("storyCover");
    const descriptionInput = document.getElementById("storyDescription");

    const saveDraftBtn = document.getElementById("saveDraft");
    const addPartButton = document.getElementById("addPartButton");
    const partsContainer = document.getElementById("partsContainer");
    const partCount = document.getElementById("partCount");

    const coverPreview = document.getElementById("coverPreview");
    const previewContainer = document.getElementById("coverPreviewContainer");
    const removeCoverBtn = document.getElementById("removeCover");

    const STORAGE_KEY = "kathaverse-stories";
    const MAX_IMAGE_SIZE = 1024 * 1024;

    let selectedCover = "";
    let editingStoryId = null;
    let parts = [];

    /* =====================================
       STORAGE FUNCTIONS
    ===================================== */

    function getJSON(storage, key, fallback = null) {
        try {
            return JSON.parse(storage.getItem(key)) ?? fallback;
        } catch (error) {
            return fallback;
        }
    }

    function getWriter() {

        const user =
            getJSON(sessionStorage, "kathaverse-demo-user") ||
            getJSON(localStorage, "kathaverse-demo-user");

        const profile = getJSON(localStorage, "kathaverse-demo-profile");

        return {

            name:
                user?.name ||
                user?.fullName ||
                profile?.name ||
                profile?.fullName ||
                "Student Writer",

            email: user?.email || profile?.email || "",

            college:
                user?.college ||
                profile?.college ||
                "College Student"
        };
    }

    function getStories() {

        const stories = getJSON(localStorage, STORAGE_KEY, []);

        return Array.isArray(stories) ? stories : [];
    }

    function isOwner(story) {

        const writer = getWriter();

        const sameEmail =
            writer.email &&
            story.authorEmail &&
            writer.email.toLowerCase() ===
            story.authorEmail.toLowerCase();

        const sameName =
            story.author &&
            writer.name.toLowerCase() ===
            story.author.toLowerCase();

        return Boolean(sameEmail || sameName);
    }

    /* =====================================
       PART MANAGEMENT
    ===================================== */

    function createPart(title = "", content = "", status = "draft", id = null) {

        return {

            id: id || "part-" + Date.now() + "-" +
                Math.random().toString(36).slice(2, 7),

            title: title,
            content: content,
            status: status
        };
    }

    function updatePartCount() {

        partCount.textContent = "Total Parts: " + parts.length;
    }

    function renderParts() {

        partsContainer.innerHTML = "";

        if (parts.length === 0) {

            partsContainer.innerHTML = `
                <div class="parts-empty">
                    <h3>No Parts Added Yet</h3>
                    <p>Click "Add New Part" to start writing your story.</p>
                </div>
            `;

            updatePartCount();
            return;
        }

        parts.forEach(function (part, index) {

            const card = document.createElement("div");

            card.className = "part-card";
            card.dataset.partId = part.id;

            card.innerHTML = `
                <div class="part-card-header">

                    <h3>Part ${index + 1}</h3>

                    <button type="button"
                        class="remove-part-btn"
                        data-action="remove">
                        Delete Part
                    </button>

                </div>

                <div class="form-group">

                    <label>Part Title *</label>

                    <input
                        type="text"
                        class="part-title-input"
                        placeholder="Enter part title"
                        maxlength="120"
                        value=""
                    >

                </div>

                <div class="form-group">

                    <label>Part Content *</label>

                    <textarea
                        class="part-content-input"
                        placeholder="Start writing this chapter here..."
                        required></textarea>

                    <p class="form-hint">
                        Write the complete content of this part.
                    </p>

                </div>

                <div class="part-status">

                    <label>Part Status</label>

                    <select class="part-status-input">

                        <option value="draft">Save as Draft</option>

                        <option value="published">Published</option>

                    </select>

                </div>
            `;

            const titleField = card.querySelector(".part-title-input");
            const contentField = card.querySelector(".part-content-input");
            const statusField = card.querySelector(".part-status-input");

            titleField.value = part.title;
            contentField.value = part.content;
            statusField.value = part.status;

            titleField.addEventListener("input", function () {
                part.title = this.value;
            });

            contentField.addEventListener("input", function () {
                part.content = this.value;
            });

            statusField.addEventListener("change", function () {
                part.status = this.value;
            });

            card.querySelector('[data-action="remove"]')
                .addEventListener("click", function () {

                    const confirmed = confirm(
                        "Are you sure you want to delete Part " +
                        (index + 1) + "?"
                    );

                    if (!confirmed) return;

                    parts = parts.filter(item => item.id !== part.id);

                    renderParts();
                });

            partsContainer.appendChild(card);

        });

        updatePartCount();
    }

    /* =====================================
       ADD NEW PART
    ===================================== */

    addPartButton.addEventListener("click", function () {

        parts.push(createPart());

        renderParts();

        const cards = partsContainer.querySelectorAll(".part-card");

        const lastCard = cards[cards.length - 1];

        if (lastCard) {

            lastCard.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            lastCard.querySelector(".part-title-input").focus();
        }

    });

    /* =====================================
       EDIT MODE - LOAD EXISTING STORY
    ===================================== */

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");

    if (requestedId) {

        const stories = getStories();

        const existingStory = stories.find(story =>
            String(story.id) === requestedId
        );

        if (!existingStory || !isOwner(existingStory)) {

            alert("Story not found or you are not authorized to edit it.");

            window.location.href = "writer-dashboard.html";

            return;
        }

        editingStoryId = existingStory.id;

        titleInput.value = existingStory.title || "";
        categoryInput.value = existingStory.category || "";
        descriptionInput.value = existingStory.description || "";

        selectedCover =
            existingStory.cover ||
            existingStory.coverImage ||
            "";

        if (selectedCover) {

            coverPreview.src = selectedCover;
            previewContainer.hidden = false;
        }

        // LOAD EXISTING PARTS

        if (Array.isArray(existingStory.parts) &&
            existingStory.parts.length > 0) {

            parts = existingStory.parts.map(function (part) {

                return createPart(
                    part.title || "",
                    part.content || "",
                    part.status || "published",
                    part.id
                );

            });

        } else if (existingStory.content) {

            // OLD STORY CONTENT -> PART 1

            parts = [

                createPart(
                    "Part 1 - Beginning",
                    existingStory.content,
                    existingStory.status === "draft"
                        ? "draft"
                        : "published"
                )

            ];

        }

        renderParts();

        const pageTitle = document.querySelector(".create-header h1");

        if (pageTitle) {
            pageTitle.textContent = "Edit Your Story";
        }

        const submitButton = form.querySelector('[type="submit"]');

        if (submitButton) {
            submitButton.textContent = "Update Story";
        }

        saveDraftBtn.textContent = "Update as Draft";
    }

    /* =====================================
       COVER IMAGE UPLOAD
    ===================================== */

    coverInput.addEventListener("change", function () {

        const file = coverInput.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            alert("Please select a JPG, PNG or WEBP image.");

            coverInput.value = "";
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {

            alert("Image size must be 1 MB or less.");

            coverInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            selectedCover = event.target.result;

            coverPreview.src = selectedCover;

            previewContainer.hidden = false;
        };

        reader.onerror = function () {

            alert("Unable to read the selected image.");

            coverInput.value = "";
        };

        reader.readAsDataURL(file);

    });

    /* =====================================
       REMOVE COVER
    ===================================== */

    removeCoverBtn.addEventListener("click", function () {

        selectedCover = "";

        coverInput.value = "";

        coverPreview.removeAttribute("src");

        previewContainer.hidden = true;

    });

    /* =====================================
       VALIDATE STORY
    ===================================== */

    function validateForm() {

        if (!titleInput.value.trim()) {

            alert("Please enter your story title.");

            titleInput.focus();

            return false;
        }

        if (!categoryInput.value) {

            alert("Please select a category.");

            categoryInput.focus();

            return false;
        }

        if (!descriptionInput.value.trim()) {

            alert("Please enter story description.");

            descriptionInput.focus();

            return false;
        }

        if (parts.length === 0) {

            alert("Please add at least one story part.");

            addPartButton.focus();

            return false;
        }

        const invalidPart = parts.findIndex(function (part) {

            return !part.title.trim() || !part.content.trim();

        });

        if (invalidPart !== -1) {

            alert(
                "Please enter title and content for Part " +
                (invalidPart + 1) + "."
            );

            const card = partsContainer.querySelectorAll(".part-card")[invalidPart];

            if (card) {

                const field = !parts[invalidPart].title.trim()
                    ? card.querySelector(".part-title-input")
                    : card.querySelector(".part-content-input");

                field.focus();
            }

            return false;
        }

        return true;
    }

    /* =====================================
       SAVE / UPDATE STORY
    ===================================== */

    function saveStory(status) {

        if (!validateForm()) return;

        const writer = getWriter();

        const stories = getStories();

        const allContent = parts
            .filter(part => part.status === "published")
            .map(part => part.content)
            .join(" ");

        const wordCount = allContent
            .trim()
            .split(/\s+/)
            .filter(Boolean).length;

        const now = new Date().toISOString();

        const publishedParts = parts.filter(
            part => part.status === "published"
        );

        const firstPublishedPart = publishedParts[0] || parts[0];

        if (editingStoryId) {

            const index = stories.findIndex(story =>
                String(story.id) === String(editingStoryId)
            );

            if (index === -1 || !isOwner(stories[index])) {

                alert("Unable to update this story.");

                return;
            }

            const oldStory = stories[index];

            stories[index] = {

                ...oldStory,

                title: titleInput.value.trim(),

                category: categoryInput.value,

                cover: selectedCover,

                description: descriptionInput.value.trim(),

                // Compatibility with existing reader page
                content: firstPublishedPart.content,

                // NEW PARTS SYSTEM
                parts: parts.map(part => ({
                    ...part
                })),

                status: status,

                updatedAt: now,

                readTime: Math.max(1, Math.ceil(wordCount / 200))

            };

        } else {

            const newStory = {

                id: "story-" + Date.now(),

                title: titleInput.value.trim(),

                category: categoryInput.value,

                cover: selectedCover,

                description: descriptionInput.value.trim(),

                // Compatibility with existing reader page
                content: firstPublishedPart.content,

                // NEW PARTS SYSTEM
                parts: parts.map(part => ({
                    ...part
                })),

                author: writer.name,

                authorEmail: writer.email,

                college: writer.college,

                status: status,

                views: 0,

                likes: 0,

                comments: 0,

                date: now,

                createdAt: now,

                readTime: Math.max(1, Math.ceil(wordCount / 200))

            };

            stories.push(newStory);
        }

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(stories)
            );

            alert(
                editingStoryId
                    ? "Your story has been updated successfully!"
                    : status === "draft"
                        ? "Your story has been saved as a draft!"
                        : "Your story has been published successfully!"
            );

            window.location.href = "writer-dashboard.html";

        } catch (error) {

            console.error("Save error:", error);

            alert(
                "Unable to save story. Browser storage may be full. Try a smaller cover image."
            );
        }
    }

    /* =====================================
       SAVE AS DRAFT
    ===================================== */

    saveDraftBtn.addEventListener("click", function (event) {

        event.preventDefault();

        saveStory("draft");

    });

    /* =====================================
       PUBLISH STORY
    ===================================== */

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        saveStory("published");

    });

    /* =====================================
       INITIALIZE
    ===================================== */

    if (!requestedId) {

        parts.push(createPart(
            "Part 1 - Beginning",
            "",
            "published"
        ));

        renderParts();
    }

});
