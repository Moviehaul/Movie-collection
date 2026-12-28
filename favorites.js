const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (localStorage.getItem("loggedIn") !== "true" || !currentUser) {
    window.location.replace("login.html");
    throw new Error("Not logged in");
}

const favorites = JSON.parse(localStorage.getItem("favorites")) || {};

const userFavorites = favorites[currentUser.email] || [];

const container = document.getElementById("favorites-container");

if (userFavorites.length === 0) {

    container.innerHTML = "<h2>No favorite movies yet.</h2>";

} else {

    userFavorites.forEach(movie => {

        const card = document.createElement("a");

        card.href = `movie.html?id=${movie.id}`;

        const img = document.createElement("img");
        img.src = `https://image.tmdb.org/t/p/w500${movie.poster}`;
        img.alt = movie.title || "";

        card.appendChild(img);
        container.appendChild(card);
    });
}
