import mongoose, {Schema} from 'mongoose';
import {User} from './users.model.js'
import {Post} from './post.model.js'
import { Comment } from './comment.model';

const likeSchema = new Schema({
    post:{
         type:Schema.Types.ObjectId,
         ref: "Post"
    },
    comment:{
         type:Schema.Types.ObjectId,
         ref: "Comment"
    },
    likedBy:{
        type:Schema.Types.ObjectId,
        ref: "User",
        required:true
      }

},{timestamps:true})

export const Like = mongoose.model("Like",likeSchema)