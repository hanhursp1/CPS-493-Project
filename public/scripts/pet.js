import { getSpecies, Species } from "./species.js"
import { feedPet } from "./api.js"

function hexColor(value) {
	// Since we store our colors as an integer, it might be
	// necessary to convert it
	switch (typeof(value)) {
		case "undefined":
			return "FFFFFFFF"
		case "string":
			return value
		case "number":
			return (value>>>0).toString(16).padStart(8, "0")
		default:
			throw Error("Color should only be a string or number! got: " + value)
	}
}

// A version of the function detached from the class, so we
// can use it in the backend
export function calculateHunger(hunger) {
}

export class Pet {
	constructor(response) {
		// Core (Pet)
		this.id = response.id
		this.ownerID = response.ownerID
		this.name = response.name
		this.timeBorn = response.timeBorn

		// Appearance (PetAppearance)
		this.speciesID = response.speciesID
		this.mainColor = hexColor(response.mainColor)
		this.secondaryColor = hexColor(response.secondaryColor) 
		this.variant = response.variant

		// Hunger (PetHunger)
		this.hunger = response.hunger
		this.lastFed = response.lastFed
		this.hungerRate = response.hungerRate
	}

	toJSON() {
		return {
			// Core (Pet)
			id: this.id,
			ownerID: this.ownerID,
			name: this.name,
			timeBorn: this.timeBorn,

			// Appearance (PetAppearance)
			speciesID: this.speciesID,
			mainColor: this.mainColor,
			secondaryColor: this.secondaryColor ,
			vairant: this.variant,

			// Hunger (PetHunger)
			hunger: this.hunger,
			lastFed: this.lastFed,
			hungerRate: this.hungerRate
		}
	}

	// Because we can't monitor every pet every second, instead we just store
	// when the pet was last fed and calculate the time difference since then!
	calculateHunger() {
		const now = Math.floor(Date.now() / 1000)
		const delta = now - this.lastFed
		const hungerIncrement = delta / this.hungerRate
		return Math.floor(this.hunger + hungerIncrement)
	}

	defaultHunger() {
		this.hunger = 250
		this.lastFed = Math.floor(Date.now() / 1000)
		this.hungerRate = 3600
	}

	defaultAppearance() {
		this.speciesID = this.speciesID || "s_stenops"
		this.mainColor = this.mainColor || "FFFFFFFF"
		this.secondaryColor = this.secondaryColor || "000000FF"
		this.variant = this.variant || 0
	}

	feed() {

	}

	async display() {
		const species = await getSpecies(this.speciesID)

		const speciesDisplay = species.display().replace("{variant}", this.variant)
		console.log(this.variant)

		return 	`
			${speciesDisplay}
			<h5><strong>Name</strong></h5><p class="pet-field">
				${this.name}
			</p>
			<h5><strong>Species</strong></h5><p class="pet-field">
				${species.fullName()}
			</p>
			<h5><strong>Description</strong></h5><p class="pet-field">
				This is a placeholder!
			</p>
			<h5><strong>Hunger Level</strong></h5><p class="pet-field" id="hunger-${this.id}">
				${this.calculateHunger()}
			</p>
			<button onclick="feed(${this.id}, 5)">Feed Me!</button>
		`
	}
}