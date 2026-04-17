import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },
    password: {
      type: String,
      required: true
    },

    assistantName: {
      type: String   // ❌ no default
    },
    assistantImage: {
      type: String   // ❌ no default
    },

    history: [{ type: String }]
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;