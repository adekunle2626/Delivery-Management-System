import { Request, Response } from "express";
import DriverProfile from "../models/Driver";
import { Assignment } from "../models/Assignment";

export const createDriverProfile = async (req: Request, res: Response) => {
  const { vehicle, plateNumber } = req.body ?? {};

  const user = req.user!;

  if (!user.isActive) {
    return res.status(403).json({
      message: "You cannot create profile with a deactivated account",
    });
  }

  if (user.role !== "driver") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const existingProfile = await DriverProfile.findOne({ user: user._id });

  if (existingProfile) {
    return res.status(409).json({ message: "Driver profile already exists" });
  }

  const profile = await DriverProfile.create({
    user: user._id,
    vehicle,
    plateNumber,
  });

  return res.status(201).json({
    message: "Driver profile created successfully",
    profile,
    user: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  });
};

export const getProfiles = async (req: Request, res: Response) => {
  const user = req.user!;

  const filter = user.role === "admin" ? {} : { user: user._id };

  const profiles = await DriverProfile.find(filter)
    .sort({ createdAt: -1 })
    .populate("user", "firstName lastName email");

  return res.status(200).json({ profiles, count: profiles.length });
};

export const getProfile = async (req: Request, res: Response) => {
  const user = req.user!;
  const driverProfileId = req.params.id;

  const filter =
    user.role === "admin"
      ? { _id: driverProfileId }
      : { user: user._id, _id: driverProfileId };

  const driverProfile = await DriverProfile.findOne(filter).populate(
    "user",
    "firstName lastName email",
  );

  if (!driverProfile) {
    return res.status(404).json({ message: "Driver profile not found" });
  }

  return res.status(200).json({
    driverProfile,
    user: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  });
};

export const updateProfile = async (req: Request, res: Response) => {
  const user = req.user!;
  const profileId = req.params.id;
  const { vehicle, plateNumber } = req.body ?? {};

  const profile = await DriverProfile.findById(profileId);

  if (!profile) {
    return res.status(404).json({
      message: "Driver profile not found",
    });
  }

  if (String(user._id) !== String(profile.user._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  profile.vehicle = vehicle ?? profile.vehicle;
  profile.plateNumber = plateNumber ?? profile.plateNumber;

  await profile.save();

  return res.status(200).json({
    message: "Driver profile updated successfully",
    profile,
  });
};

// only an admin can perform this acton
export const updateDriverVerification = async (req: Request, res: Response) => {
  const { verificationStatus } = req.body ?? {};
  const driverProfileId = req.params.id;

  const user = req.user!;

  // as const makes the array itself readonly and preserves the exact value types
  const allowedStatuses = ["approved", "rejected"] as const;
  if (!allowedStatuses.includes(verificationStatus)) {
    return res.status(400).json({ message: "Invalid verification status" });
  }

  const driver = await DriverProfile.findOneAndUpdate(
    { _id: driverProfileId },
    { verificationStatus },
    { returnDocument: "after", runValidators: true },
  );

  if (!driver) {
    return res.status(404).json({ message: "Driver's profile not found" });
  }

  if (driver.verificationStatus === "approved") {
    driver.isAvailable = true;

    await driver.save();
  }

  return res.status(200).json({
    message: "Driver verification status updated successfully",
    driver,
    user: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  });
};

export const updateDriverAvailability = async (req: Request, res: Response) => {
  const { isAvailable } = req.body ?? {};

  const user = req.user!;

  if (user.role !== "driver") {
    return res.status(403).json({ message: "Forbidden" });
  }
  const driver = await DriverProfile.findOne({
    user: user._id,
    verificationStatus: "approved",
  });

  if (!driver) {
    return res.status(404).json({ message: "Driver not found" });
  }

  if (typeof isAvailable !== "boolean") {
    return res.status(400).json({ message: "Invalid availability status" });
  }
  driver.isAvailable = isAvailable;
  await driver.save();

  return res
    .status(200)
    .json({ message: "Availability status successfully updated" });
};
