let username = null;
let userId = null;
let token = null;

async function login(event) {
	event.preventDefault();

	const form = Object.fromEntries(new FormData(document.getElementById("login-form")));
	try {
		const response = await fetch("/login", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(form),
		});

		const data = await response.json();
		if (response.ok) {
			showMsg("Successfully logged in!", "login-msg", "msg msg-success");
			onLogin(data);
		} else {
			showMsg(`Failed to log in: ${data.error}.`, "login-msg", "msg msg-failure");
		}
	} catch (err) {
		showMsg(`An unexpected error occurred: ${err}.`, "login-msg", "msg msg-failure");
	}
}

async function register(event) {
	event.preventDefault();

	const form = Object.fromEntries(new FormData(document.getElementById("register-form")));

	if (form["username"].length < 3) {
		showMsg("Username too short.", "register-msg", "msg msg-failure");
		return;
	}
	if (form["password"].length < 6) {
		showMsg("Password too short.", "register-msg", "msg msg-failure");
		return;
	}

	if (form["password"] !== form["confirm-password"]) {
		showMsg("Passwords don't match.", "register-msg", "msg msg-failure");
		return;
	}

	delete form["confirm-password"];
	try {
		const response = await fetch("/register", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(form),
		});

		const data = await response.json();
		if (response.ok) {
			showMsg("Successfully registered!", "register-msg", "msg msg-success");
			onLogin(data);
		} else {
			showMsg(`Failed to log in: ${data.error}.`, "register-msg", "msg msg-failure");
		}
	} catch (err) {
		showMsg(`An unexpected error occurred: ${err}.`, "register-msg", "msg msg-failure");
	}
}

let dialogCloseTimeout;

function closeDialogs() {
	const login = document.getElementById("login-dialog");
	const register = document.getElementById("register-dialog");

	login.close();
	register.close();
}

function onLogout() {
	username = null;
	userId = null;
	token = null;

	window.sessionStorage.removeItem("username");
	window.sessionStorage.removeItem("userId");
	window.sessionStorage.removeItem("token");

	const loggedInDiv = document.getElementById("logged-in");
	loggedInDiv.style = "display: none";
	const loggedOutDiv = document.getElementById("logged-out");
	loggedOutDiv.style = "";
	const usernameButton = document.getElementById("username-btn");
	usernameButton.innerHTML = "";

	const patternSidebar = document.getElementById("pattern-sidebar");
	patternSidebar.innerHTML = "";

	const voteButtons = document.getElementsByClassName("vote-button");
	for (const b of voteButtons) {
		b.classList.remove("voted");
	}

	const favouriteButtons = document.getElementsByClassName("favourite-button");
	for (const b of favouriteButtons) {
		b.classList.remove("favourited");
	}
}

function onLogin(data) {
	username = data.username;
	userId = data.userId;
	token = data.token;

	window.sessionStorage.setItem("username", username);
	window.sessionStorage.setItem("userId", userId);
	window.sessionStorage.setItem("token", token);

	const usernameButton = document.getElementById("username-btn");
	usernameButton.innerHTML = username;
	const loggedInDiv = document.getElementById("logged-in");
	loggedInDiv.style = "";
	const loggedOutDiv = document.getElementById("logged-out");
	loggedOutDiv.style = "display: none";

	dialogCloseTimeout = setTimeout(closeDialogs, 1000);
	getUserVotes();
	getUserFavourites();
	getUserFavouritePatterns();
	getUserPatterns();
}

function onDialogClose(event) {
	const span = event.target.getElementsByTagName("span")[0];
	span.innerHTML = "";
	span.className = "";

	clearTimeout(dialogCloseTimeout);
}

function showMsg(message, id, className) {
	const span = document.getElementById(id);
	span.className = className;
	span.innerHTML = message;
}
