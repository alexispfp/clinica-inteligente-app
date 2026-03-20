import mongoose from "mongoose";

// Schema de usuarios com perfis e dados basicos.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["patient", "secretary", "doctor"],
      default: "patient"
    },
    phone: {
      type: String,
      default: ""
    },
    specialty: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

export const User = mongoose.model("User", userSchema);
