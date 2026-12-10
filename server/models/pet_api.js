// import {PetHunger} from "../../public/scripts/pet.js"
import con from "./db_connect.js"

import {calculateHunger, Pet} from "../../public/scripts/pet.js"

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

	static async makeQuery(clause, args) {
		// Make a query into EVERY pet table

		let query = `SELECT * FROM ${PET_TABLE} AS Pet
		LEFT JOIN ${PET_APPEARANCE_TABLE} as Appearance
		ON Appearance.petID = Pet.id
		LEFT JOIN ${PET_HUNGER_TABLE} as Hunger
		ON Hunger.petID = Pet.id
		${clause}
		;`

		return await con.query(query, args)
	}

	static async getAllPets() {
		return PetAPI.makeQuery("")
	}

	static async getWithOwner(ownerID) {
		// let query = `SELECT * FROM ${PET_TABLE} WHERE ownerID=?;`

		// // There can be multiple, so return the array as-is
		// return await con.query(query, [ownerID])
		return await PetAPI.makeQuery("WHERE Pet.ownerID=?", [ownerID])
	}

	static async getPetWithID(id) {
		// let query = `SELECT * FROM ${PET_TABLE} WHERE id=?;`

		// return (await con.query(query, [id]))[0]
		return (await PetAPI.makeQuery("WHERE Pet.id=?", [id]))[0]
	}

	static async getJustPetWithID(id) {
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

	static async updateHunger(pet) {
		let query = `UPDATE ${PET_HUNGER_TABLE} SET hunger=?, lastFed=? WHERE petID=?;`

		await con.query(query, [pet.hunger, pet.lastFed, pet.id])
	}

	static async createHunger(petInfo) {
		let hungerQuery = `INSERT INTO ${PET_HUNGER_TABLE}(petID, hunger, lastFed, hungerRate)
		VALUES (?, ?, ?, ?);`

		await con.query(hungerQuery, [
			petInfo.id,
			petInfo.hunger, petInfo.lastFed, petInfo.hungerRate
		])
	}

	static async createAppearance(petInfo) {
		let appearanceQuery = `INSERT INTO ${PET_APPEARANCE_TABLE}(petID, speciesID, mainColor, secondaryColor, variant)
		VALUES (?, ?, ?, ?, ?)`

		await con.query(appearanceQuery, [
			petInfo.id,
			petInfo.speciesID,
			i32FromHex(petInfo.mainColor),
			i32FromHex(petInfo.secondaryColor),
			petInfo.variant
		])
	}

	static async createPet(petInfo, owner) {
		// Don't assume the info we got is 100% valid, fill it out
		// with the correct info!

		petInfo.timeBorn = Math.floor(Date.now() / 1000)
		petInfo.ownerID = owner.id
		petInfo.defaultHunger()

		// TODO: Get a random appearance for the pet!
		petInfo.defaultAppearance()

		// Insert our pet and get the id (I think this is how you do it?)
		// https://sidorares.github.io/node-mysql2/docs/examples/queries/simple-queries/insert#resultsetheader
		let petQuery = `INSERT INTO ${PET_TABLE}(ownerID, name, timeBorn)
		VALUES (?, ?, ?);
		`
		const newID = (await con.query(petQuery, [petInfo.ownerID, petInfo.name, petInfo.timeBorn])).insertId
		console.log(newID)
		petInfo.id = newID

		await PetAPI.createHunger(petInfo)
		await PetAPI.createAppearance(petInfo)

		return PetAPI.getPetWithID(petInfo.id)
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
		const pet = new Pet(await PetAPI.getPetWithID(petID))
		console.log(pet)

		// Update its value
		pet.hunger = Math.max(pet.calculateHunger() - amount, 0)
		pet.lastFed = Math.floor(Date.now() / 1000)

		PetAPI.updateHunger(pet)

		return pet
	}

}

PetAPI.createPetTable()
PetAPI.createPetHungerTable()
PetAPI.createPetAppearanceTable()
