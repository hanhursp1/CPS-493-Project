import {PetHunger} from "../../public/scripts/pet.js"
import con from "./db_connect.js"

import {Pet} from "../../public/scripts/pet.js"

const PET_TABLE = "Pet"
const PET_STATS_TABLE = "PetStats"
const PET_APPEARANCE_TABLE = "PetAppearance"
const PET_HUNGER_TABLE = "PetHunger"

function i32FromHex(from) {
	switch (typeof(from)) {
		case "string":
			return (parseInt(from, 16) >> 0)
		case "number":
			return from
		default: throw Error("Invalid type!")
	}
}

// Pets aren't as sensitive as user data. As of right now, all
// info is public-facing. 

export class PetAPI {
	constructor(request) {
		this.id = request.id
		this.ownerID = request.ownerID
	}

	static async createPetTable() {
		let sql = `CREATE TABLE IF NOT EXISTS Pet (
			id INT NOT NULL UNIQUE PRIMARY KEY AUTO_INCREMENT,
			ownerID INT NOT NULL,
			name VARCHAR(64) NOT NULL,
			timeBorn BIGINT,
			CONSTRAINT ownerFK FOREIGN KEY(ownerID) REFERENCES User(id)
		);`

		await con.query(sql)
	}

	static async createPetHungerTable() {
		let sql = `CREATE TABLE IF NOT EXISTS PetHunger (
			petID INT NOT NULL UNIQUE,
			hunger INT,
			lastFed BIGINT,
			hungerRate INT,
			CONSTRAINT petFK FOREIGN KEY(petID) REFERENCES Pet(id)
		);`

		await con.query(sql)
	}

	static async createPetAppearanceTable() {
		let sql = `CREATE TABLE IF NOT EXISTS PetAppearance (
			petID INT NOT NULL UNIQUE,
			speciesID CHAR(32) NOT NULL,
			mainColor INT NOT NULL,
			secondaryColor INT NOT NULL,
			variant INT NOT NULL DEFAULT(0),
			CONSTRAINT petFK FOREIGN KEY(petID) REFERENCES Pet(id)
		);`

		await con.query(sql)
	}

	static async getAllPets() {
		let query = `SELECT * FROM ${PET_TABLE} as Pet
		LEFT JOIN ${PET_APPEARANCE_TABLE} as Appear
		ON Appear.petID = Pet.id
		LEFT JOIN ${PET_HUNGER_TABLE} as Hunger
		ON Hunger.petID = Pet.id;`

		return await con.query(query)
	}

	static async getWithOwner(ownerID) {
		let query = `SELECT * FROM ${PET_TABLE} WHERE ownerID=?;`

		// There can be multiple, so return the array as-is
		return await con.query(query, [ownerID])
	}

	static async getPetWithID(id) {
		let query = `SELECT * FROM ${PET_TABLE} WHERE id=?;`

		return (await con.query(query, [id]))[0]
	}

	static async getAppearance(petID) {
		let query = `SELECT * FROM ${PET_APPEARANCE_TABLE} WHERE petID=?;`

		// Only one, so we can just index into the first
		return (await con.query(query, [petID]))[0]
	}

	static async getHunger(petID) {
		let query = `SELECT * FROM ${PET_HUNGER_TABLE} WHERE petID=?;`

		return (await con.query(query, [petID]))[0]
	}

	static async updateHunger(petID, hunger) {
		let query = `UPDATE ${PET_HUNGER_TABLE} SET hunger=?, lastFed=? WHERE petID=?;`

		await con.query(query, [hunger.hunger, hunger.lastFed, petID])
	}

	static async getFullPetInfo(petID) {
		// I have yet to find a way to create a composite of sorts
		// from a single query (i.e. store appearance in its own "appearance"
		// field), so we'll do this manually lol
		const petInfo = await PetAPI.getPetWithID(petID)
		return new Pet({
			...petInfo,
			"appearance": (await PetAPI.getAppearance(petID)),
			"hunger": (await PetAPI.getHunger(petID))
		})
	} 

	static async createHunger(petID, hunger) {
		let hungerQuery = `INSERT INTO ${PET_HUNGER_TABLE}(petID, hunger, lastFed, hungerRate)
		VALUES (?, ?, ?, ?);`

		await con.query(hungerQuery, [
			petID,
			hunger.hunger, hunger.lastFed, hunger.hungerRate
		])
	}

	static async createAppearance(petID, appearance) {
		let appearanceQuery = `INSERT INTO ${PET_APPEARANCE_TABLE}(petID, speciesID, mainColor, secondaryColor, variant)
		VALUES (?, ?, ?, ?, ?)`

		await con.query(appearanceQuery, [
			petID,
			appearance.speciesID,
			i32FromHex(appearance.mainColor),
			i32FromHex(appearance.secondaryColor),
			appearance.variant
		])
	}

	static async createPet(petInfo, owner) {
		// Don't assume the info we got is 100% valid, fill it out
		// with the correct info!

		petInfo.timeBorn = Math.floor(Date.now() / 1000)
		petInfo.ownerID = owner.id
		petInfo.hunger = PetHunger.default()

		// TODO: Get a random appearance for the pet!

		// Insert our pet and get the id (I think this is how you do it?)
		// https://sidorares.github.io/node-mysql2/docs/examples/queries/simple-queries/insert#resultsetheader
		let petQuery = `INSERT INTO ${PET_TABLE}(ownerID, name, timeBorn)
		VALUES (?, ?, ?);
		`
		const newID = (await con.query(petQuery, [petInfo.ownerID, petInfo.name, petInfo.timeBorn])).insertId
		console.log(newID)
		petInfo.id = newID

		await PetAPI.createHunger(petInfo.id, petInfo.hunger)
		await PetAPI.createAppearance(petInfo.id, petInfo.appearance)

		return PetAPI.getFullPetInfo(petInfo.id)
	}

	static async checkHunger(petID) {
		const hunger = new PetHunger(await PetAPI.getHunger(petID))

		// Check to make sure we got a result!
		if (!hunger) {
			throw Error("Pet does not have hunger for some reson? Fix this dumbass!")
		}

		// Calculate the actual hunger value
		// Treat our hunger as though it's now!
		hunger.hunger = hunger.calculateHunger()
		hunger.lastFed = Math.floor(Date.now() / 1000)

		// TODO: Check if pet's hunger is above threshold. If so,
		// user has neglected their pet, pet is sad, runs away!

		// for now though, just return the hunger
		return hunger
	}

	static async feed(petID, amount) {
		// Get the hunger
		const hunger = new PetHunger(await PetAPI.getHunger(petID))
		console.log(hunger)

		// Update its value
		hunger.hunger = Math.max(hunger.calculateHunger() - amount, 0)
		hunger.lastFed = Math.floor(Date.now() / 1000)

		PetAPI.updateHunger(petID, hunger)

		return hunger
	}

}

PetAPI.createPetTable()
PetAPI.createPetHungerTable()
PetAPI.createPetAppearanceTable()
