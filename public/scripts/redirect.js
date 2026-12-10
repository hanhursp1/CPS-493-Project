import {isLoggedIn} from "./scripts/api.js"
if (!isLoggedIn()) {
	window.location.href = "login.html"
}