/*1. getFollowers(userId)   → list of people who follow a user
2. getFollowing(userId)   → list of people a user follows
3. getFollowCounts(userId) → followers count & following count 
4.toggleFollow
*/

import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler"
import { User } from "../models/users.model"
import { Follow } from "../models/follow.model"

const toggleFollow = asyncHandler(async(req,res) => {
      //bring the target user (who to folow)
      const { userId } = req.params
      if(!userId || !mongoose.Types.ObjectId.isValid(userId)){
        return res.status(400).json({
            message: "invalid userID"
        })
      };

       //bring current user:
        const currentUserId = req.user._id;

    // Self-follow guard(remember)
  if (userId.toString() === currentUserId.toString()) {
    return res.status(400).json({ message: "You cannot follow yourself" })
  };

  // Next step: check Follow model for existing relationship...
  const follow = await Follow.findOne({follower:currentUserId, following:userId})
  
  if (follow) {
    // Already following → unfollow
    await Follow.findByIdAndDelete(follow._id)
    return res.status(200).json({ message: "Unfollowed successfully", following: false })
  } else {
    // Not following → follow
    await Follow.create({ follower: currentUserId, following: userId })
    return res.status(200).json({ message: "Followed successfully", following: true })
  }

})


const getFollowers = asyncHandler(async(req,res) => {
    //req.query to form the list:-
    const { page = 1, limit = 10} = req.query
    //sanitize the input:
    let pageNumber = Number(page)
    if(Number.isNaN(pageNumber) || pageNumber<=0){
        pageNumber = 1
    };
    let limitNumber = Number(limit)
    if(Number.isNaN(limitNumber) || limitNumber<=0){
        limitNumber = 10
    };

    const skip = (pageNumber - 1) * limitNumber;


    //aggregate on the follow model and filter on basis of following(re.user_id)

    const followers = await Follow.aggregate([
         // Step 1: filter documents where following === current user
        {
          $match:{following: new mongoose.Types.ObjectId(req.user._id)}  
        },
        {
            $lookup:{
                from:"users",
                localField:"follower",//person who follows me mujhe unki details chaiye
                foreignField:"_id",
                as:"followersDetails"
            }
        },
         { $unwind: "$followersDetails" }, // flatten the array

          {
             $project: {
              _id: 0,
            username: "$followersDetails.username",  
            fullname: "$followersDetails.fullname",
            avatar: "$followersDetails.avatar"
          }
       },
       {
         $skip:skip
       },
       {
           $limit:limitNumber
       }
])

// Query 2 - get count separately
  const totalFollowers = await Follow.countDocuments({ 
    following: req.user._id 
  })

return res.status(200).json({
    data:followers,
    totalFollowers,
    message:"deatils fetched successfully"
})


  
    
})


const getFollowing = asyncHandler(async(req,res) => {
    //req.query to form the list:-
    const { page = 1, limit = 10} = req.query
    //sanitize the input:
    let pageNumber = Number(page)
    if(Number.isNaN(pageNumber) || pageNumber<=0){
        pageNumber = 1
    };
    let limitNumber = Number(limit)
    if(Number.isNaN(limitNumber) || limitNumber<=0){
        limitNumber = 10
    };

    const skip = (pageNumber - 1) * limitNumber;


    //aggregate on the follow model and filter on basis of following(re.user_id)

    const following = await Follow.aggregate([
         // Step 1: filter documents where following === current user
        {
          $match:{follower: new mongoose.Types.ObjectId(req.user._id)}  
        },
        
        {
            $lookup:{
                from:"users",
                localField:"following",//person whom i followed me mujhe unki details chaiye
                foreignField:"_id",
                as:"followingDetails"
            }
        },
         { $unwind: "$followingDetails" }, // flatten the array

          {
             $project: {
              _id: 0,
            username: "$followingDetails.username",  
            fullname: "$followingDetails.fullname",
            avatar: "$followingDetails.avatar"
          }
       },
       {
         $skip:skip
       },
       {
           $limit:limitNumber
       }
])

// Query 2 - get count separately
  const totalFollowing= await Follow.countDocuments({ 
    follower: req.user._id 
  });

return res.status(200).json({
    data:following,
    totalFollowing,
    message:"deatils fetched successfully"
})

})





export {
    toggleFollow,
    getFollowers,
    getFollowing
}





