
document.addEventListener("DOMContentLoaded", () => {

    const categoryGrid = document.getElementById("categoryGrid");
    const categorySearch = document.getElementById("categorySearch");
    const categoryCount = document.getElementById("categoryCount");
    const categoryEmpty = document.getElementById("categoryEmpty");
    const clearSearch = document.getElementById("clearCategorySearch");

    // KathaVerse Categories
    const categories = [
        {
            name: "Poetry & Kavita",
            icon: "✍️",
            description: "Express your emotions, thoughts and imagination through poetry.",
            filter: "Poems & Kavita"
        },
        {
            name: "College Life",
            icon: "🎓",
            description: "Explore campus memories, student experiences and college moments.",
            filter: "College Life"
        },
        {
            name: "Inspirational",
            icon: "🌟",
            description: "Discover motivational stories and powerful life lessons.",
            filter: "Inspirational"
        },
        {
            name: "Science & Technology",
            icon: "💻",
            description: "Explore science, computers, AI and modern technology.",
            filter: "Science & Technology"
        },
        {
            name: "Educational",
            icon: "📚",
            description: "Learn new concepts, knowledge and educational insights.",
            filter: "Educational"
        },
        {
            name: "Short Stories",
            icon: "📖",
            description: "Read interesting short stories and creative fiction.",
            filter: "Short Stories"
        },
        {
            name: "Comedy & Funny",
            icon: "😄",
            description: "Enjoy humorous stories and funny real-life experiences.",
            filter: "Comedy & Funny"
        },
        {
            name: "Social Awareness",
            icon: "🌍",
            description: "Discover writing that spreads awareness about social issues.",
            filter: "Social Awareness"
        },
        {
            name: "Biography",
            icon: "🏆",
            description: "Explore the inspiring journeys of great personalities.",
            filter: "Biography"
        },
        {
            name: "Real-Life Experiences",
            icon: "💡",
            description: "Read personal experiences, lessons and memorable moments.",
            filter: "Real-Life Experiences"
        }
    ];

    // Safe HTML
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

    // Get Story Count
    function getStoryCount(categoryName) {

        if (typeof KATHAVERSE_STORIES === "undefined") {
            return 0;
        }

        return KATHAVERSE_STORIES.filter(story =>
            story.category === categoryName
        ).length;
    }

    // Render Categories
    function renderCategories(categoryList) {

        categoryCount.textContent = categoryList.length;

        if (categoryList.length === 0) {
            categoryGrid.innerHTML = "";
            categoryGrid.hidden = true;
            categoryEmpty.hidden = false;
            return;
        }

        categoryGrid.hidden = false;
        categoryEmpty.hidden = true;

        categoryGrid.innerHTML = categoryList.map(category => {

            const count = getStoryCount(category.filter);

            return `
                <article class="category-card">

                    <div class="category-card-top">

                        <div class="category-icon">
                            ${category.icon}
                        </div>

                        <h3>${escapeHTML(category.name)}</h3>

                        <p>
                            ${escapeHTML(category.description)}
                        </p>

                    </div>

                    <div class="category-card-bottom">

                        <span class="category-story-count">
                            ${count} Stories
                        </span>

                        <a
                            href="explore.html?category=${encodeURIComponent(category.filter)}"
                            class="category-explore-link"
                        >
                            Explore →
                        </a>

                    </div>

                </article>
            `;

        }).join("");
    }

    // Search Categories
    function searchCategories() {

        const searchValue = categorySearch.value
            .trim()
            .toLowerCase();

        const filteredCategories = categories.filter(category => {

            return (
                category.name.toLowerCase().includes(searchValue) ||
                category.description.toLowerCase().includes(searchValue)
            );

        });

        renderCategories(filteredCategories);
    }

    // Search Event
    categorySearch.addEventListener("input", searchCategories);

    // Clear Search
    clearSearch.addEventListener("click", () => {

        categorySearch.value = "";

        searchCategories();

        categorySearch.focus();
    });

    // Initial Render
    renderCategories(categories);

    console.log("KathaVerse Categories loaded successfully!");
    console.log("Total Categories:", categories.length);

});
