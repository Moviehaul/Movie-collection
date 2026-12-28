const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Check if email already exists
    const userExists = users.find(user => user.email === email);

    if (userExists) {
        alert("An account with this email already exists.");
        return;
    }

    const user = {
        username,
        email,
        password
    };

    users.push(user);

    localStorage.setItem("users", JSON.stringify(users));

    alert("Account Created!");

    window.location.href = "Login.html";

});