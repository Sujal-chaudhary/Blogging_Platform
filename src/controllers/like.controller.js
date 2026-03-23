/*
toggle post like
toggel commnet like
 */

import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { User } from "../models/users.model";
import { Like } from "../models/like.model";

const togglePostLike = asyncHandler(async(req,res) => {
        const { postId } = req.params
        if(!postId || !mongoose.Types.ObjectId.isValid(postId)){
            return res.status(400).json({
                success:false,
                message:"Invalid postId"
            })
        }

       const like = await Like.findOne({post:postId,likedBy:req.user._id})//got a like doc

       if(like){
        await like.deleteOne()
        return res.status(200)
       .json({
         message:"Unliked"
       })
       }
       else{
        await Like.create({post:postId,likedBy:req.user._id})
        return res
       .status(200)
       .json({
         message:"liked"
       })
       }

       

})

const toggleCommentLike = asyncHandler(async(req,res) => {
    const { commentId } = req.params
     if(!commentId || !mongoose.Types.ObjectId.isValid(commentId)){
            return res.status(400).json({
                success:false,
                message:"Invalid commentId"
            })
        }
     
        const like = await Like.findOne({comment:commentId, likedBy:req.user._id})
          if(like){
        await like.deleteOne()
        return res.status(200)
       .json({
         message:"Unliked"
       })
       }
       else{
        await Like.create({comment:commentId,likedBy:req.user._id})
        return res
       .status(200)
       .json({
         message:"liked"
       })
       }


        
})





export{
    togglePostLike,
    toggleCommentLike
}

