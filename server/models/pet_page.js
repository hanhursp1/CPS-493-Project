import { PetAPI } from "./pet_api.js";
import { Pet } from "../../public/scripts/pet.js";
import { Species } from "../../public/scripts/species.js";
import fs from 'fs/promises'
import path from 'path';

const PET_PAGE = (await fs.readFile(path.join(process.cwd(), "server/models/pages/pet_page.html"))).toString()

// async function readSpecies()


// I was gonna finish this but it's way too late and I'm beyond the deadline
// this will have to do for now
export async function servePetPage(id) {
	const pet = new Pet(await PetAPI.getPetWithID(id))
	// const species = 
	if (!pet) throw Error("Could not find pet!")
	const html = PET_PAGE
		.replaceAll("{pet.name}", pet.name)

	return html
}