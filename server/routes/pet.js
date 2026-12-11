import express from 'express'
import { UserAPI } from '../models/user_api.js'
import { PetAPI } from '../models/pet_api.js'
import { Pet } from '../../public/scripts/pet.js'
import {servePetPage} from '../models/pet_page.js'

const router = express.Router()

// Wasn't able to get this working in time
// router.get('/:petID', async (req, res) => {
// 	try {
// 		const petID = parseInt(req.params.petID)
// 		res.render()
// 	} catch (err) {
// 		res.status(401).send({message: err.message})
// 	}
// })

// export default router