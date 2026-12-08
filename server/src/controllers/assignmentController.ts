import { Request, Response } from "express";
import { Assignment } from "../models/Assignment";
import { Delivery } from "../models/Delivery";
import DriverProfile from "../models/Driver";
import { assignDriver } from "../utils/assignDriver";
import { string } from "zod";

export const rejectAssignment = async (req: Request, res: Response) => {
  const assignmentId = req.params.id;
  const user = req.user!;

  // find the driver
  const driver = await DriverProfile.findOne({ user: user._id });

  if (!driver) {
    return res.status(404).json({
      message: "Driver profile not found",
    });
  }

  //   find the assignment that matches the driver
  //   const assignment = await Assignment.findOne({
  //     _id: assignmentId,
  //     driver: driver!._id,
  //   });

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
  await Delivery.findByIdAndUpdate(assignment.delivery, {
    status: "pending",
  });

  //   trigger the assignDriver func so as to find another driver for the delivery
  const newAssignment = await assignDriver(String(assignment.delivery));

  return res.status(201).json({
    message: "Assignment rejected successfully",
    reassignment: newAssignment,
  });
};

export const acceptAssignment = async (req: Request, res: Response) => {
  const user = req.user!;
  const assignmentId = req.params.id;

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
  await Delivery.findByIdAndUpdate(assignment.delivery, { status: "assigned" });

  return res.status(200).json({
    message: "Assignment accepted successfully",
    assignment,
  });
};
