import mongoose, { Schema } from "mongoose";
import {Post} from './post.model.js'
import { Follow } from "./follow.model.js";

const userSchema = new Schema(
    {
         username:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim: true,
            index: true
         },
         email: {
          type: String,
        required: true,
         unique: true,
           lowercase:true,
         trim: true,
    },
       fullname: {
         type: String,
         required: true,
         lowercase:true,
         trim: true,
         index: true
    },
    bio:{
        type:String
    },
    avatar: {
        type: String, // cloudinary url
        required: true,
    },
    password:{
        type: String,
        required: [true, 'Password is required'],// you can add msg with true fields.
     },
     refreshToken:{
        type: String
     },
     postCount:{
        type:Schema.Types.ObjectId,
        ref:"post"//blogs
     },
     followersCount:{
      type: Schema.Types.ObjectId,
      ref:"follow"
     },
     
     followingCount:{
      type: Schema.Types.ObjectId,
      ref:"follow"
     }
     
    // add followers,following later on.
    },{timestamps: true})

    export const User = mongoose.model("User", userSchema)

    //Password Hashing:-
    
    userSchema.pre("save", async function (next) {
     if(!this.isModified("password")) return next();

     this.password = await bcrypt.hash(this.password, 10);
     next();
     
})

// isPasswordCorrect method:-

   userSchema.methods.isPasswordCorrect = async function (password) {
      return await bcrypt.compare(password, this.password)
   } 

   //JWT:- for  API authentication, Protected routes

   userSchema.methods.generateAccessToken = function(){
      return jwt.sign(
         {
            _id: this._id, // left is payload name and right is coming form our DB
            email: this.email,
            username: this.username,
            fullname: this.fullname
         },
         process.env.ACCESS_TOKEN_SECRET,
         {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
         }
   )
   }

   /* Refresh token:
       Lives longer, Used to generate new access tokens, Contains minimal data */
   userSchema.methods.generateRefreshToken = function(){
       return jwt.sign(
         {
            _id: this._id, // left is payload name and right is coming form our DB
         },
         process.env.REFRESH_TOKEN_SECRET,
         {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
         }
   )
   }







