import mongoose, {Schema} from 'mongoose'
import mongooseAggregatePaginate from mongoose
import {User} from './users.model.js'
import {Post} from './post.model.js'

const commentSchema = new Schema ({
     content:{
        type: String,
        required: true
      },
      post:{
        type:Schema.Types.ObjectId,
        ref:"Post"
      },
      owner:{
        type:Schema.Types.ObjectId,
        ref: "User"
      }

},{timestamps:true})

commentSchema.plugin(mongooseAggregatePaginate)


export const Comment =  mongoose.model("Comment",commentSchema)