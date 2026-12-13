import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique:true,
      lowercase: true,
    },
    name:{
        type:String
    }
  },
  { timestamps: true }
);

export const userModel =  mongoose.model("User", userSchema);