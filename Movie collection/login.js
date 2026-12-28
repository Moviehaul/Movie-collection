const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(user =>
        user.email === email &&
        user.password === password
    );

    if (user) {

        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("currentUser", JSON.stringify(user));

        alert(`Welcome ${user.username}!`);

        window.location.href = "index.html";

    } else {

        alert("Incorrect email or password.");

    }

}); 