import express from 'express'
import { UserAPI } from '../models/user_api.js'

export const user_routes = express.Router()

user_routes.get('/', async (req, res) => {
	try {
		const users = await UserAPI.getAllUsers()
		res.send(users)
	} catch (err) {
		res.status(401).send({message: err.message})
	}
})

user_routes.post('/login', async (req, res) => {
	try {
		console.log(req.body)
		const user = await UserAPI.login(req.body.username, req.body.password)
		console.log(user)
		res.send(user.sanitize().toJSON())
	} catch (err) {
		res.status(401).send({message: err.message})
	}
})

user_routes.post('/register', async (req, res) => {
	try {
		console.log(req.body)
		const user_info = new UserAPI(req.body)
		const user = await user_info.register()
		res.send(user.sanitize().toJSON())
	} catch (err) {
		res.status(401).send({message: err.message})
	}
})

user_routes.delete('/delete', async (req, res) => {
	try {
		console.log(req.body)
		const user_info = new UserAPI(req.body)
		user_info.delete()
		res.send({success: true})
	} catch (err) {
		res.status(401).send({message: err.message})
	}
})
