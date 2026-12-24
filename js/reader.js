
/* ==========================================
   KATHAVERSE - READER PAGE
   MULTI-PART STORY READER
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ELEMENTS
    const el = id => document.getElementById(id);

    const readerTitle = el("readerTitle");
    const readerCategory = el("readerCategory");
    const readerAuthor = el("readerAuthor");
    const readerCollege = el("readerCollege");
    const readerAvatar = el("readerAvatar");
    const readerTime = el("readerTime");
    const readerDate = el("readerDate");
    const coverTitle = el("coverTitle");
    const readerContent = el("readerContent");
    const readerCover = el("readerCover");

    const fontIncrease = el("fontIncrease");
    const fontDecrease = el("fontDecrease");

    // Correct HTML ID
    const bookmarkButton = el("bookmarkButton");

    const backButton = el("readerBackButton");
    const nextButton = el("nextStoryButton");
    const progressBar = el("readingProgress");

    // URL
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");

    // SAFE STORAGE
    function getJSON(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    // SLUG
    function createSlug(value) {
        return String(value || "")
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }

    // GET STORIES
    const localStories = getJSON("kathaverse-stories");

    const staticStories =
        typeof KATHAVERSE_STORIES !== "undefined" &&
        Array.isArray(KATHAVERSE_STORIES)
            ? KATHAVERSE_STORIES
            : [];

    const allStories = [...localStories, ...staticStories];

    // FIND STORY
    const currentStory = allStories.find(story =>
        String(story.id) === String(requestedId)
    ) || allStories.find(story =>
        createSlug(story.title) === String(requestedId)
    );

    // STORY NOT FOUND
    if (!currentStory) {

        if (readerTitle) readerTitle.textContent = "Story Not Found";
        if (readerCategory) readerCategory.textContent = "Unavailable";
        if (readerAuthor) readerAuthor.textContent = "KathaVerse";
        if (readerCollege) readerCollege.textContent = "KathaVerse Library";
        if (coverTitle) coverTitle.textContent = "Story Not Found";

        if (readerContent) {
            readerContent.textContent =
                "This story could not be found. Please return to Explore.";
        }

        if (bookmarkButton) bookmarkButton.disabled = true;

        console.error("Story not found:", requestedId);
        return;
    }

    // STORY ID
    const storyId = String(
        currentStory.id || createSlug(currentStory.title)
    );

    // STORY DETAILS
    if (readerTitle) {
        readerTitle.textContent = currentStory.title || "Untitled Story";
    }

    if (readerCategory) {
        readerCategory.textContent = currentStory.category || "General";
    }

    if (readerAuthor) {
        readerAuthor.textContent = currentStory.author || "Unknown Author";
    }

    if (readerCollege) {
        readerCollege.textContent =
            currentStory.college || "College Not Available";
    }

    if (readerAvatar) {
        readerAvatar.textContent =
            (currentStory.author || "K").trim().charAt(0).toUpperCase();
    }

    if (coverTitle) {
        coverTitle.textContent = currentStory.title || "KathaVerse";
    }

    // DATE
    const rawDate =
        currentStory.publishedDate ||
        currentStory.createdAt ||
        currentStory.date;

    const parsedDate = new Date(rawDate);

    if (readerDate) {
        readerDate.textContent =
            rawDate && !isNaN(parsedDate.getTime())
                ? parsedDate.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                })
                : "Recently published";
    }

    // COVER IMAGE
    const image =
        currentStory.cover ||
        currentStory.coverImage ||
        currentStory.image;

    if (readerCover) {

        if (image) {
            readerCover.src = image;
            readerCover.style.display = "block";
        } else {
            readerCover.style.display = "none";
        }
    }

    // ======================================
    // MULTI-PART STORY SYSTEM
    // ======================================

    let currentPartIndex = 0;

    // GET ALL PARTS
    const allParts = Array.isArray(currentStory.parts)
        ? currentStory.parts
        : [];

    // HIDE DRAFT / PRIVATE PARTS
    const publishedParts = allParts.filter(part => {

        const status = String(part.status || "")
            .trim()
            .toLowerCase();

        return ![
            "draft",
            "unpublished",
            "private"
        ].includes(status);
    });

    // PART NAVIGATION CONTAINER
    const navigation = document.createElement("div");

    navigation.className = "reader-part-navigation";

    navigation.style.cssText = `
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:12px;
        flex-wrap:wrap;
        margin-bottom:25px;
        padding:15px;
        border-radius:12px;
        background:rgba(149,101,245,0.08);
        border:1px solid rgba(149,101,245,0.2);
    `;

    const partInfo = document.createElement("span");

    partInfo.style.cssText = `
        font-weight:700;
        color:inherit;
    `;

    const previousButton = document.createElement("button");
    previousButton.type = "button";
    previousButton.textContent = "← Previous Part";
    previousButton.className = "reader-footer-btn";

    const nextPartButton = document.createElement("button");
    nextPartButton.type = "button";
    nextPartButton.textContent = "Next Part →";
    nextPartButton.className = "reader-footer-btn";

    const navigationButtons = document.createElement("div");

    navigationButtons.style.cssText = `
        display:flex;
        gap:10px;
        flex-wrap:wrap;
    `;

    navigationButtons.append(
        previousButton,
        nextPartButton
    );

    navigation.append(
        partInfo,
        navigationButtons
    );

    // PART TITLE
    const partHeading = document.createElement("h2");

    partHeading.className = "reader-part-title";

    partHeading.style.cssText = `
        margin:20px 0;
        font-size:25px;
        line-height:1.4;
    `;

    // ADD NAVIGATION TO PAGE
    if (readerContent) {

        const wrapper = readerContent.parentElement;

        wrapper.insertBefore(navigation, readerContent);
        wrapper.insertBefore(partHeading, readerContent);
    }

    // RENDER PARAGRAPHS
    function renderParagraphs(content) {

        readerContent.innerHTML = "";

        const text = String(content || "").trim();

        if (!text) {
            readerContent.textContent =
                "The writer has not added content to this part yet.";
            return;
        }

        text.split(/\n+/).forEach(paragraph => {

            if (!paragraph.trim()) return;

            const p = document.createElement("p");

            p.textContent = paragraph.trim();

            readerContent.appendChild(p);
        });
    }

    // RENDER CURRENT PART
    function renderPart(index) {

        if (!readerContent) return;

        if (!publishedParts.length) {

            navigation.style.display = "none";
            partHeading.style.display = "none";

            const content =
                currentStory.content ||
                currentStory.storyContent ||
                currentStory.body ||
                currentStory.text ||
                "";

            renderParagraphs(content);

            if (readerTime) {
                readerTime.textContent =
                    `${currentStory.readTime || 5} min read`;
            }

            return;
        }

        currentPartIndex = index;

        const part = publishedParts[currentPartIndex];

        const partTitle =
            part.title ||
            part.partTitle ||
            part.name ||
            `Part ${currentPartIndex + 1}`;

        const partContent =
            part.content ||
            part.text ||
            part.body ||
            part.storyContent ||
            "";

        // CHAPTER TITLE
        partHeading.textContent =
            `Part ${currentPartIndex + 1}: ${partTitle}`;

        // CHAPTER CONTENT
        renderParagraphs(partContent);

        // PART COUNTER
        partInfo.textContent =
            `Part ${currentPartIndex + 1} of ${publishedParts.length}`;

        // BUTTON STATES
        previousButton.disabled = currentPartIndex === 0;

        nextPartButton.disabled =
            currentPartIndex === publishedParts.length - 1;

        previousButton.style.opacity =
            previousButton.disabled ? "0.4" : "1";

        nextPartButton.style.opacity =
            nextPartButton.disabled ? "0.4" : "1";

        previousButton.style.cursor =
            previousButton.disabled ? "not-allowed" : "pointer";

        nextPartButton.style.cursor =
            nextPartButton.disabled ? "not-allowed" : "pointer";

        if (readerTime) {
            readerTime.textContent =
                `${publishedParts.length} Parts`;
        }

        // SCROLL TO CONTENT
        window.scrollTo({
            top: readerContent.getBoundingClientRect().top +
                window.scrollY - 100,
            behavior: "smooth"
        });
    }

    // PREVIOUS PART
    previousButton.addEventListener("click", function () {

        if (currentPartIndex > 0) {
            renderPart(currentPartIndex - 1);
        }
    });

    // NEXT PART
    nextPartButton.addEventListener("click", function () {

        if (currentPartIndex < publishedParts.length - 1) {
            renderPart(currentPartIndex + 1);
        }
    });

    // INITIAL RENDER
    renderPart(0);

    // ======================================
    // FONT SIZE
    // ======================================

    let fontSize = 18;

    function updateFont() {
        if (readerContent) {
            readerContent.style.fontSize = fontSize + "px";
        }
    }

    if (fontIncrease) {
        fontIncrease.addEventListener("click", function () {

            if (fontSize < 26) {
                fontSize += 2;
                updateFont();
            }
        });
    }

    if (fontDecrease) {
        fontDecrease.addEventListener("click", function () {

            if (fontSize > 14) {
                fontSize -= 2;
                updateFont();
            }
        });
    }

    updateFont();

    // ======================================
    // BOOKMARK
    // ======================================

    function getBookmarks() {
        return getJSON("kathaverse-bookmarks");
    }

    function updateBookmark() {

        if (!bookmarkButton) return;

        const bookmarks = getBookmarks();

        const active = bookmarks.some(item =>
            String(typeof item === "object" ? item.id : item) === storyId
        );

        bookmarkButton.textContent =
            active ? "♥ Bookmarked" : "♡ Bookmark";

        bookmarkButton.classList.toggle("active", active);
    }

    if (bookmarkButton) {

        bookmarkButton.addEventListener("click", function () {

            let bookmarks = getBookmarks();

            const exists = bookmarks.some(item =>
                String(typeof item === "object" ? item.id : item) === storyId
            );

            bookmarks = exists
                ? bookmarks.filter(item =>
                    String(typeof item === "object" ? item.id : item) !== storyId
                )
                : [...bookmarks, storyId];

            localStorage.setItem(
                "kathaverse-bookmarks",
                JSON.stringify(bookmarks)
            );

            updateBookmark();
        });

        updateBookmark();
    }

    // ======================================
    // READING PROGRESS
    // ======================================

    function updateProgress() {

        if (!progressBar) return;

        const scrollHeight =
            document.documentElement.scrollHeight -
            document.documentElement.clientHeight;

        const progress = scrollHeight > 0
            ? (window.scrollY / scrollHeight) * 100
            : 0;

        progressBar.style.width =
            Math.min(100, Math.max(0, progress)) + "%";
    }

    window.addEventListener("scroll", updateProgress);
    updateProgress();

    // ======================================
    // BACK BUTTON
    // ======================================

    if (backButton) {
        backButton.addEventListener("click", function () {

            window.location.href =
                "story-details.html?id=" +
                encodeURIComponent(storyId);
        });
    }

    // EXPLORE BUTTON
    if (nextButton) {
        nextButton.addEventListener("click", function () {
            window.location.href = "explore.html";
        });
    }

    console.log("KathaVerse Reader Initialized");
    console.log("Story:", currentStory.title);
    console.log("Total Parts:", publishedParts.length);

});
