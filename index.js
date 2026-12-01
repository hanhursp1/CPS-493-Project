const express = require('express')

const app = express()
app.use(express.json())

const user_routes = require('./server/routes/user')
app.use("/users", user_routes)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server started on port ${PORT}!!`))


