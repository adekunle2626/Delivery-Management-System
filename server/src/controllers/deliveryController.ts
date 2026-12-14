import { Request, Response } from "express";
import { User } from "../models/User";
import { Delivery } from "../models/Delivery";
import { geocodeAddress } from "../services/geocodingService";
import { getRouteDistance } from "../services/distanceService";
import { calculateDeliveryFee } from "../services/pricingService";
import { assignDriver } from "../services/assignDriver";
import { Assignment } from "../models/Assignment";
import DriverProfile from "../models/Driver";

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
    return res.status(401).json({ message: "Unauthorized" });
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

  // if user is a driver return all deliveries associated w them
  if (user.role === "driver") {
    const driver = await DriverProfile.findOne({ user: user._id });
    const assignments = await Assignment.find({ driver: driver?._id });

    const deliveriesIds = assignments.map((assignment) => {
      return assignment.delivery.id;
    });

    const deliveries = await Delivery.find({ _id: { $in: deliveriesIds } });

    return res.status(200).json({ deliveries });
  }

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

export const cancelDelivery = async (req: Request, res: Response) => {
  const user = req.user!;
  const deliveryId = req.params.id;

  if (user.role !== "customer") {
    return res.status(403).json({
      message: "Only customers can cancel deliveries",
    });
  }

  const delivery = await Delivery.findOne({
    _id: deliveryId,
    customer: user._id,
  });

  if (!delivery) {
    return res.status(404).json({ message: "Delivery not found" });
  }

  if (delivery.status === "pending") {
    delivery.status = "cancelled";
    await delivery.save();

    return res.status(200).json({
      message: "Delivery cancelled successfully",
      delivery,
    });
  }

  if (delivery.status === "assigned") {
    const assignment = await Assignment.findOne({
      delivery: delivery._id,
      status: "awaiting_response",
    });

    if (!assignment) {
      return res.status(400).json({
        message: "Delivery can no longer be cancelled",
      });
    }

    assignment.status = "cancelled";
    await assignment.save();

    await DriverProfile.findByIdAndUpdate(assignment.driver, {
      hasActiveDelivery: false,
    });

    delivery.status = "cancelled";
    await delivery.save();

    return res.status(200).json({
      message: "Delivery cancelled successfully",
      delivery,
    });
  }

  return res.status(400).json({
    message: "Delivery can no longer be cancelled",
  });
};
