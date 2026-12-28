const currentUser = JSON.parse(localStorage.getItem("currentUser"));

const favorites = JSON.parse(localStorage.getItem("favorites")) || {};

const userFavorites = favorites[currentUser.email] || [];

const container = document.getElementById("favorites-container");

if(userFavorites.length === 0){

    container.innerHTML = "<h2>No favorite movies yet.</h2>";

}else{

    userFavorites.forEach(movie=>{

        const card = document.createElement("a");

        card.href = `movie.html?id=${movie.id}`;

        card.innerHTML = `
            <img src="https://image.tmdb.org/t/p/w500${movie.poster}">
        `;

        container.appendChild(card);

    });

}