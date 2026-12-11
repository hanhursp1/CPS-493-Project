export const API_BASE = "http://localhost:3000/api"
export const USER_DATA_KEY = "userData"

// https://www.geeksforgeeks.org/javascript/how-to-make-a-http-request-in-javascript/
export async function api(link, body = {}, method = "GET") {
	// Get an API response using our base URL
	let response
	if (method === "GET") {
		response = await (await fetch(API_BASE + link)).json()
	} else {
		response = await (await fetch(API_BASE + link, {
			method: method,
			body: JSON.stringify(body),
			headers: {
				"Content-type": "application/json",
			}
		})).json()
	}
	return response
}

export async function login(username, password) {
	const userData = {username, password}
	const response = await api("/users/login", userData, "POST")
	// Success if we got back something other than an error
	if (response.id) {
		userData.id = response.id
		// This is NOT a secure method of credential storage
		localStorage.setItem(USER_DATA_KEY, JSON.stringify(userData))
	} else {
		console.log(`Failed to login. Got response: ${response}`)
	}
}

export async function register(username, password, email) {
	const registerData = {
		username, password, email
	}

	const response = await api("/users/register", registerData, "POST")
	if (response.id) {
		await login(username, password)
	}
}

export function logOut() {
	localStorage.removeItem(USER_DATA_KEY)
}

export function getStoredCredentials() {
	// Seriously, this is an AWFUL idea
	return JSON.parse(localStorage.getItem(USER_DATA_KEY))
}

export function isLoggedIn() {
	// Convert truthy value to a bool
	return (!!getStoredCredentials())
}

export async function getPetsOfUser(userID) {
	return await api(`/users/${userID}/pets`)
}

export async function getPetsOfCurrentUser() {
	const user = getStoredCredentials()
	if (!user) {throw Error("User is not logged in!")}
	return await getPetsOfUser(user.id)
}

export async function feedPet(petID, amount) {
	return await api(`/pets/${petID}/feed`, {amount}, "POST")
} 

export async function adoptPet(pet) {
	let user = getStoredCredentials()
	if (!user) {
		throw Error("User is not logged in!")
	}
	return await api(`/pets/adopt`, {
		user: user,
		pet: pet.toJSON()
	}, "POST")
}