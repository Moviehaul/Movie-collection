const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (localStorage.getItem("loggedIn") !== "true" || !currentUser) {
    window.location.replace("login.html");
    throw new Error("Not logged in");
}

const movies = "a38759433da8160e11e7287ca0823446";

const movieContainer = document.getElementById("movie-container");
let currentPage = 1;
let isLoading = false;
let isSearching = false;

function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text ?? "";
    return div.innerHTML;
}

function addMovieCards(results) {

    results.forEach(movie => {

        // Skip movies without a poster so there are no broken images
        if (!movie.poster_path) return;

        const card = document.createElement("a");

        card.href = `movie.html?id=${movie.id}`;

        card.innerHTML = `
            <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}"
                 alt="${escapeHTML(movie.title)}">
        `;

        movieContainer.appendChild(card);
    });
}

function loadMovies(page) {

    isLoading = true;

    fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${movies}&certification_country=US&certification.lte=PG-13&sort_by=popularity.desc&page=${page}`)
        .then(response => response.json())
        .then(data => addMovieCards(data.results || []))
        .catch(() => {
            // Let the next scroll try this page again
            currentPage--;
        })
        .finally(() => {
            isLoading = false;
        });
}

loadMovies(currentPage);

window.addEventListener("scroll", () => {

    if (isLoading || isSearching) return;

    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {

        currentPage++;

        loadMovies(currentPage);
    }
});

async function searchMovies() {

    const query = document.getElementById("searchInput").value.trim();

    // Empty search: go back to the popular movies list
    if (!query) {
        isSearching = false;
        movieContainer.innerHTML = "";
        currentPage = 1;
        loadMovies(currentPage);
        return;
    }

    isSearching = true;

    try {
        const response = await fetch(
            `https://api.themoviedb.org/3/search/movie?api_key=${movies}&include_adult=false&query=${encodeURIComponent(query)}`
        );

        const data = await response.json();

        movieContainer.innerHTML = "";

        if (!data.results || data.results.length === 0) {
            movieContainer.innerHTML = "<h2>No movies found.</h2>";
            return;
        }

        addMovieCards(data.results);

    } catch {
        movieContainer.innerHTML = "<h2>Search failed. Check your connection and try again.</h2>";
    }
}

document.getElementById("searchForm").addEventListener("submit", event => {
    event.preventDefault();
    searchMovies();
});

document.getElementById("logout").addEventListener("click", () => {

    localStorage.removeItem("loggedIn");
    localStorage.removeItem("currentUser");

    window.location.href = "login.html";
});

document.getElementById("welcome").textContent = `Welcome, ${currentUser.username}!`;
