import mongoose, {Schema} from 'mongoose'

const followSchema = new Schema({
    follower:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
    following:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }
},{timestamps:true})

export const Follow = mongoose.model("Follow",followSchema);

/*
foreignField: "following" => followers of this profile
foreignField: "follower" => accounts this profile is following
 */
