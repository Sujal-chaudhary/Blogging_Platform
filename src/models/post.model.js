import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import { User } from "./users.model.js"

const postSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    coverImage: {
      type: String, // cloudinary Url
      public_id:String,
    },
    views: {
      type: Number,
      required: true,
    },
    viewedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
        ],
    likesCount: {
      type: Schema.Types.ObjectId,
      ref: "Like",
    },
    commentCount: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    readTime: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

postSchema.plugin(mongooseAggregatePaginate); // write before model creation

export const Post = mongoose.model("Post", postSchema);
