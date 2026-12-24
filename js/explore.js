
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ELEMENTS
    // =====================================

    const searchInput = document.getElementById("storySearch");
    const searchButton = document.getElementById("searchButton");
    const storyGrid = document.getElementById("exploreStories");
    const storyCount = document.getElementById("storyCount");
    const sortSelect = document.getElementById("sortStories");
    const emptyState = document.getElementById("emptyState");
    const resetButton = document.getElementById("resetFilters");
    const filterButtons = document.querySelectorAll("[data-category]");

    let activeCategory = "All";

    if (!storyGrid) {
        console.error("Explore stories container not found!");
        return;
    }

    // =====================================
    // SAFE HTML
    // =====================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    // =====================================
    // GET ALL STORIES
    // =====================================

    function getAllStories() {

        let savedStories = [];

        try {
            savedStories = JSON.parse(
                localStorage.getItem("kathaverse-stories") || "[]"
            );

            if (!Array.isArray(savedStories)) {
                savedStories = [];
            }

        } catch (error) {
            console.error("Unable to load saved stories:", error);
        }

        // Access data.js global const correctly
        const staticStories =
            typeof KATHAVERSE_STORIES !== "undefined" &&
            Array.isArray(KATHAVERSE_STORIES)
                ? KATHAVERSE_STORIES
                : [];

        // Combine both story sources
        const combinedStories = [
            ...savedStories,
            ...staticStories
        ];

        // Remove duplicate IDs
        const uniqueStories = [];
        const usedIds = new Set();

        combinedStories.forEach((story, index) => {

            if (!story || typeof story !== "object") return;

            const storyId = String(
                story.id || `story-${story.title || "untitled"}-${index}`
            );

            if (!usedIds.has(storyId)) {
                usedIds.add(storyId);
                uniqueStories.push(story);
            }

        });

        // Published stories only
        return uniqueStories.filter(story =>
            !story.status || story.status === "published"
        );
    }

    // =====================================
    // GET STORY DATE
    // =====================================

    function getStoryDate(story) {

        const dateValue = story.createdAt || story.date || story.updatedAt;

        if (!dateValue) return 0;

        const timestamp = new Date(dateValue).getTime();

        return Number.isNaN(timestamp) ? 0 : timestamp;
    }

    // =====================================
    // RENDER STORIES
    // =====================================

    function renderStories(stories) {

        if (storyCount) {
            storyCount.textContent = stories.length;
        }

        if (stories.length === 0) {

            storyGrid.innerHTML = "";

            if (emptyState) {
                emptyState.hidden = false;
            }

            return;
        }

        if (emptyState) {
            emptyState.hidden = true;
        }

        storyGrid.innerHTML = stories.map(story => {

            const storyId = String(
                story.id || String(story.title || "")
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "")
            );

            const coverImage =
                story.cover || story.coverImage || story.image || "";

            const coverStyle = coverImage
                ? `style="background-image: linear-gradient(rgba(16,13,28,0.15), rgba(16,13,28,0.65)), url('${escapeHTML(coverImage)}'); background-size: cover; background-position: center;"`
                : "";

            return `
                <article class="explore-card">

                    <div class="explore-cover ${escapeHTML(story.coverClass || "")}" ${coverStyle}>

                        <span class="cover-category">
                            ${escapeHTML(story.category || "General")}
                        </span>

                        <h3>${escapeHTML(story.title || "Untitled Story")}</h3>

                    </div>

                    <div class="explore-card-info">

                        <span class="story-category">
                            ${escapeHTML(story.category || "General")}
                        </span>

                        <h3>${escapeHTML(story.title || "Untitled Story")}</h3>

                        <p>
                            ${escapeHTML(story.description || "No description available.")}
                        </p>

                        <div class="explore-card-meta">

                            <span>
                                ${escapeHTML(story.author || "Unknown Author")}
                            </span>

                            <span>
                                ${escapeHTML(story.readTime || 1)} min read
                            </span>

                        </div>

                        <a
                            href="story-details.html?id=${encodeURIComponent(storyId)}"
                            class="read-story-link"
                        >
                            Read Story →
                        </a>

                    </div>

                </article>
            `;

        }).join("");
    }

    // =====================================
    // FILTER + SEARCH + SORT
    // =====================================

    function filterStories() {

        const searchText = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        let filteredStories = getAllStories().filter(story => {

            const searchableText = [
                story.title,
                story.category,
                story.author,
                story.college,
                story.description
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchText);

            const matchesCategory =
                activeCategory === "All" ||
                String(story.category || "").toLowerCase() ===
                activeCategory.toLowerCase();

            return matchesSearch && matchesCategory;

        });

        // =====================================
        // SORTING
        // =====================================

        const sortValue = sortSelect ? sortSelect.value : "default";

        switch (sortValue) {

            case "latest":
            case "newest":

                filteredStories.sort((a, b) =>
                    getStoryDate(b) - getStoryDate(a)
                );

                break;

            case "oldest":

                filteredStories.sort((a, b) =>
                    getStoryDate(a) - getStoryDate(b)
                );

                break;

            case "popular":

                filteredStories.sort((a, b) =>
                    Number(b.likes || 0) - Number(a.likes || 0)
                );

                break;

            case "title":

                filteredStories.sort((a, b) =>
                    String(a.title || "").localeCompare(
                        String(b.title || "")
                    )
                );

                break;

            case "reading":

                filteredStories.sort((a, b) =>
                    Number(a.readTime || 0) - Number(b.readTime || 0)
                );

                break;

            default:
                break;
        }

        renderStories(filteredStories);
    }

    // =====================================
    // SEARCH
    // =====================================

    if (searchButton) {
        searchButton.addEventListener("click", filterStories);
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterStories);
    }

    // =====================================
    // CATEGORY FILTERS
    // =====================================

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            activeCategory = button.dataset.category || "All";

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            filterStories();

        });

    });

    // =====================================
    // SORTING
    // =====================================

    if (sortSelect) {
        sortSelect.addEventListener("change", filterStories);
    }

    // =====================================
    // RESET FILTERS
    // =====================================

    if (resetButton) {

        resetButton.addEventListener("click", () => {

            if (searchInput) {
                searchInput.value = "";
            }

            if (sortSelect) {
                sortSelect.value = "default";
            }

            activeCategory = "All";

            filterButtons.forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.category === "All"
                );

            });

            filterStories();

        });

    }

    // =====================================
    // INITIALIZE EXPLORE PAGE
    // =====================================

    filterStories();

    console.log("KathaVerse Explore Page loaded successfully!");

});
