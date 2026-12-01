const express = require('express')
const User = require('../models/user')

const router = express.Router()

router.get('/', (req, res) => {
	try {
		const user = new User(0, "John", "Example", "example@gmail.com", "example123", "secretPassword!")
		res.send([user])
	} catch (err) {
		res.status(401).send({message: err.message})
	}
})

module.exports = router