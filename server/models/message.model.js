import mongoose from "mongoose";
import { User } from "./user.model.js";

const msgSchema = new mongoose.Schema(
  {
    senderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    recieverId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    text:String,
    image:String,
    seen:{
        type:Boolean,
        default:false
    }
  },
  {
    timestamps: true,
  }
);

export const Message = mongoose.model("Message", msgSchema);
