<a href="profile.html">
    <button>👤 Profile</button>
</a>
const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser) {
    window.location.href = "login.html";
}

document.getElementById("username").textContent = currentUser.username;

document.getElementById("email").textContent = currentUser.email;
const favorites = JSON.parse(localStorage.getItem("favorites")) || {};

const favoriteCount = favorites[currentUser.email]
    ? favorites[currentUser.email].length
    : 0;

document.getElementById("favoriteCount").textContent =
    `❤️ Favorites: ${favoriteCount}`;
const watchlists = JSON.parse(localStorage.getItem("watchlists")) || {};

const watchlistCount = watchlists[currentUser.email]
    ? watchlists[currentUser.email].length
    : 0;

document.getElementById("watchlistCount").textContent =
    `📺 Watchlist: ${watchlistCount}`;
document.getElementById("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("loggedIn");
    localStorage.removeItem("currentUser");

    window.location.href = "login.html";

});