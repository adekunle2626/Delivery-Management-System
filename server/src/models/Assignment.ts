import { model, Schema, Types } from "mongoose";

type AssignmentStatus =
  | "awaiting_response"
  | "accepted"
  | "rejected"
  | "expired";

interface IAssignment {
  delivery: Types.ObjectId;
  driver: Types.ObjectId;
  status: AssignmentStatus;
  expiresAt: Date;
  respondedAt?: Date;
}

const assignmentSchema = new Schema<IAssignment>(
  {
    delivery: { type: Schema.Types.ObjectId, ref: "Delivery", required: true },
    driver: {
      type: Schema.Types.ObjectId,
      ref: "DriverProfile",
      required: true,
    },
    status: {
      type: String,
      enum: ["awaiting_response", "accepted", "rejected", "expired"],
      default: "awaiting_response",
    },
    expiresAt: { type: Date, required: true },
    respondedAt: { type: Date },
  },
  { timestamps: true },
);

export const Assignment = model<IAssignment>("Assignment", assignmentSchema);
