const movies = "a38759433da8160e11e7287ca0823446";
const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");
const movieDetails = document.getElementById("movie-details");

// Get movie details
fetch(`https://api.themoviedb.org/3/movie/${movieId}?api_key=${movies}`)
.then(response => response.json())
.then(movie => {

    // Get the trailer
    fetch(`https://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${movies}`)
    .then(response => response.json())
    .then(videoData => {

        const trailer = videoData.results.find(video =>
            video.site === "YouTube" && video.type === "Trailer"
        );

        let trailerHTML = "<p>No trailer available.</p>";

        if (trailer) {
            trailerHTML = `
                <iframe
                    width="700"
                    height="400"
                    src="https://www.youtube.com/embed/${trailer.key}"
                    frameborder="0"
                    allowfullscreen>
                </iframe>
            `;
        }

        movieDetails.innerHTML = `
            <div class="content">

                <div class="left">
                    <button id="favoriteBtn"> Add to Favorites</button>
                    <button id="watchlistBtn"> Add to Watchlist</button>
                    <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}">

                    <h1>${movie.title}</h1>

                    <h2>⭐ ${movie.vote_average.toFixed(1)}/10</h2>

                    <p>${movie.overview}</p>

                </div>

                <div class="right">

                    ${trailerHTML}

                </div>

            </div>
        `;
        
        const favoriteBtn = document.getElementById("favoriteBtn");
        const watchlistBtn = document.getElementById("watchlistBtn");

        let watchlists = JSON.parse(localStorage.getItem("watchlists")) || {};

        if (!watchlists[currentUser.email]) {
            watchlists[currentUser.email] = [];
        }
        const inWatchlist = watchlists[currentUser.email].find(
        movieItem => movieItem.id === movie.id
        );

        if (inWatchlist) {
            watchlistBtn.textContent = "🗑️ Remove from Watchlist";
        } else {
            watchlistBtn.textContent = "📺 Add to Watchlist";
        }
        watchlistBtn.addEventListener("click", () => {

        const index = watchlists[currentUser.email].findIndex(
            movieItem => movieItem.id === movie.id
        );

        if (index !== -1) {

            watchlists[currentUser.email].splice(index, 1);

            watchlistBtn.textContent = "📺 Add to Watchlist";

            alert("Removed from Watchlist!");

        } else {

            watchlists[currentUser.email].push({
                id: movie.id,
                title: movie.title,
                poster: movie.poster_path
            });

            watchlistBtn.textContent = "🗑️ Remove from Watchlist";

            alert("Added to Watchlist!");

        }

        localStorage.setItem("watchlists", JSON.stringify(watchlists));

        });

        favoriteBtn.addEventListener("click", () => {

            const index = favorites[currentUser.email].findIndex(
                fav => fav.id === movie.id
            );

            if (index !== -1) {

                favorites[currentUser.email].splice(index, 1);

                favoriteBtn.textContent = "❤️ Add to Favorites";

                alert("Removed from favorites!");

            } else {

                favorites[currentUser.email].push({
                    id: movie.id,
                    title: movie.title,
                    poster: movie.poster_path
                });

                favoriteBtn.textContent = "💔 Remove from Favorites";

                alert("Added to favorites!");

            }

            localStorage.setItem("favorites", JSON.stringify(favorites));

        });
        // Set the blurred background
        document.body.style.backgroundImage =
            `url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`;

    });

});
const favoriteBtn = document.getElementById("favoriteBtn");

const currentUser = JSON.parse(localStorage.getItem("currentUser"));

let favorites = JSON.parse(localStorage.getItem("favorites")) || {};

if (!favorites[currentUser.email]) {
    favorites[currentUser.email] = [];
}

const alreadyAdded = favorites[currentUser.email].find(
    fav => fav.id === movie.id
);

if (alreadyAdded) {
    favoriteBtn.textContent = "💔 Remove from Favorites";
} else {
    favoriteBtn.textContent = "❤️ Add to Favorites";
}