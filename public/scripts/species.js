export class Species {
	constructor(response) {
		this.id = response.id
		this.genus = response.genus
		this.species = response.species
		this.layers = response.layers
		this.basicSprite = response.basicSprite
	}

	static async fromID(id) {
		// Get species information from id
		let response = await (await fetch(`/species/${id}/manifest.json`)).json()
		if (!response) return null
		response.id = id

		return new Species(response)
	}

	fullName() {
		return `${this.genus} ${this.species}`
	}

	getPath() {
		return `/species/${id}`
	}

	constructDisplay() {
		return `<div>
			<img src="${this.getPath()}/${this.basicSprite}" width="500">
		</div>`
	}
}
// Cache each species we encounter so far as to avoid fetching
// the same JSON file multiple times
let speciesCache = {}

export function getSpecies(id) {
	// Get a cached result
	if (!speciesCache[id]) {
		speciesCache[id] = Species.fromID(id)
		return speciesCache[id]
	}
}