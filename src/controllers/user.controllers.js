import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { User } from '../models/users.model.js';
import { uploadOnCloudinary } from '../utils/cloudinary.js'
import { jwt } from 'jsonwebtoken';
import mongoose from "mongoose"

const userId = new mongoose.Types.ObjectId(req.user?._id)

//just a method:(usefull)
const generateAcccessAndRefreshTokens = async(userId) => {
  try {
   const user = await User.findById(userId)
   const accessToken =  user.generateAccessToken()
   const refreshToken  = user.generateRefreshToken()

   user.refreshToken = refreshToken
   await user.save({validateBeforeSave: false}) // kuch validate na kro mere is field ko bas save kr do isse baki fields affect ni hongi

   return {accessToken, refreshToken};
    
  } catch (error) {
    throw new ApiError(500,"something went wrong")
  }
}


const register = asyncHandler(async(req, res) => {
    const{fullname, username, email, password, bio} = req.body
    //validate:-
   if(
    [fullname, email, username, password].some((field) => !field?.trim() === "")
       ){
        throw new ApiError(400,"All fields are required")
       }

       //checks if user already exist with this credential or not:

    const existedUser = await User.findOne({
        $or: [
            {username:username.toLowerCase()},
             {email: email.toLowerCase()}
            ]
    })

    if(existedUser){
        throw new ApiError(400,"user already exist with this name or email")
    }

    //Handling files:
    const avatarLocalPath = req.files?.avatar?.[0]?.path
    if(!avatarLocalPath){
        throw new ApiError(400,"please upload avatar")
    }
   
    //upload on cloudinary:
    const avatar = await uploadOnCloudinary(avatarLocalPath) //timetaking
    if(!avatar?.url){
        throw new ApiError(400,"Upload failed on cloudinary")
    }

    //create a User object:
      const user = await User.create({
             fullname,
             email: email.toLowerCase(),
             bio,
             avatar: avatar.url,
             password,
             username: username.toLowerCase()
    })

    //take created user:
     const createdUser = await User.findById(user._id).select(
      "-password -refreshToken"
    ) 

    if(!createdUser){
        throw new ApiError(500,"something went wrong registering the user")
    }

    return res
    .status(201)
    .json(new ApiResponse(201,createdUser,"Registered Successfully!"))

})
  
const login = asyncHandler(async(req,res)=>{
       //take out details:
       const { username, email, password } = req.body
       //do validation of username and email
       if(
             [ email, username, password].some((field) => !field?.trim() === "")
       ){
        throw new ApiError(400,"All fields are required")
       }
       //check if user exist or not
       const user = User.findOne(
        {
            $or:[
                   {username: username.trim()},
                   {email: email.trim()},

                ]
      })
      if(!user){
        throw new ApiError(400,"email or username not found")
      }
       //check his password:
        const isPasswordValid = await user.isPasswordCorrect(password)
        if(!isPasswordValid){
            throw new ApiError(400,"Wrong password")
        }
        //generate tokens:
        const {accessToken, refreshToken} = await generateAcccessAndRefreshTokens(user._id)

        //get loggedIn user:
        const loggedInUser = await User.findById(user._id).
         select("-password -refreshToken")

        //Send cokkies to the loggedInUser:
         const options = {
           httpOnly: true, 
           secure: true
        //if both the fields are true then it is modified at the server level not on frontend
      }

       return res
       .status(200)
       .cookie("accessToken",accessToken, options)
       .cookie("refreshToken",refreshToken, options)
       .json(
         new ApiResponse(
              200,
    {
      user: loggedInUser, accessToken, refreshToken
      //we have send this again in case user want to save this in his locale storage
    },
    "User Logged In Successfully"

  )
 )

})


//After loggedIn State;

const logout = asyncHandler(async(req,res) => {
    //bring the user & delete refreshToken:
      const user = await User.findByIdAndUpdate(
        req.user._id,{
          $unset:{
            refreshTokenL: 1
          }
        },{new:true}
      )

      //clearCookies:
        const options = {
        httpOnly: true, 
        secure: true
       }

  return res
  .status(200)
  .clearCookie("accessToken",options)
  .clearCookie("refreshToken",options)
  .json(new ApiResponse(200,{},"user logged out"))
    
})

const refreshAccessToken = asyncHandler(async(req,res)=> {
      //refreshToken le aayo from cookies:-
        const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken
        if(!incomingRefreshToken){
          throw new ApiError(401,"Unautorised request")
          }
      // then validate kara dunga refresh tokens ko and decode it 
      try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
  
        //user ko le aunaga
        const user = await User.findById(decodedToken?._id)
        if(!user){
          throw new ApiError(401,"invalid refresh token")
        }
        
        //if matches then i will generate new refresh and access token for the user
        if(incomingRefreshToken !== user?.refreshToken){
          throw new ApiError(401,"refresh token is expired or used")
        }
  
         const {accessToken, newrefreshToken} = await user.generateAcccessAndRefreshTokens(user._id)
  
        const options = {
           httpOnly: true, 
           secure: true
        }
        
        return res
        .status (200)
        .cookie("accessToken",accessToken)
        .cookie("refreshToken",newrefreshToken)
        .json(new ApiResponse(
           200,
           {accessToken, refreshToken: newrefreshToken},
           "Access token refreshed"
        ))
  
      } catch (error) {
        throw new ApiError(401,"invalid refresh token")
      }
})

const changePassword = asyncHandler(async(req,res) => {
     const {oldPassword, newPassword} = req.body
    

     const user =  await User.findById(req.user._id)
     const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

     if(!isPasswordCorrect){
      throw new ApiError(400,"invalid password")
     }

      //now i will update the old password with new one
      user.password = newPassword
      await user.save({validateBeforeSave: false})


      return res
      .status(200)
      .json(new ApiResponse(200,"password changed succesfully"))
     
})

const getCurrentUser = asyncHandler(async(req,res)=>{
  const user = await User.findById(req.user._id)

  return res
  .status(200)
  .json(new ApiResponse(200,user,"current user fetched successfuly"))
})

const updateAccountDetails = asyncHandler(async(req,res) => {
    const {username, email, fullname, bio} = req.body

    if(!(username || fullname || email || bio)){
      throw new ApiError(400,"all fileds are required")
    }

    const user = await useReducer.findByIdAndUpdate(
      req.user._id,{
        $set:{
          fullname,
          username,
          email,
          bio
        }
      },{new:true}
    ).select("-password -refreshToken")

    return res 
    .status(200)
    .json(new ApiResponse(200,user,"details updated successfully"))

})

//how to update files:
const updateUserAvatar = asyncHandler(async(req,res) => {
      const avatarLocalPath = req.files?.path
      if(!avatarLocalPath){
        throw new ApiError(400,"Avatar file is missing")
       }
       
       //upload on Cloudinary:-
       const avatar = await uploadOnCloudinary(avatarLocalPath)
       if(!avatar.url){
          throw new ApiError(400,"Error while uploading avatar on cloudinary")
       }

       //now update the avatar
       const user = await User.findByIdAndUpdate(
          req.user?._id,
          {
            $set:{
              avatar: avatar.url
            }
          },
          {new: true}
        ).select("-password - refreshToken")

                return res
               .status(200)
                .json(new ApiResponse(200,user,"Avatar changed successfully"))


})    

//very important:(aggregation pipelines are written)

const getUserProfile = asyncHandler(async(req,res) => {
       //any profile is generally accessed by url

       const {username} = req.params
       if(!username){
        throw new ApiError(400,"invalid User")
       }

       const userId = req.user?._id ? new mongoose.Types.ObjectId(req.user._id) : null;

       //pipeline:
       const getProfile = await User.aggregate([
          {
            $match:{
              username: username?.toLowerCase()
            }
          },
          //1st lookup:
          {
            $lookup:{
              from:"follows",//from follows
              localField:"_id",//current context
              foreignField:"following", //field of follow.model
              as:"followers" //people follows this profile
            }
          },
          {
             $lookup:{
              from:"follows",//from follows
              localField:"_id",//current context
              foreignField:"follower", //field of follow.model
              as:"following" //people i follow
            }
          },
         { 
          $addFields:{
               followersCount:{
                    $size:"$followers"
               },
               followingCount:{
                  $size:"$following"
               },
               isFollowed:{
                     $cond: {
                       if:{$in: [userId,"$followers.follower"]},
                        then: true,
                        else: false
              }
               }
          }
        },
           {
            $project:{
              fullname:1,
              username:1,
              followersCount:1,
              followingCount:1,
              isFollowed:1,
              avatar:1,
              bio:1

            }
           }
       ])

       if(!getProfile?.length){
        throw new ApiError(404,"User not found")
       }


       return res
       .status(200)
       .json(new ApiResponse(200, getProfile[0], "Profile fetched successfully"))


})



const getBookmark = asyncHandler(async(req,res) =>{
       const user = await User.aggregate([
           {
            $match:{
              _id: req.user._id
            }
           },
          {
            $lookup:{
              from:"posts",
              localField:"bookmark",
              foreignField: "_id",
              as: "bookmark",
              //nested $Lookup:
              pipeline:[
                {
                  $lookup:{
                    from:"users",
                    localField:"author",
                    foreignField:"_id",
                    as:"author",
                    pipeline:[
                      {
                        $project:{
                          fullname: 1,
                          username: 1,
                          avatar: 1
                        }
                      }
                    ]
                  }// gives an array
                },
                {
                  $addFields:{ // used to convert lookup array → single object
                    author:{
                      $first: "$author"
                    }
                  }
                }
              ] // this pipeline data is inside the author field
            }
          }
       ])


       return res
       .status(200)
       .json(new ApiResponse(200,user[0]?.bookmark || [],"bookmark fetched successfully"))
})




export {register,
         login,
         logout,
         refreshAccessToken,
         changePassword,
         updateAccountDetails,
         getCurrentUser,
         updateUserAvatar,
         getUserProfile,
         getBookmark
        
}