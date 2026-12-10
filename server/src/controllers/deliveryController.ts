import { Request, Response } from "express";
import { User } from "../models/User";
import { Delivery } from "../models/Delivery";
import { geocodeAddress } from "../services/geocodingService";
import { getRouteDistance } from "../services/distanceService";
import { calculateDeliveryFee } from "../services/pricingService";
import { assignDriver } from "../services/assignDriver";

export const createDelivery = async (req: Request, res: Response) => {
  const {
    item,
    description,
    specialInstructions,
    senderPhone,
    recipientPhone,
    recipientName,
    pickupAddress,
    deliveryAddress,
  } = req.body ?? {};

  const user = req.user!;
  const existingUser = await User.findById(user.id);

  if (!existingUser) {
    return res.status(404).json({ message: "User not found" });
  }

  if (!existingUser.isActive) {
    return res.status(403).json({ message: "Forbidden" });
  }

  if (!existingUser.isOnline) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // convert the addresses to coordinates concurrently
  const [pickupCoordinates, deliveryCoordinates] = await Promise.all([
    geocodeAddress(pickupAddress),
    geocodeAddress(deliveryAddress),
  ]);

  // convert the coordinates to distance
  const distance = await getRouteDistance(
    pickupCoordinates,
    deliveryCoordinates,
  );

  // caluclating the delivery fee
  const deliveryFee = calculateDeliveryFee(distance);

  const delivery = await Delivery.create({
    customer: user._id,
    item,
    description,
    specialInstructions,
    senderName: `${user.firstName} ${user.lastName}`,
    senderPhone,
    recipientPhone,
    recipientName,
    pickupAddress: {
      address: pickupAddress,
      coordinates: pickupCoordinates,
    },
    deliveryAddress: {
      address: deliveryAddress,
      coordinates: deliveryCoordinates,
    },
    distance: distance,
    deliveryFee: deliveryFee,
  });

  await assignDriver(String(delivery._id));

  return res.status(201).json({
    delivery,
    user: {
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
    },
  });
};

export const getDeliveries = async (req: Request, res: Response) => {
  const user = req.user!;

  const filter: any = user.role === "admin" ? {} : { customer: user._id };

  // filter by delivery status
  const allowedStatuses = [
    "pending",
    "assigned",
    "picked_up",
    "in_transit",
    "delivered",
    "cancelled",
    "failed",
  ];
  const filterStatus = req.query.status;

  if (filterStatus && !allowedStatuses.includes(filterStatus.toString())) {
    return res.status(400).json({ message: "Invalid delivery status" });
  }

  if (filterStatus) {
    filter.status = filterStatus;
  }

  const deliveries = await Delivery.find(filter)
    .sort({ createdAt: -1 })
    .populate("customer", "firstName lastName");

  return res.status(200).json({ deliveries, count: deliveries.length });
};

export const getDelivery = async (req: Request, res: Response) => {
  const user = req.user!;
  const deliverId = req.params.id;

  const filter =
    user.role === "admin"
      ? { _id: deliverId }
      : { _id: deliverId, customer: user._id };

  const delivery = await Delivery.findOne(filter).populate(
    "customer",
    "firstName lastName",
  );

  if (!delivery) {
    return res.status(404).json({ message: "Application not found" });
  }

  return res.status(200).json(delivery);
};
