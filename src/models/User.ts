import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import { IUser } from "../types"; // <-- Importamos la interfaz desde types

const { ObjectId } = Schema.Types;

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: ObjectId,
      ref: "Role",
      required: true,
    },
    firstName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    governmentId: {
      type: {
        type: String,
        enum: ["cuil", "cuit", "dni", "lc", "le", "pas"],
      },
      number: {
        type: String,
        trim: true,
      },
    },
    bornDate: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index to ensure unique Gov ID if defined
userSchema.index(
  { "governmentId.type": 1, "governmentId.number": 1 },
  { unique: true, partialFilterExpression: { "governmentId.number": { $exists: true, $ne: null } } }
);

// Método para validar password
userSchema.methods.checkPassword = async function (
  potentialPassword: string
): Promise<{ isOk: boolean; isLocked: boolean }> {
  if (!potentialPassword) throw new Error("Password required");

  const match = await bcrypt.compare(potentialPassword, this.password);
  return {
    isOk: match,
    isLocked: !this.isActive,
  };
};

export const User = mongoose.model<IUser>("User", userSchema);
