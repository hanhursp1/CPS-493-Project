import { isLoggedIn } from "./api.js"

const nav = document.getElementById("navigation")
// const logout = 

if (isLoggedIn()) {
	nav.innerHTML = `
	<ul>
		<li><a href="./login.html">Log In</a></li>
		<li><a href="./register.html">Register</a></li>
		<li><a href="./pet.html">My Pets</a></li>
		<li><a href="./adopt.html">Adopt a New Pet</a></li>
		<li><a href="./products.html">Merch</a></li>
	</ul>
	`
} else {
	nav.innerHTML = `
	<ul>
		<li><a href="./login.html">Log In</a></li>
		<li><a href="./register.html">Register</a></li>
		<li><a href="./products.html">Merch</a></li>
	</ul>
	`
}