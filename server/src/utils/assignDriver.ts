import { Assignment } from "../models/Assignment";
import { Delivery } from "../models/Delivery";
import DriverProfile from "../models/Driver";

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
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  driver.isAvailable = false;
  await driver.save();

  await Delivery.findByIdAndUpdate(deliveryId, {
    status: "assigned",
  });

  return { assignment };
};
