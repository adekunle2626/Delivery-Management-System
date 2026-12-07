import bcrypt from "bcryptjs";
import { Model, model, Schema } from "mongoose";

export interface IUser {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: "customer" | "driver" | "admin";
  isOnline: boolean;
  isActive: boolean;
  isEmailVerified: boolean;
  refreshToken?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface IUserMethods {
  comparePassword(candidate: string): Promise<boolean>;
}

// this describes(tells typescript) the user model and its methods
type UserModel = Model<IUser, {}, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },

    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [1, "Password must be at least 8 characters"],
      select: false,
    },

    role: {
      type: String,
      enum: ["customer", "driver", "admin"],
      default: "customer",
    },

    isOnline: { type: Boolean, required: true, default: false },

    isActive: {
      type: Boolean,
      default: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    refreshToken: {
      type: String,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,

    //to customize what gets returned. removes the password and __v fields when a user document is converted into JSON, typically before sending as an api response
    toJSON: {
      transform: (_doc, ret) => {
        delete (ret as Partial<IUser>).password;
        delete (ret as { __v?: unknown }).__v;
        return ret;
      },
    },
  },
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Compare entered password with stored hash
userSchema.method(
  "comparePassword",
  async function (candidate: string): Promise<boolean> {
    return bcrypt.compare(candidate, this.password);
  },
);

export const User = model<IUser, UserModel>("User", userSchema);
