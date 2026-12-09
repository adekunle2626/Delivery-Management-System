import { Schema, Types, model } from "mongoose";

export type DeliveryStatus =
  | "pending"
  | "assigned"
  | "in_transit"
  | "delivered"
  | "cancelled"
  | "failed";

export interface ILocation {
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface IDelivery {
  customer: Types.ObjectId;

  // Package details
  item: string;
  description?: string;
  specialInstructions?: string;

  // Sender details
  senderName: string;
  senderPhone: string;

  // Recipient details
  recipientName: string;
  recipientPhone: string;

  // Location details
  pickupAddress: ILocation;
  deliveryAddress: ILocation;

  // Pricing
  distance: number;
  deliveryFee: number;

  // Tracking
  status: DeliveryStatus;
  completedAt?: Date;
  proofOfDelivery?: {
    url?: string;
    publicId?: string;
  };

  createdAt: Date;
  updatedAt: Date;
}

const locationSchema = new Schema(
  {
    address: {
      type: String,
      required: true,
      trim: true,
    },
    coordinates: {
      lat: {
        type: Number,
        required: true,
      },
      lng: {
        type: Number,
        required: true,
      },
    },
  },
  { _id: false },
);

const deliverySchema = new Schema<IDelivery>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Package details
    item: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    specialInstructions: {
      type: String,
      trim: true,
    },

    // Sender details
    senderName: {
      type: String,
      required: true,
      trim: true,
    },
    senderPhone: {
      type: String,
      required: true,
      trim: true,
    },

    // Recipient details
    recipientName: {
      type: String,
      required: true,
      trim: true,
    },
    recipientPhone: {
      type: String,
      required: true,
      trim: true,
    },

    // Location details
    pickupAddress: {
      type: locationSchema,
      required: true,
    },
    deliveryAddress: {
      type: locationSchema,
      required: true,
    },

    // Pricing
    distance: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
    },

    // Tracking
    status: {
      type: String,
      enum: [
        "pending",
        "assigned",
        "picked_up",
        "in_transit",
        "delivered",
        "cancelled",
        "failed",
      ],
      default: "pending",
    },
    proofOfDelivery: {
      url: { type: String },
      publicId: { type: String },
    },
    completedAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

export const Delivery = model<IDelivery>("Delivery", deliverySchema);
