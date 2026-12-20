
/* =================================
   SOCIALHUB APPLICATION
================================= */

// 1. LOAD SAVED POSTS

let posts = JSON.parse(
    localStorage.getItem("socialhub_posts")
) || [];

let editingPostId = null;


// 2. NAVIGATION

function showSection(sectionId) {

    const sections = document.querySelectorAll(".section");

    sections.forEach(section => {
        section.classList.add("hidden");
    });

    document
        .getElementById(sectionId)
        .classList.remove("hidden");

    renderPosts();
    updateDashboard();
}


// 3. CREATE OR UPDATE POST

const postForm = document.getElementById("postForm");

postForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Get form values

    const title = document
        .getElementById("postTitle")
        .value.trim();

    const caption = document
        .getElementById("postCaption")
        .value.trim();

    const date = document
        .getElementById("postDate")
        .value;

    const status = document
        .getElementById("postStatus")
        .value;


    // Get selected platforms

    const platformInputs = document.querySelectorAll(
        'input[name="platform"]:checked'
    );

    const platforms = [];

    platformInputs.forEach(input => {
        platforms.push(input.value);
    });


    // Validate platforms

    if (platforms.length === 0) {
        alert("Select at least one platform.");
        return;
    }


    // Create post object

    const post = {

        id: editingPostId || Date.now(),

        title: title,

        caption: caption,

        platforms: platforms,

        date: date,

        status: status,

        createdAt: new Date().toISOString()

    };


    // Update existing post or create new post

    if (editingPostId !== null) {

        posts = posts.map(existingPost => {

            if (existingPost.id === editingPostId) {
                return post;
            }

            return existingPost;

        });

        editingPostId = null;

    } else {

        posts.push(post);

    }


    // Save data

    savePosts();


    // Reset form

    postForm.reset();


    // Return to dashboard

    showSection("dashboard");

    alert("Post saved successfully!");

});


// 4. SAVE POSTS TO LOCAL STORAGE

function savePosts() {

    localStorage.setItem(
        "socialhub_posts",
        JSON.stringify(posts)
    );

}


// 5. DISPLAY POSTS

function renderPosts() {

    const postList = document.getElementById("postList");

    const recentPosts = document.getElementById("recentPosts");

    postList.innerHTML = "";

    recentPosts.innerHTML = "";


    posts.forEach(post => {

        const card = document.createElement("div");

        card.className = "post-card";


        card.innerHTML = `

            <h3>${escapeHTML(post.title)}</h3>

            <p>${escapeHTML(post.caption)}</p>

            <p>
                Platforms:
                ${escapeHTML(post.platforms.join(", "))}
            </p>

            <p>
                Status:
                ${escapeHTML(post.status)}
            </p>

            <p>
                Date:
                ${escapeHTML(post.date || "Not scheduled")}
            </p>

            <button onclick="editPost(${post.id})">
                Edit
            </button>

            <button
                class="delete-button"
                onclick="deletePost(${post.id})"
            >
                Delete
            </button>

        `;


        postList.appendChild(card);


        // Show recent posts on dashboard

        const recentCard = card.cloneNode(true);

        recentPosts.appendChild(recentCard);

    });

}


// 6. EDIT POST

function editPost(postId) {

    const post = posts.find(function(item) {

        return item.id === postId;

    });


    if (!post) {
        return;
    }


    editingPostId = postId;


    document.getElementById("postTitle").value =
        post.title;

    document.getElementById("postCaption").value =
        post.caption;

    document.getElementById("postDate").value =
        post.date;

    document.getElementById("postStatus").value =
        post.status;


    // Select previously chosen platforms

    document.querySelectorAll(
        'input[name="platform"]'
    ).forEach(input => {

        input.checked = post.platforms.includes(
            input.value
        );

    });


    showSection("composer");

}


// 7. DELETE POST

function deletePost(postId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this post?"
    );


    if (!confirmDelete) {
        return;
    }


    posts = posts.filter(function(post) {

        return post.id !== postId;

    });


    savePosts();

    renderPosts();

    updateDashboard();

}


// 8. SEARCH POSTS

document
    .getElementById("searchInput")
    .addEventListener("input", function() {

        const searchTerm = this.value.toLowerCase();

        const filteredPosts = posts.filter(function(post) {

            return (
                post.title.toLowerCase().includes(searchTerm) ||
                post.caption.toLowerCase().includes(searchTerm)
            );

        });


        const postList = document.getElementById("postList");

        postList.innerHTML = "";


        filteredPosts.forEach(post => {

            const card = document.createElement("div");

            card.className = "post-card";

            card.innerHTML = `
                <h3>${escapeHTML(post.title)}</h3>
                <p>${escapeHTML(post.caption)}</p>
                <p>Status: ${escapeHTML(post.status)}</p>
            `;

            postList.appendChild(card);

        });

});


// 9. UPDATE DASHBOARD STATISTICS

function updateDashboard() {

    document.getElementById("totalPosts").textContent =
        posts.length;


    const drafts = posts.filter(function(post) {

        return post.status === "Draft";

    });


    const scheduled = posts.filter(function(post) {

        return post.status === "Scheduled";

    });


    document.getElementById("totalDrafts").textContent =
        drafts.length;


    document.getElementById("totalScheduled").textContent =
        scheduled.length;

}


// 10. ESCAPE HTML TO PREVENT INJECTED HTML

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(char) {

        const replacements = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return replacements[char];

    });

}


// 11. INITIALIZE APPLICATION

renderPosts();

updateDashboard();

showSection("dashboard");
