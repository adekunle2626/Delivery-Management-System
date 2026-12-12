import { model, Schema, Types } from "mongoose";

type AssignmentStatus =
  | "awaiting_response"
  | "accepted"
  | "rejected"
  | "expired"
  | "completed"
  | "issue_reported"
  | "cancelled";

type DeliveryIssue =
  | "vehicle_breakdown"
  | "accident"
  | "medical_emergency"
  | "package_damaged"
  | "other";

interface IAssignment {
  delivery: Types.ObjectId;
  driver: Types.ObjectId;
  status: AssignmentStatus;
  expiresAt: Date;
  respondedAt?: Date;
  issue?: DeliveryIssue;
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
      enum: [
        "awaiting_response",
        "accepted",
        "rejected",
        "expired",
        "issue_reported",
        "completed",
        "cancelled",
      ],
      default: "awaiting_response",
    },
    expiresAt: { type: Date, required: true },
    respondedAt: { type: Date },
    issue: {
      type: String,
      enum: [
        "vehicle_breakdown",
        "accident",
        "medical_emergency",
        "package_damaged",
        "other",
      ],
    },
  },
  { timestamps: true },
);

export const Assignment = model<IAssignment>("Assignment", assignmentSchema);
