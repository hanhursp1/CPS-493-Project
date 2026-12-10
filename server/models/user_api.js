import con from "./db_connect.js"
import bcrypt from "bcrypt"

const USER_TABLE = "User";

export class UserAPI {
	constructor(request) {
		if (request) {
			this.id = request.id
			this.email = request.email
			this.username = request.username
			this.password = request.password
			this.passwordHash = request.passwordHash
		}
	}

	toJSON() {
		return {
			id: this.id,
			email: this.email,
			username: this.username
		}
	}

	/**
	 * 
	 * @param {String} pass 
	 * @returns {String}
	 */
	confirmPass(pass) {
		return this.password === pass
	}

	static async createTable() {
		let sql = `CREATE TABLE IF NOT EXISTS ${USER_TABLE} (
			id INT NOT NULL UNIQUE PRIMARY KEY AUTO_INCREMENT,
			username CHAR(32) NOT NULL UNIQUE,
			email CHAR(64) NOT NULL,
			passwordHash TEXT(256) NOT NULL,
			passwordSalt CHAR(64) NOT NULL
		);`

		await con.query(sql)
	}

	sanitize() {
		this.password = undefined
		this.passwordHash = undefined
		return this
	}

	update(from) {
		this.id = from.id || this.id
		this.email = from.id || this.id
		this.username = from.username || this.username
		this.password = from.password || this.password
		this.passwordHash = from.passwordHash || this.passwordHash
	}

	async fill() {
		// Check by ID first since that should be cheaper
		if (this.id && this.id > 0) {
			this.update(await UserAPI.getUserByID(this.id))
		}
		// Then check by username
		else if (this.username) {
			this.update(await UserAPI.getUserByName(this.username))
		}
		// Finally check by email
		else if (this.email) {
			this.update(await UserAPI.getUserByEmail(this.email))
		}
		// Otherwise, this user is COMPLETELY invalid lmao
		else {
			throw Error("Completely invalid user!")
		}
	}

	// Probably a bad idea to expose this to any frontend
	static async getAllUsers() {
		return await con.query(`SELECT * FROM ${USER_TABLE};`)
	}

	async exists() {
		let query = `SELECT * FROM ${USER_TABLE} WHERE username=? OR email=?`
		let result = await con.query(query, [this.email, this.username])
		// Is it a bit truthy?
		if (!!(result[0])) {

		}
		return !!(result[0])
	}

	static async getUserByName(uname) {
		let query = `SELECT * FROM ${USER_TABLE} WHERE username=?`
		let user = await con.query(query, [uname])
		console.log(user)
		if (user[0]) {
			return new UserAPI(user[0])
		}
		return null
	}

	static async getUserByEmail(email) {
		let query = `SELECT * FROM ${USER_TABLE} WHERE email=?`
		let user = await con.query(query, [email])
		if (user[0]) {
			return new UserAPI(user[0])
		}
		return null
	}

	static async getUserByID(id) {
		let query = `SELECT * FROM ${USER_TABLE} WHERE id=?`
		let user = await con.query(query, [id])[0]
		if (user[0]) {
			return new UserAPI(user[0])
		}
		return null
	}

	// Check if the current password and hash match
	async validate() {
		if (!this.password || !this.passwordHash) {
			throw Error("Failed to verify user!")
		}
		return await bcrypt.compare(this.password, this.passwordHash);
	}

	static async login(username, password) {
		const user = await UserAPI.getUserByName(username)
		if (!user) {
			throw Error("Invalid username or password!")
		}
		user.password = password
		if (!user || !(await user.validate())) {
			throw Error("Invalid username or password!")
		}
		return user
	}

	async register() {
		let hashed_pass = await bcrypt.hash(this.password, 2)

		let query = `
			INSERT INTO ${USER_TABLE}(username, email, passwordHash)
			VALUES(?, ?, ?)
		`

		await con.query(query, [this.username, this.email, hashed_pass])

		return await UserAPI.getUserByEmail(this.email)
	}

	async delete() {

	}
}

UserAPI.createTable()
