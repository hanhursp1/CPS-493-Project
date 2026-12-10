import express from 'express'
import { UserAPI } from '../models/user_api.js'
import { PetAPI } from '../models/pet_api.js'
import { Pet } from '../../public/scripts/pet.js'

export const pet_routes = express.Router()

pet_routes.get('/', async (req, res) => {
	try {
		const pets = await PetAPI.getAllPets()
		res.send(pets)
	} catch (err) {
		res.status(401).send({message: err.message})
	}
})

// User wants to adopt a pet!
pet_routes.post('/adopt', async(req, res) => {
	try {
		// Get the attached user
		const user = new UserAPI(req.body.user)
		// Fill out the user's data with the respective database info
		await user.fill()
		console.log(user)
		// Check if the user is who they say they are
		if (!(await user.validate())) {
			throw Error("Failed to validate user!")
		}

		const pet = new Pet(req.body.pet)
		const result = await PetAPI.createPet(pet, user)
		console.log(result)

		// Send the pet back over!
		res.send(result.toJSON())

	} catch (err) {
		res.status(401).send({message: err.message})
	}
})

// https://expressjs.com/en/guide/routing/#route-parameters
pet_routes.get('/:petID', async(req, res) => {
	try {
		const petID = parseInt(req.params.petID)
		res.send((await PetAPI.getFullPetInfo(petID)).toJSON())
	} catch (err) {
		res.status(401).send({message: err.message})
	}
})

// pet_routes.get('/:petID/hunger', async(req, res) => {
// 	try {
// 		const petID = parseInt(req.params.petID)
// 		res.send((await PetAPI.checkHunger(petID)).toJSON())
// 	} catch (err) {
// 		res.status(401).send({message: err.message})
// 	}
// })

pet_routes.post('/:petID/feed', async(req, res) => {
	try {
		// TODO: Make it so that the user has to actuall use food
		const petID = parseInt(req.params.petID)
		const amount = req.body.amount
		res.send((await PetAPI.feed(petID, amount)))
	} catch (err) {
		res.status(401).send({message: err.message})
	}
})