import express from 'express'
import path from 'path'

const app = express()
app.use(express.json())

// Set CORS stuff I guess
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");  
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");  
  next();
});

// https://www.geeksforgeeks.org/node-js/how-to-serve-static-files-in-express-js/
// Serve our static files as their own path
app.use(express.static(path.join(process.cwd(), 'public')))

// API paths
import user_api from './server/routes/api/user.js'
app.use("/api/users", user_api)
import pet_api from './server/routes/api/pet.js'
app.use("/api/pets", pet_api)

import pet_routes from './server/routes/pet.js'
app.use("/pets", pet_routes)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server started on port ${PORT}!!`))


