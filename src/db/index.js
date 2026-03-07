import mongoose from "mongoose";
import {DB_NAME} from '../constant.js'

const connectDB = async()=>{
    try {
         const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
        console.log(`\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`)
    //  console.log(connectionInstance);
        
    } catch (error) {
        console.log("MongoDB connection error", error);
        throw error;
    }
}

export default connectDB