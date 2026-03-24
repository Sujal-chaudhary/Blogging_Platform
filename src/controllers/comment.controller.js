//create comment (on post by any user)
//delete commnet (only by owner of the commnet)
//update comment
//get all comments on a post 

import { asyncHandler } from "../utils/asyncHandler";
import { Comment } from "../models/comment.model";


const createComment = asyncHandler(async(req,res) => {
      const { postId } = req.params
      if(!postId || !mongoose.Types.ObjectId.isValid(postId)){
                  return res.status(400).json({
                      success:false,
                      message:"Invalid postId"
                  })
              }
    const { content } = req.body
    if(!content || content.trim() === ""){
        return res.status(400)
        .json({
            message:"content missing"
        })
    }      

     const comment = await Comment.create({
        content: content.trim(),
        post:postId,
        owner:req.user._id
     })

     return res
     .status(201)
     .json({
        message:"comment added successfully",
        data:comment
     })
})

const deleteComment = asyncHandler(async(req,res) => {
    const { postId } = req.params
      if(!postId || !mongoose.Types.ObjectId.isValid(postId)){
                  return res.status(400).json({
                      success:false,
                      message:"Invalid postId"
                  })
              }

    const comment = await Comment.findOne({post:postId,owner:req.user._id})
    if(comment){
    await comment.deleteOne()

    return res.status(200)
    .json({
        message:"deleted Successfully!"
    })
}else{
   return res.status(404).json({
                      success:false,
                      message:"comment does not exist"
                  })
}


})

const updateComment = asyncHandler(async(req,res) => {
    const {commentId} = req.params
    if(!commentId || !mongoose.Types.ObjectId.isValid(commentId)){
                  return res.status(400).json({
                      success:false,
                      message:"Invalid commentId"
                  })
              }

    const { content } = req.body
    if(!content?.trim()){
        throw new ApiError(400,"invalid input")
    }

    const comment = await Comment.findById(commentId)
     if(!comment){
        throw new ApiError(404,"comment does not exist")
    }
    
    //owner check:
    if(comment.owner.equals(req.user._id)){
        comment.content = content.trim()
        await comment.save();

      return res
      .status(201)
      .json({
        message:"comment updated successfully",
        data:comment
     })

    }else{
        return res.status(403).json({
            message:"Unauthorised user!"
        })
    }


})

const getpostComments = asyncHandler(async (req, res) => {
    const {postId} = req.params
    const {page = 1, limit = 10} = req.query
    // validation
    if(!postId|| !mongoose.Types.ObjectId.isValid(postId)){
        throw new ApiError(400,"invalid ID")
    }
    //sanitize input
    let pageNumber = Number(page)
      if(Number.isNaN(pageNumber) || pageNumber<=0)
       {   pageNumber = 1} // assigned default values

    let limitNumber = Number(limit)
      if(Number.isNaN(limitNumber) || limitNumber<=0)
       {   limitNumber = 10} // assigned default values

      const skip =  (pageNumber - 1)* limitNumber

      //get the comments:
      const postComments = await Comment.aggregate([
             {
                $match:{
                    post:new mongoose.Types.ObjectId(postId)
                }
             },
              {
                 $skip:skip
               },
  
             {
                $limit:limitNumber
             }
      ])

      return res
      .status(200)
      .json(new ApiResponse(200,postComments,"comments fetched successfully"))

})




export {
    createComment
    ,deleteComment
    ,updateComment
    ,getpostComments
}


