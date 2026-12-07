import { model, Schema, Types } from "mongoose";

export interface IDriverProfile {
  user: Types.ObjectId;
  isOnline: boolean;
  isAvailable: boolean;
  vehicle: string;
  plateNumber: string;
  verificationStatus: "pending" | "approved" | "rejected";
  totalDeliveries: number;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

const driverProfileSchema = new Schema<IDriverProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    isOnline: { type: Boolean, required: true, default: false },
    isAvailable: { type: Boolean, required: true, default: false },
    vehicle: { type: String, required: true },
    plateNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    totalDeliveries: {
      type: Number,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      required: true,
    },
  },
  { timestamps: true },
);

export const DriverProfile = model<IDriverProfile>(
  "DriverProfile",
  driverProfileSchema,
);
export default DriverProfile;
