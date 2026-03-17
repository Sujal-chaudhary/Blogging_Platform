import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import mongoose from "mongoose";
import { Post } from "../models/post.model.js";
import { v2 as cloudinary } from 'cloudinary';


// helper function to store read time:-
function calculateReadTime(content) {
  const wordsPerMinute = 200;
  const wordCount = content.trim().split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
} //Calculate at creation (and update)


const createPost = asyncHandler(async(req,res) => {
       const{title, content, author} = req.body
       if(!(title?.trim() && content?.trim() && author?.trim())){
         throw new ApiError(400,"please fill the required columns")

         //now multer MW has started acting:
         const coverImageLocalPath = req.files?.coverImage[0]?.path
       }

       if(!coverImageLocalPath){
        throw new ApiError(400,"coverImage failed to upload!")
       }

       //Upload files on cloudinary:

     const coverImage = await uploadOnCloudinary(coverImageLocalPath) //timetaking
      
      if(!coverImage){
                 throw new ApiError(400,"please upload an videoFile ")
             }

             const readTime = calculateReadTime(content)

             // making a post object and make entry:-

             const post = await Post.create({
                title,
                content,
                coverImage:{
                  url:coverImage.url,
                  public_id:coverImage.public_id
                },
                readTime,
                author: req.user._id
             })

              if(!post){
                throw new ApiError(500,"something went wrong while posting")
              }

              return res
              .status(201)
              .json(new ApiResponse(201,post,"posted successfully"))

})

const readPostById = asyncHandler(async(req,res) => {
      const { postId } = req.params
      if(!(postId?.trim() || mongoose.Types.ObjectId.isValid(postId))){
        throw new ApiError(404,"Bad request")
      }

      //Remember very important:-(not scalable in production we need use of Cache)
      const post = await Post.findById(postId)
      //for views:
      if(!post.viewedBy.some(id => id.equals(req.user._id))){
        post.views += 1
        post.viewedBy.push(req.user._id)
        await post.save();
      }
      if(!post){
        throw new ApiError(404,"post does not found!")
      }

      return res
      .status(200)
      .json(new ApiResponse(200,post,"post fetched successfully"))
})

const updatePost = asyncHandler(async(req,res) => {
   const { postId } = req.params
    const {title,content,author} = req.body
    //validate
    if(!postId || !mongoose.Types.ObjectId.isValid(postId)){
        throw new ApiError(400,"video not found")
    }

    let updateFields = {} // made optional fields update

    if(title){
      updateFields.title = title
    }
    if(content){
      updateFields.content = content
      updateFields.readTime = calculateReadTime(content); //updated my readTime bcz i have updated content
    }
    if(author){
      updateFields.author = author
    }

    if(req.files?.coverImage?.length){
      const coverImage = await uploadOnCloudinary(req.files.coverImage[0].path)
    

       if(!coverImage){
            throw new ApiError(400,"image upload failed")
        }

        updateFields.coverImage= coverImage.url
    }
  
    //upadte in DB:

    const post = await Post.findByIdAndUpdate(
      postId,
      {
        $set:updateFields
      },{new:true}
    )

    if(!post){
      throw new ApiError(400, "post not found")
    }

      return res
    .status(200)
    .json(new ApiResponse(200,post,"details got updated successfully"))
})

const deletePost = asyncHandler(async(req,res) => {
        const { postId } = req.params
    if(!postId|| !mongoose.Types.ObjectId.isValid(postId)){
        throw new ApiError(400,"post not found")
    }

    //get that video:-
    const post = await Post.findById(postId)
    if(!post){
        throw new ApiError(404,"post not fetched")
    }

    //remove external resources:(form cloudinary)
    if(post.author.equals(req.user._id)){
      await cloudinary.uploader.destroy(post.coverImage.public_id)
    }else{
      throw new ApiError(403,"not authorised!")
    }
    
    //remove documetn from mongoDb
    
    if(post.author.equals(req.user._id)){
    await post.deleteOne()}

    return res
    .status(200)
    .json(new ApiResponse(200,"deleted successfully!"))
})

const getAllPost = asyncHandler(async(req,res) => {
    const{page=1, limit=10, sortBy, sortType, author} = req.query

    let pageNumber = Number(page)
    if(Number.isNaN(pageNumber) || pageNumber<=0 ){
      pageNumber = 1;
    }
    let limitNumber = Number(limit)
    if(Number.isNaN(limitNumber) || limitNumber<=0 ){
      limitNumber = 10;
    }
    limitNumber = Math.min(limitNumber, 50);

    const skip = (pageNumber -1)* limitNumber
    

    //build optional filters:
        let filter = {};

        if(author){
        filter.author = new mongoose.Types.ObjectId(author)
      }
        

        // dynamic sort:(Production-safe)
       const allowedSortFields = ["createdAt", "title"]

           if(sortBy && allowedSortFields.includes(sortBy)){
           const order = sortType === "asc" ? 1 : -1
            sort = { [sortBy]: order }
           }  


       /*PAGINATION*/
       const posts = await Post.aggregate([
    { //Stage 1 — Match (filtering)
        $match:filter // see rather than writing filter manually i have directly us filter and sort here
    },
    { //Stage 2 — Sorting
        $sort:sort
    },
    {// Stage3 — manual pagination*(we can also use plugins)
       
        $skip:skip

    },
    {
        $limit:limitNumber
    }

])

const total = await Post.countDocuments(filter)
const totalPages = Math.ceil(total / limitNumber)


return res
.status(200)
.json(new ApiResponse(200,
  posts, // current page that user asked for in query string
  pageNumber,
  limitNumber,
  total,
  totalPages,
  "posts fetched successfully"))

})

const togglePublishStatus = asyncHandler(async(req,res) => {
   const { postId } = req.params
   if(!postId || !mongoose.Types.ObjectId.isValid(postId)){
    throw new ApiError(400,"post not found")
   }
   const post = await Post.findById(postId)
   
   //authorisation check:
   if(post.author.equals(req.user._id)){
     post.isPublished = !post.isPublished
     await post.save()
   }else{
    throw new ApiError(403,"only user can change this field")
   }

   return res
   .status(200)
   .json(new ApiResponse(200))
})



export {
    createPost,
    readPostById,
    updatePost,
    deletePost,
    togglePublishStatus,
    getAllPost
}


/*
Your API should now mentally look like:

1. Extract query
2. Validate page & limit
3. Cap limit
4. Build filter safely
5. Build sort safely
6. Calculate skip
7. Get total count
8. Fetch paginated data
9. Return structured response

*/












