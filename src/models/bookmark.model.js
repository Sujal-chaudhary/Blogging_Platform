import mongoose, {Schema} from 'mongoose'
import mongooseAggregatePaginate from mongoose;
import {User} from './users.model.js'
import {Post} from './post.model.js'

const bookmarkSchema = new Schema({
    owner:{
        type:Schema.Types.ObjectId,
        ref: "User"
      },
      post:[
        {
            type:Schema.Types.ObjectId,
            ref:"Post"
        }
      ]
},{timestamps:true})

bookmarkSchema.plugin(mongooseAggregatePaginate)

export const Bookmark = mongoose.model("Bookmark",bookmarkSchema);