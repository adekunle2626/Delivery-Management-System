import { Assignment } from "../models/Assignment";
import { Delivery } from "../models/Delivery";
import DriverProfile from "../models/Driver";
import assignmentQueue from "../queue/assignmentQueue";

export const assignDriver = async (deliveryId: string) => {
  // find prev delivery assignments
  const prevAssignments = await Assignment.find({ delivery: deliveryId });

  // Extract driver IDs that have already been previously assigned
  const assignedDriversIds = prevAssignments.map((assignments) => {
    return assignments.driver.toString();
  });

  // find a driver thats not already been assigned delivery to and, $nin means not in
  const driver = await DriverProfile.findOne({
    isAvailable: true,
    hasActiveDelivery: false,
    verificationStatus: "approved",
    _id: { $nin: assignedDriversIds },
  });
  // no driver? nothing, the assignment is left as is (pending)
  if (!driver) {
    return null;
  }

  const assignment = await Assignment.create({
    delivery: deliveryId,
    driver: driver._id,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
  });

  // create the job queue schedules the assignment exipration
  await assignmentQueue.add(
    "assignment-expiration",
    { assignmentId: assignment._id },
    { delay: 10 * 60 * 1000 },
  );

  driver.hasActiveDelivery = true;
  await driver.save();

  await Delivery.findByIdAndUpdate(
    deliveryId,
    { status: "assigned" },
    { returnDocument: "after" },
  );

  return { assignment };
};
