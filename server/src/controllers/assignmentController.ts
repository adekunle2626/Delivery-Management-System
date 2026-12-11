import { Request, Response } from "express";
import { Assignment } from "../models/Assignment";
import { Delivery } from "../models/Delivery";
import DriverProfile from "../models/Driver";
import { assignDriver } from "../services/assignDriver";
import uploadToCloudinary from "../services/uploadToCloudinary";

export const rejectAssignment = async (req: Request, res: Response) => {
  const assignmentId = req.params.id;
  const user = req.user!;

  if (user.role !== "driver") {
    return res
      .status(403)
      .json({ message: "Only drivers can pick up deliveries" });
  }

  // find the driver
  const driver = await DriverProfile.findOne({ user: user._id });

  if (!driver) {
    return res.status(404).json({
      message: "Driver profile not found",
    });
  }

  //   find the assignment that matches the driver
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  if (String(assignment.driver) !== String(driver._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  //   only reject an assignment thats waiting
  if (assignment.status !== "awaiting_response") {
    return res
      .status(400)
      .json({ message: "Assignment can no longer be rejected" });
  }

  //   now reject the assignment and update
  assignment.status = "rejected";
  assignment.respondedAt = new Date();
  await assignment.save();

  //   update the driver status
  driver.isAvailable = true;
  await driver.save();

  // update the deliver status as well
  await Delivery.findByIdAndUpdate(
    assignment.delivery,
    {
      status: "pending",
    },
    { new: true },
  );

  //   trigger the assignDriver func so as to find another driver for the delivery
  await assignDriver(String(assignment.delivery));

  return res.status(201).json({
    message: "Assignment rejected successfully",
  });
};

export const acceptAssignment = async (req: Request, res: Response) => {
  const user = req.user!;
  const assignmentId = req.params.id;

  if (user.role !== "driver") {
    return res
      .status(403)
      .json({ message: "Only drivers can pick up deliveries" });
  }

  const driver = await DriverProfile.findOne({ user: user._id });

  if (!driver) {
    return res.status(404).json({ message: "Driver not found" });
  }

  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  if (String(assignment.driver) !== String(driver._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  if (!assignment) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  //   only accepts assignment thats waiting
  if (assignment.status !== "awaiting_response") {
    return res
      .status(400)
      .json({ message: "Assignment can no longer be accepted" });
  }

  // update the assignment status
  assignment.status = "accepted";
  assignment.respondedAt = new Date();
  await assignment.save();

  //   update the driver's status
  driver.isAvailable = false;
  driver.save();

  // update the delivery status as well
  await Delivery.findByIdAndUpdate(
    assignment.delivery,
    { status: "assigned" },
    { new: true },
  );

  return res.status(200).json({
    message: "Assignment accepted successfully",
    assignment,
  });
};

export const pickupDelivery = async (req: Request, res: Response) => {
  const user = req.user!;
  const assignmentId = req.params.id;

  if (user.role !== "driver") {
    return res
      .status(403)
      .json({ message: "Only drivers can pick up deliveries" });
  }

  const driver = await DriverProfile.findOne({ user: user._id });
  if (!driver) {
    return res.status(404).json({ message: "Driver not found" });
  }

  const assignment = await Assignment.findById(assignmentId);

  if (!assignment) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  if (String(assignment.driver) !== String(driver._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const delivery = await Delivery.findById(assignment.delivery);

  if (!delivery) {
    return res.status(404).json({ message: "Delivery not found" });
  }

  //   only accepts assignment thats accepted and delivery status thats assigned
  if (assignment.status !== "accepted" || delivery.status !== "assigned") {
    return res
      .status(400)
      .json({ message: "Package can no longer be picked up" });
  }

  delivery.status = "in_transit";
  await delivery.save();

  return res.status(200).json({
    message: "Package successfully picked up",
    assignment,
    driver: {
      name: `${user.firstName} ${user.lastName}`,
      vehicle: driver.vehicle,
    },
  });
};

export const completeDelivery = async (req: Request, res: Response) => {
  const user = req.user!;
  const assignmentId = req.params.id;

  if (user.role !== "driver") {
    return res
      .status(403)
      .json({ message: "Only drivers can complete deliveries" });
  }

  const driver = await DriverProfile.findOne({ user: user._id });
  if (!driver) {
    return res.status(404).json({ message: "Driver not found" });
  }

  const assignment = await Assignment.findById(assignmentId);

  if (!assignment) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  if (String(assignment.driver) !== String(driver._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const delivery = await Delivery.findById(assignment.delivery);

  if (!delivery) {
    return res.status(404).json({ message: "Delivery not found" });
  }

  if (assignment.status !== "accepted" || delivery.status !== "in_transit") {
    return res.status(400).json({ message: "Package cannot be delivered" });
  }

  // check if the driver uploads a pic(proof of complete delivery)
  if (!req.file) {
    return res
      .status(400)
      .json({ message: "You must upload a proof of delivery" });
  }

  const proof = await uploadToCloudinary(
    req.file.buffer,
    req.file.originalname,
  );

  const proofOfDelivery = {
    url: proof.secure_url,
    publicId: proof.public_id,
  };

  // update the delivery document's POD to match what the driver's uploaded and update other expected fields
  delivery.proofOfDelivery = proofOfDelivery;
  delivery.status = "delivered";
  delivery.completedAt = new Date();
  await delivery.save();

  driver.isAvailable = true;
  await driver.save();

  return res
    .status(200)
    .json({ message: "Delivery completed successfully", delivery });
};

export const reportDeliveryIssue = async (req: Request, res: Response) => {
  const { issue } = req.body ?? {};
  const user = req.user!;
  const assignmentId = req.params.id;

  const allowedIssues = [
    "vehicle_breakdown",
    "accident",
    "medical_emergency",
    "package_damaged",
    "other",
  ];

  if (!allowedIssues.includes(issue)) {
    return res.status(400).json({ message: "Invalid issue type" });
  }

  if (user.role !== "driver") {
    return res.status(403).json({ message: "Only drivers can report issues" });
  }

  const driver = await DriverProfile.findOne({ user: user._id });

  if (!driver) {
    return res.status(404).json({ message: "Driver not found" });
  }

  const assignment = await Assignment.findOne({
    _id: assignmentId,
    driver: driver._id,
  });

  if (!assignment) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  const delivery = await Delivery.findById(assignment.delivery);

  if (!delivery) {
    return res.status(404).json({ message: "Delivery not found" });
  }

  if (
    assignment.status !== "accepted" ||
    !["assigned", "in_transit"].includes(delivery.status)
  ) {
    return res
      .status(400)
      .json({ message: "Assignment cannot report an issue" });
  }

  assignment.issue = issue;
  assignment.status = "issue_reported";
  await assignment.save();

  delivery.status = "pending";
  await delivery.save();

  driver.isAvailable = true;
  await driver.save();

  await assignDriver(String(delivery._id));

  return res
    .status(200)
    .json({ message: "Delivery issue reported. Reassignment initiated." });
};

export const failDelivery = async (req: Request, res: Response) => {
  const user = req.user!;
  const assignmentId = req.params.id;

  if (user.role !== "driver") {
    return res
      .status(403)
      .json({ message: "Only drivers can fail deliveries" });
  }

  const driver = await DriverProfile.findOne({ user: user._id });

  if (!driver) {
    return res.status(404).json({ message: "Driver not found" });
  }

  const assignment = await Assignment.findOne({
    _id: assignmentId,
    driver: driver._id,
  });

  if (!assignment) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  if (assignment.status !== "accepted") {
    return res.status(400).json({ message: "Assignment is not active" });
  }

  const delivery = await Delivery.findById(assignment.delivery);

  if (!delivery) {
    return res.status(404).json({ message: "Delivery not found" });
  }

  if (delivery.status !== "in_transit") {
    return res
      .status(400)
      .json({ message: "Delivery cannot be marked as failed" });
  }

  delivery.status = "failed";
  await delivery.save();

  driver.isAvailable = true;
  await driver.save();

  return res.status(200).json({
    message: "Delivery marked as failed",
    delivery,
  });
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
      isAvailable: true,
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