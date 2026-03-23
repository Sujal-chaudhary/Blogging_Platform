/*
toggleBookmark
*/

import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { Bookmark } from "../models/bookmark.model";
import { User } from "../models/users.model";

const toggleBookmark = asyncHandler(async(req,res) => {
       const { postId } = req.params
       if(!postId || mongoose.Types.ObjectId.isValid(postId)){
        throw new ApiError(400,"postID inavlid")
       }
     const user = await User.findById(req.user._id)

     const isBookmarked = user.bookmark.includes(postId)
     if(isBookmarked){
        user.bookmark.pull(postId)
     }
     else{
        user.bookmark.push(postId)
     }

     await user.save()
})

export{
    toggleBookmark
}


