export class Pet {
	constructor(response) {
		this.id = response.id
		this.ownerID = response.ownerID
		this.name = response.name
		this.timeBorn = response.timeBorn

		// Associated values
		if (response.appearance) {
			this.appearance = new PetApearance(response.appearance)
		} else {
			this.appearance = PetApearance.default()
		}

		if (response.hunger) {
			this.hunger = new PetHunger(response.hunger)
		} else {
			this.hunger = PetHunger.default()
		}
	}

	toJSON() {
		return {
			id: this.id,
			ownerID: this.ownerID,
			name: this.name,
			timeBorn: this.timeBorn,
			appearance: (this.appearance) ? this.appearance.toJSON() : undefined,
			hunger: (this.hunger) ? this.hunger.toJSON() : undefined
		}
	}
}

function hexColor(value) {
	// Since we store our colors as an integer, it might be
	// necessary to convert it
	switch (typeof(value)) {
		case "undefined":
			return "FFFFFFFF"
		case "string":
			return value
		case "number":
			return (value>>>0).toString(16)
		default:
			throw Error("Color should only be a string or number! got: " + value)
	}
}

export class PetApearance {
	constructor(response) {
		this.petID = response.petID
		this.speciesID = response.speciesID
		this.mainColor = hexColor(response.mainColor)
		this.secondaryColor = hexColor(response.secondaryColor)
		this.variant = response.variant
	}

	static default() {
		return new PetApearance({
			petID: undefined,
			speciesID: "s_stenops",
			mainColor: "FFFFFFFF",
			secondaryColor: "000000FF",
			variant: 0
		})
	}

	toJSON() {
		return {
			petID: this.petID,
			speciesID: this.speciesID,
			mainColor: this.mainColor,
			secondaryColor: this.secondaryColor,
			variant: this.variant
		}
	}
}

export class PetHunger {
	constructor(response) {
		this.petID = response.petID
		this.hunger = response.hunger
		this.lastFed = response.lastFed
		this.hungerRate = response.hungerRate
	}

	calculateHunger() {
		const now = Math.floor(Date.now() / 1000)
		const delta = now - this.lastFed
		const hungerIncrement = delta / this.hungerRate
		return Math.floor(this.hunger + hungerIncrement)
	}

	static default() {
		return new PetHunger({
			petID: undefined,
			hunger: 0,
			lastFed: Math.floor(Date.now() / 1000),
			hungerRate: 360
		})
	}

	toJSON() {
		return {
			petID: this.petID,
			hunger: this.hunger,
			lastFed: this.lastFed,
			hungerRate: this.hungerRate
		}
	}
}