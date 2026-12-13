
const API_BASE_URL = "http://localhost:8080/api/customers";

// Get the registration form
const registerForm = document.getElementById("register-form");

// Get the login form
const loginForm = document.getElementById("login-form");

// Switch between Login and Register
document.getElementById("show-register").addEventListener("click", function () {
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
});

document.getElementById("show-login").addEventListener("click", function () {
    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
});

// Customer Registration
registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    try {

        const response = await shopFetch(`${API_BASE_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Registration failed");
            return;
        }

        alert("Registration successful! You can now login.");

        registerForm.reset();

        registerForm.classList.add("hidden");
        loginForm.classList.remove("hidden");

    } catch (error) {

        console.error("Registration error:", error);

        alert("Cannot connect to the server. Please check whether the backend is running.");

    }

});



// Customer Login
loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    try {

        const response = await shopFetch(`${API_BASE_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Login failed");
            return;
        }

        // Save customer details and JWT token
        localStorage.setItem("customerToken", data.token);
        localStorage.setItem("customerId", data.customerId);
        localStorage.setItem("customerName", data.name);
        localStorage.setItem("customerEmail", data.email);

        alert("Login successful! Welcome, " + data.name);

        // Go to home page
        window.location.href = "index.html";

    } catch (error) {

        console.error("Login error:", error);

        alert("Cannot connect to the server. Please check whether the backend is running.");

    }

});
