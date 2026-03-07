import dotenv from 'dotenv'
import connectDB from './db/index.js'
import { app } from './server.js'

dotenv.config({path: "./.env"})

connectDB() // every async process after completion return a promise

.then(() => {
  app.listen(process.env.PORT || 8000,() => {
    console.log(`server is running at ${process.env.PORT}`);
  }) // now our server will with start listening.
})
.catch((error) => {
  console.log("Server error",error);
  
});




