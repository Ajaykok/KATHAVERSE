
/* =====================================
   KATHAVERSE - DYNAMIC HOME PAGE
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    console.log("KathaVerse Dynamic Home Page Started!");

    renderHomePage();

});


/* =====================================
   STORAGE HELPERS
===================================== */

const HOME_STORAGE_KEY = "kathaverse-stories";
const HOME_LIKES_KEY = "kathaverse-liked";

function readHomeStorage(key, fallback = []) {

    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : fallback;
    } catch (error) {
        console.error("Storage error:", key, error);
        return fallback;
    }

}


/* =====================================
   HTML SECURITY
===================================== */

function escapeHomeHTML(value) {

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


/* =====================================
   STORY ID
===================================== */

function getHomeStoryId(story) {

    if (story.id !== undefined && story.id !== null) {
        return String(story.id);
    }

    return String(story.title || "untitled")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

}


/* =====================================
   GET ALL PUBLISHED STORIES
===================================== */

function getHomeStories() {

    const savedStories = readHomeStorage(HOME_STORAGE_KEY);

    const staticStories =
    typeof KATHAVERSE_STORIES !== "undefined" &&
    Array.isArray(KATHAVERSE_STORIES)
        ? KATHAVERSE_STORIES
        : [];

    const combined = [
        ...savedStories,
        ...staticStories
    ];

    const uniqueStories = [];
    const usedIds = new Set();

    combined.forEach((story) => {

        if (!story || typeof story !== "object") return;

        // User-created drafts must never appear
        if (story.status && story.status !== "published") return;

        const id = getHomeStoryId(story);

        if (usedIds.has(id)) return;

        usedIds.add(id);

        uniqueStories.push({
            ...story,
            homeId: id,
            likes: Math.max(0, Number(story.likes) || 0),
            views: Math.max(0, Number(story.views) || 0),
            readTime: Math.max(1, Number(story.readTime) || 1)
        });

    });

    return uniqueStories;

}


/* =====================================
   GET USER LIKES
===================================== */

function getHomeLikes() {

    return readHomeStorage(HOME_LIKES_KEY);

}


/* =====================================
   POPULARITY SCORE
===================================== */

function getPopularityScore(story, likedIds) {

    const userLikes = likedIds.includes(story.homeId) ? 1 : 0;

    return (
        story.likes * 3 +
        story.views +
        userLikes * 3
    );

}


/* =====================================
   STORY DETAILS URL
===================================== */

function getHomeStoryURL(story) {

    return "story-details.html?id=" +
        encodeURIComponent(story.homeId);

}


/* =====================================
   COVER STYLE
===================================== */

function getHomeCover(story) {

    if (story.cover) {

        return `
            style="
                background-image:
                linear-gradient(
                    rgba(15,12,25,0.18),
                    rgba(15,12,25,0.75)
                ),
                url('${escapeHomeHTML(story.cover)}');

                background-size: cover;
                background-position: center;
            "
        `;

    }

    return "";

}


/* =====================================
   MAIN FEATURED STORY
===================================== */

function renderMainFeatured(stories) {

    const container = document.getElementById("mainFeaturedStory");

    if (!container) return;

    if (stories.length === 0) {

        container.innerHTML = `
            <div class="home-empty-message">
                <h3>No Published Stories Yet</h3>
                <p>Be the first writer to share something amazing!</p>
                <a href="create-story.html" class="primary-btn">
                    Start Writing →
                </a>
            </div>
        `;

        return;
    }

    const explicitlyFeatured = stories
        .filter(story => story.featured === true);

    const selectedStory = explicitlyFeatured.length
        ? explicitlyFeatured[0]
        : [...stories].sort((a, b) =>
            new Date(b.createdAt || b.date || 0) -
            new Date(a.createdAt || a.date || 0)
        )[0];

    container.innerHTML = `

        <article class="home-main-story">

            <div
                class="home-main-story-cover ${escapeHomeHTML(selectedStory.coverClass || "")}"
                ${getHomeCover(selectedStory)}
            >

                <span class="home-main-badge">
                    ✦ Featured Story
                </span>

                <div class="home-main-cover-content">

                    <span>
                        ${escapeHomeHTML(selectedStory.category || "General")}
                    </span>

                    <h2>
                        ${escapeHomeHTML(selectedStory.title)}
                    </h2>

                    <p>
                        ${escapeHomeHTML(selectedStory.description)}
                    </p>

                    <a
                        href="${getHomeStoryURL(selectedStory)}"
                        class="home-main-read-btn"
                    >
                        Read Full Story →
                    </a>

                </div>

            </div>

            <div class="home-main-meta">

                <span>
                    ✍️ ${escapeHomeHTML(selectedStory.author || "Unknown")}
                </span>

                <span>
                    📖 ${selectedStory.readTime} min read
                </span>

                <span>
                    ❤️ ${selectedStory.likes}
                </span>

                <span>
                    👁️ ${selectedStory.views}
                </span>

            </div>

        </article>

    `;

}


/* =====================================
   TRENDING STORIES
===================================== */

function renderTrendingStories(stories) {

    const container = document.getElementById("trendingStories");

    if (!container) return;

    const likedIds = getHomeLikes();

    const trending = [...stories]
        .sort((a, b) =>
            getPopularityScore(b, likedIds) -
            getPopularityScore(a, likedIds)
        )
        .slice(0, 5);

    if (trending.length === 0) {

        container.innerHTML = `
            <p>No trending stories available yet.</p>
        `;

        return;
    }

    container.innerHTML = trending.map((story, index) => {

        return `

            <article class="home-trending-card">

                <a
                    href="${getHomeStoryURL(story)}"
                    class="home-trending-cover ${escapeHomeHTML(story.coverClass || "")}"
                    ${getHomeCover(story)}
                >

                    <span class="home-trending-rank">
                        #${index + 1}
                    </span>

                    <span class="home-trending-category">
                        ${escapeHomeHTML(story.category || "General")}
                    </span>

                </a>

                <div class="home-trending-info">

                    <h3>
                        <a href="${getHomeStoryURL(story)}">
                            ${escapeHomeHTML(story.title)}
                        </a>
                    </h3>

                    <p>
                        ${escapeHomeHTML(story.description)}
                    </p>

                    <div class="home-trending-meta">

                        <span>
                            ${escapeHomeHTML(story.author || "Unknown")}
                        </span>

                        <span>
                            ❤️ ${story.likes}
                        </span>

                        <span>
                            👁️ ${story.views}
                        </span>

                    </div>

                </div>

            </article>

        `;

    }).join("");

}


/* =====================================
   FEATURED STORIES
===================================== */

function renderFeaturedStories(stories) {

    const container = document.getElementById("featuredStories");

    if (!container) return;

    const featured = stories
        .filter(story => story.featured === true)
        .slice(0, 6);

    const displayStories = featured.length
        ? featured
        : stories.slice(0, 6);

    if (displayStories.length === 0) {

        container.innerHTML = `
            <p>No featured stories available yet.</p>
        `;

        return;
    }

    container.innerHTML = displayStories.map(story => {

        return `

            <article class="story-card">

                <a
                    href="${getHomeStoryURL(story)}"
                    class="story-cover ${escapeHomeHTML(story.coverClass || "")}"
                    ${getHomeCover(story)}
                >

                    <span>
                        ${escapeHomeHTML(story.category || "General")}
                    </span>

                    <h3>
                        ${escapeHomeHTML(story.title)}
                    </h3>

                </a>

                <div class="story-info">

                    <p class="story-category">
                        ${escapeHomeHTML(story.category || "General")}
                    </p>

                    <h3>
                        ${escapeHomeHTML(story.title)}
                    </h3>

                    <p>
                        ${escapeHomeHTML(story.description)}
                    </p>

                    <div class="story-meta">

                        <span>
                            By ${escapeHomeHTML(story.author || "Unknown")}
                        </span>

                        <span>
                            📖 ${story.readTime} min read
                        </span>

                    </div>

                    <a
                        href="${getHomeStoryURL(story)}"
                        class="read-story-link"
                    >
                        Read Story →
                    </a>

                </div>

            </article>

        `;

    }).join("");

}


/* =====================================
   DYNAMIC HOME PAGE STATISTICS
===================================== */

function updateHomeStatistics(stories) {

    const totalStories = document.getElementById("totalStories");
    const totalWriters = document.getElementById("totalWriters");
    const totalColleges = document.getElementById("totalColleges");

    // Count unique writers
    const writers = new Set(
        stories
            .map(story => (story.author || "").trim().toLowerCase())
            .filter(author => author !== "")
    );

    // Count unique colleges
    const colleges = new Set(
        stories
            .map(story => (story.college || "").trim().toLowerCase())
            .filter(college => college !== "")
    );

    // Update statistics
    if (totalStories) {
        totalStories.textContent = stories.length;
    }

    if (totalWriters) {
        totalWriters.textContent = writers.size;
    }

    if (totalColleges) {
        totalColleges.textContent = colleges.size;
    }

    console.log("Home Statistics Updated:", {
        stories: stories.length,
        writers: writers.size,
        colleges: colleges.size
    });

}


/* =====================================
   RENDER COMPLETE HOME PAGE
===================================== */

function renderHomePage() {

    const stories = getHomeStories();

    renderMainFeatured(stories);

    renderTrendingStories(stories);

    renderFeaturedStories(stories);

    // Update actual website statistics
    updateHomeStatistics(stories);

    console.log("Home Page Stories:", stories.length);

}


/* =====================================
   APPLICATION READY
===================================== */

console.log("KathaVerse Dynamic Main JS Loaded!");
