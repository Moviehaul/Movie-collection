const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (localStorage.getItem("loggedIn") !== "true" || !currentUser) {
    window.location.replace("Login.html");
    throw new Error("Not logged in");
}

const movies = "a38759433da8160e11e7287ca0823446";

const container = document.getElementById("free-container");
const playerSection = document.getElementById("player-section");
const player = document.getElementById("player");

const detailsById = {};

function playMovie(freeMovie) {

    const details = detailsById[freeMovie.tmdbId] || {};

    player.src = `https://archive.org/embed/${encodeURIComponent(freeMovie.archiveId)}`;

    const year = details.release_date ? ` (${details.release_date.slice(0, 4)})` : "";
    document.getElementById("player-title").textContent = (details.title || "") + year;
    document.getElementById("player-overview").textContent = details.overview || "";
    document.getElementById("player-details").href = `movie.html?id=${freeMovie.tmdbId}`;

    playerSection.hidden = false;
    playerSection.scrollIntoView({ behavior: "smooth" });

    // Keep the chosen movie in the address bar so the link can be shared
    history.replaceState(null, "", `free.html?id=${freeMovie.tmdbId}`);
}

Promise.all(FREE_MOVIES.map(freeMovie =>
    fetch(`https://api.themoviedb.org/3/movie/${freeMovie.tmdbId}?api_key=${movies}`)
        .then(r => r.json())
        .catch(() => ({}))
))
.then(allDetails => {

    FREE_MOVIES.forEach((freeMovie, i) => {

        const details = allDetails[i];
        detailsById[freeMovie.tmdbId] = details;

        const card = document.createElement("button");
        card.className = "free-card";
        card.title = `Watch ${details.title || ""}`;

        if (details.poster_path) {
            const img = document.createElement("img");
            img.src = `https://image.tmdb.org/t/p/w500${details.poster_path}`;
            img.alt = details.title || "";
            card.appendChild(img);
        } else {
            card.textContent = details.title || freeMovie.archiveId;
        }

        const badge = document.createElement("span");
        badge.className = "play-badge";
        badge.textContent = "▶ Watch";
        card.appendChild(badge);

        card.addEventListener("click", () => playMovie(freeMovie));

        container.appendChild(card);
    });

    // Open a movie straight away if the link has ?id=
    const requestedId = Number(new URLSearchParams(window.location.search).get("id"));
    const requested = FREE_MOVIES.find(m => m.tmdbId === requestedId);

    if (requested) {
        playMovie(requested);
    }
});
