
document.addEventListener("DOMContentLoaded", function () {

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");

    const el = id => document.getElementById(id);

    const title = el("storyTitle");
    const category = el("storyCategory");
    const author = el("storyAuthor");
    const college = el("storyCollege");
    const description = el("storyDescription");
    const readingTime = el("storyReadingTime");
    const dateElement = el("storyDate");
    const cover = el("storyCover");
    const avatar = el("authorAvatar");
    const breadcrumb = el("breadcrumbTitle");

    const likeButton = el("likeButton");
    const bookmarkButton = el("bookmarkButton");
    const shareButton = el("shareButton");
    const readButton = el("startReadingButton");

    function readStorage(key) {
        try {
            const result = JSON.parse(localStorage.getItem(key));
            return Array.isArray(result) ? result : [];
        } catch {
            return [];
        }
    }

    function createSlug(value) {
        return String(value || "")
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }

    const localStories = readStorage("kathaverse-stories");

    const staticStories =
        typeof KATHAVERSE_STORIES !== "undefined" &&
        Array.isArray(KATHAVERSE_STORIES)
            ? KATHAVERSE_STORIES
            : [];

    const story =
        localStories.find(item => String(item.id) === requestedId) ||
        staticStories.find(item => String(item.id) === requestedId) ||
        localStories.find(item => createSlug(item.title) === requestedId) ||
        staticStories.find(item => createSlug(item.title) === requestedId);

    if (!story) {
        title.textContent = "Story Not Found";
        description.textContent =
            "This story could not be found. Please explore other stories.";

        category.textContent = "Unavailable";
        author.textContent = "KathaVerse";
        college.textContent = "KathaVerse Library";

        readButton.hidden = true;

        console.error("Requested ID:", requestedId);
        console.log("Local stories:", localStories);
        console.log("Static stories:", staticStories);

        return;
    }

    // STORY DETAILS
    title.textContent = story.title || "Untitled Story";
    category.textContent = story.category || "General";
    author.textContent = story.author || "Unknown Author";
    college.textContent = story.college || "College Not Available";

    description.textContent =
        story.description || "No description available.";

    readingTime.textContent = `${story.readTime || 5} min`;

    avatar.textContent =
        (story.author || "K").trim().charAt(0).toUpperCase();

    breadcrumb.textContent = story.title || "Story Details";

    // STORY COVER IMAGE
    const coverImage = story.cover || story.coverImage || story.image;

    cover.style.backgroundImage = "none";
    cover.style.backgroundSize = "cover";
    cover.style.backgroundPosition = "center";
    cover.style.backgroundRepeat = "no-repeat";

    if (coverImage) {
        cover.style.backgroundImage =
            `linear-gradient(rgba(20, 10, 40, 0.25), rgba(20, 10, 40, 0.65)), url("${coverImage}")`;
    } else if (story.coverClass) {
        cover.classList.add(...String(story.coverClass).split(/\s+/));
    } else {
        cover.classList.add("default-story-cover");
    }

    // DATE
    const storyDate = story.publishedDate || story.createdAt || story.date;
    const parsedDate = new Date(storyDate);

    dateElement.textContent =
        storyDate && !isNaN(parsedDate.getTime())
            ? parsedDate.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            })
            : "Recently";

    // READING LINK
    const storyKey = String(story.id || createSlug(story.title));

    readButton.href =
        `reader.html?id=${encodeURIComponent(storyKey)}`;

    // LIKE
    function updateLike() {
        const likes = readStorage("kathaverse-liked");
        const active = likes.includes(storyKey);

        likeButton.classList.toggle("active", active);
        likeButton.querySelector("span").textContent =
            active ? "Liked" : "Like";

        likeButton.firstChild.textContent = active ? "♥ " : "♡ ";
    }

    likeButton.addEventListener("click", function () {
        let likes = readStorage("kathaverse-liked");

        likes = likes.includes(storyKey)
            ? likes.filter(id => id !== storyKey)
            : [...likes, storyKey];

        localStorage.setItem("kathaverse-liked", JSON.stringify(likes));
        updateLike();
    });

    // BOOKMARK
    function updateBookmark() {
        const bookmarks = readStorage("kathaverse-bookmarks");
        const active = bookmarks.includes(storyKey);

        bookmarkButton.classList.toggle("active", active);
        bookmarkButton.querySelector("span").textContent =
            active ? "Saved" : "Bookmark";

        bookmarkButton.firstChild.textContent = active ? "▣ " : "♧ ";
    }

    bookmarkButton.addEventListener("click", function () {
        let bookmarks = readStorage("kathaverse-bookmarks");

        bookmarks = bookmarks.includes(storyKey)
            ? bookmarks.filter(id => id !== storyKey)
            : [...bookmarks, storyKey];

        localStorage.setItem(
            "kathaverse-bookmarks",
            JSON.stringify(bookmarks)
        );

        updateBookmark();
    });

    // SHARE
    shareButton.addEventListener("click", async function () {
        try {
            if (navigator.share) {
                await navigator.share({
                    title: story.title,
                    text: story.description || "Read on KathaVerse",
                    url: window.location.href
                });
            } else {
                await navigator.clipboard.writeText(window.location.href);
                shareButton.querySelector("span").textContent = "Link Copied!";
            }
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Share error:", error);
            }
        }
    });

    updateLike();
    updateBookmark();

    console.log("Successfully loaded story:", story);

});
