const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (localStorage.getItem("loggedIn") !== "true" || !currentUser) {
    window.location.replace("login.html");
    throw new Error("Not logged in");
}

const movies = "a38759433da8160e11e7287ca0823446";
const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");
const movieDetails = document.getElementById("movie-details");

function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text ?? "";
    return div.innerHTML;
}

// Adds or removes a movie from one of the user's saved lists ("favorites" or "watchlists").
function setupListButton(button, storageKey, movie, addText, removeText, addedMsg, removedMsg) {

    const lists = JSON.parse(localStorage.getItem(storageKey)) || {};

    if (!lists[currentUser.email]) {
        lists[currentUser.email] = [];
    }

    const userList = lists[currentUser.email];

    const isInList = () => userList.some(item => item.id === movie.id);

    button.textContent = isInList() ? removeText : addText;

    button.addEventListener("click", () => {

        const index = userList.findIndex(item => item.id === movie.id);

        if (index !== -1) {
            userList.splice(index, 1);
            button.textContent = addText;
            alert(removedMsg);
        } else {
            userList.push({
                id: movie.id,
                title: movie.title,
                poster: movie.poster_path
            });
            button.textContent = removeText;
            alert(addedMsg);
        }

        localStorage.setItem(storageKey, JSON.stringify(lists));
    });
}

// The user's country from the browser language (e.g. "en-GB" -> "GB"), US if unknown
function getCountry() {
    const parts = (navigator.language || "").split("-");
    return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "US";
}

// Builds the "Where to Watch" section from TMDB watch provider data (powered by JustWatch)
function buildWatchHTML(providerData) {

    const results = providerData.results || {};
    let country = getCountry();

    if (!results[country]) {
        country = results.US ? "US" : Object.keys(results)[0];
    }

    const info = country ? results[country] : null;

    if (!info) {
        return `
            <div class="where-to-watch">
                <h2>Where to Watch</h2>
                <p>This movie isn't available to stream, rent or buy online right now.</p>
            </div>
        `;
    }

    const groups = [
        ["flatrate", "Stream"],
        ["free", "Free"],
        ["ads", "Free with ads"],
        ["rent", "Rent"],
        ["buy", "Buy"]
    ];

    const groupsHTML = groups
        .filter(([key]) => info[key] && info[key].length)
        .map(([key, label]) => `
            <div class="provider-group">
                <h3>${label}</h3>
                <div class="provider-logos">
                    ${info[key].map(p => `
                        <a href="${escapeHTML(info.link)}" target="_blank" rel="noopener" title="${escapeHTML(p.provider_name)}">
                            <img src="https://image.tmdb.org/t/p/w92${p.logo_path}" alt="${escapeHTML(p.provider_name)}">
                        </a>
                    `).join("")}
                </div>
            </div>
        `).join("");

    return `
        <div class="where-to-watch">
            <h2>Where to Watch <span class="country">(${escapeHTML(country)})</span></h2>
            ${groupsHTML}
            <p class="attribution">Streaming info by <a href="https://www.justwatch.com" target="_blank" rel="noopener">JustWatch</a></p>
        </div>
    `;
}

if (!movieId) {
    movieDetails.innerHTML = "<p>No movie selected.</p>";
} else {

    Promise.all([
        fetch(`https://api.themoviedb.org/3/movie/${encodeURIComponent(movieId)}?api_key=${movies}`).then(r => r.json()),
        fetch(`https://api.themoviedb.org/3/movie/${encodeURIComponent(movieId)}/videos?api_key=${movies}`).then(r => r.json()),
        fetch(`https://api.themoviedb.org/3/movie/${encodeURIComponent(movieId)}/watch/providers?api_key=${movies}`)
            .then(r => r.json())
            .catch(() => ({}))
    ])
    .then(([movie, videoData, providerData]) => {

        if (!movie.id) {
            movieDetails.innerHTML = "<p>Movie not found.</p>";
            return;
        }

        const trailer = (videoData.results || []).find(video =>
            video.site === "YouTube" && video.type === "Trailer"
        );

        let trailerHTML = "<p>No trailer available.</p>";

        if (trailer) {
            trailerHTML = `
                <iframe
                    width="700"
                    height="400"
                    src="https://www.youtube.com/embed/${encodeURIComponent(trailer.key)}"
                    frameborder="0"
                    allowfullscreen>
                </iframe>
            `;
        }

        // Public-domain movies can be watched in full on the Free Movies page
        const isFree = FREE_MOVIES.some(m => m.tmdbId === movie.id);
        const watchFreeHTML = isFree
            ? `<a id="watchFreeBtn" href="free.html?id=${movie.id}">▶ Watch Full Movie Free</a>`
            : "";

        const posterHTML = movie.poster_path
            ? `<img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${escapeHTML(movie.title)}">`
            : "";

        movieDetails.innerHTML = `
            <div class="content">

                <div class="left">
                    <button id="favoriteBtn"></button>
                    <button id="watchlistBtn"></button>
                    ${watchFreeHTML}
                    ${posterHTML}

                    <h1>${escapeHTML(movie.title)}</h1>

                    <h2>⭐ ${(movie.vote_average || 0).toFixed(1)}/10</h2>

                    <p>${escapeHTML(movie.overview)}</p>

                </div>

                <div class="right">

                    ${trailerHTML}

                    ${buildWatchHTML(providerData)}

                </div>

            </div>
        `;

        setupListButton(
            document.getElementById("favoriteBtn"), "favorites", movie,
            "❤️ Add to Favorites", "💔 Remove from Favorites",
            "Added to favorites!", "Removed from favorites!"
        );

        setupListButton(
            document.getElementById("watchlistBtn"), "watchlists", movie,
            "📺 Add to Watchlist", "🗑️ Remove from Watchlist",
            "Added to Watchlist!", "Removed from Watchlist!"
        );

        // Set the blurred background
        if (movie.backdrop_path) {
            document.body.style.backgroundImage =
                `url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`;
        }
    })
    .catch(() => {
        movieDetails.innerHTML = "<p>Could not load this movie. Check your connection and try again.</p>";
    });
}
