
// ==========================================
// KATHAVERSE - COMMUNITY PAGE JAVASCRIPT
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // DEMO WRITER DATA

    const writers = [
        {
            id: 1,
            name: "Aarav Patil",
            college: "Deogiri College",
            bio: "Sharing college experiences and everyday observations through writing.",
            stories: 8,
            followers: 125,
            category: "College Life"
        },
        {
            id: 2,
            name: "Ananya Deshmukh",
            college: "Deogiri College",
            bio: "A student poet expressing thoughts through words and kavita.",
            stories: 12,
            followers: 210,
            category: "Poems & Kavita"
        },
        {
            id: 3,
            name: "Rohan Sharma",
            college: "Government College",
            bio: "Writing inspirational experiences and stories about learning.",
            stories: 6,
            followers: 98,
            category: "Inspirational"
        },
        {
            id: 4,
            name: "Rahul Jadhav",
            college: "Deogiri College",
            bio: "Exploring science, technology and the world of innovation.",
            stories: 10,
            followers: 175,
            category: "Science & Technology"
        },
        {
            id: 5,
            name: "Priya Kulkarni",
            college: "MGM College",
            bio: "Sharing educational ideas and real-life learning experiences.",
            stories: 7,
            followers: 143,
            category: "Educational"
        },
        {
            id: 6,
            name: "Sahil More",
            college: "MIT College",
            bio: "Creating humorous stories and sharing memorable experiences.",
            stories: 5,
            followers: 85,
            category: "Comedy & Funny"
        }
    ];

    // DOM ELEMENTS

    const featuredGrid = document.getElementById("featuredWriterGrid");
    const allWriterGrid = document.getElementById("allWriterGrid");

    const writerSearch = document.getElementById("writerSearch");
    const writerSort = document.getElementById("writerSort");

    const writerResultCount = document.getElementById("writerResultCount");
    const writerEmptyState = document.getElementById("writerEmptyState");

    // FOLLOW STORAGE

    const FOLLOW_KEY = "kathaverse-followed-writers";

    function getFollowedWriters() {

        try {
            const saved = JSON.parse(localStorage.getItem(FOLLOW_KEY));
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            return [];
        }

    }

    let followedWriters = getFollowedWriters();

    // WRITER CARD HTML

    function createWriterCard(writer) {

        const isFollowing = followedWriters.includes(writer.id);

        return `
            <article class="writer-card">

                <div class="writer-card-header">

                    <div class="writer-avatar">
                        ${writer.name.charAt(0)}
                    </div>

                    <div class="writer-info">
                        <h3>${writer.name}</h3>
                        <p>${writer.college}</p>
                    </div>

                </div>

                <p class="writer-bio">
                    ${writer.bio}
                </p>

                <div class="writer-meta">
                    <span>✎ ${writer.stories} Stories</span>
                    <span>♡ ${writer.followers} Followers</span>
                </div>

                <button
                    class="follow-btn ${isFollowing ? "following" : ""}"
                    data-writer-id="${writer.id}"
                    type="button"
                >
                    ${isFollowing ? "✓ Following" : "+ Follow Writer"}
                </button>

            </article>
        `;

    }

    // RENDER FEATURED WRITERS

    function renderFeaturedWriters() {

        if (!featuredGrid) return;

        featuredGrid.innerHTML = writers
            .slice(0, 3)
            .map(createWriterCard)
            .join("");

    }

    // RENDER ALL WRITERS

    function renderAllWriters() {

        if (!allWriterGrid) return;

        const searchValue = writerSearch.value.trim().toLowerCase();

        let filteredWriters = writers.filter(function (writer) {

            return (
                writer.name.toLowerCase().includes(searchValue) ||
                writer.college.toLowerCase().includes(searchValue) ||
                writer.category.toLowerCase().includes(searchValue)
            );

        });

        // SORT WRITERS

        if (writerSort.value === "popular") {

            filteredWriters.sort(function (a, b) {
                return b.followers - a.followers;
            });

        } else if (writerSort.value === "name") {

            filteredWriters.sort(function (a, b) {
                return a.name.localeCompare(b.name);
            });

        } else if (writerSort.value === "stories") {

            filteredWriters.sort(function (a, b) {
                return b.stories - a.stories;
            });

        }

        allWriterGrid.innerHTML = filteredWriters
            .map(createWriterCard)
            .join("");

        writerResultCount.textContent = filteredWriters.length;

        writerEmptyState.hidden = filteredWriters.length !== 0;

    }

    // FOLLOW / UNFOLLOW

    document.addEventListener("click", function (event) {

        const button = event.target.closest(".follow-btn");

        if (!button) return;

        const writerId = Number(button.dataset.writerId);

        if (followedWriters.includes(writerId)) {

            followedWriters = followedWriters.filter(function (id) {
                return id !== writerId;
            });

        } else {

            followedWriters.push(writerId);

        }

        localStorage.setItem(
            FOLLOW_KEY,
            JSON.stringify(followedWriters)
        );

        renderFeaturedWriters();
        renderAllWriters();

    });

    // COMMUNITY STATISTICS

    function renderCommunityStats() {

        const storyData = Array.isArray(window.KATHAVERSE_STORIES)
            ? window.KATHAVERSE_STORIES
            : [];

        const uniqueColleges = new Set(
            writers.map(function (writer) {
                return writer.college;
            })
        );

        document.getElementById("communityWriterCount").textContent =
            writers.length;

        document.getElementById("communityStoryCount").textContent =
            storyData.length;

        document.getElementById("communityCollegeCount").textContent =
            uniqueColleges.size;

    }

    // SEARCH EVENT

    writerSearch.addEventListener("input", renderAllWriters);

    // SORT EVENT

    writerSort.addEventListener("change", renderAllWriters);

    // MOBILE NAVIGATION

    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileNav = document.getElementById("mobileNav");

    mobileMenuBtn.addEventListener("click", function () {

        mobileNav.classList.toggle("open");

    });

    // INITIALIZE PAGE

    renderFeaturedWriters();
    renderAllWriters();
    renderCommunityStats();

    console.log("KathaVerse Community Page Loaded Successfully!");

});
