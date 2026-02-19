import mongoose from "mongoose";

const UserSchema =
  mongoose.models.User?.schema ||
  new mongoose.Schema(
    {
      email: { type: String, required: true, unique: true, index: true },
      passwordHash: { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
    },
    {
      collection: "users",
    }
  );

export const User = mongoose.models.User || mongoose.model("User", UserSchema);

