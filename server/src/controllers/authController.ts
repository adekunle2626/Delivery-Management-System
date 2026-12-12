import { Request, Response } from "express";
import { User } from "../models/User";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import DriverProfile from "../models/Driver";
import bcrypt from "bcryptjs";
import { profile } from "node:console";

export const register = async (req: Request, res: Response) => {
  const { firstName, lastName, email, phone, password, role } = req.body ?? {};

  const existingEmail = await User.findOne({ email: email });

  if (existingEmail) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const user = await User.create({
    firstName,
    lastName,
    phone,
    email,
    password,
    role,
    isOnline: true,
  });

  //   accessToken
  const accessToken = jwt.sign({ userId: user._id }, env.accessTokenSecret, {
    expiresIn: env.accessTokenExpiresIn as jwt.SignOptions["expiresIn"],
  });

  //   refreshToken
  const refreshToken = jwt.sign({ userId: user._id }, env.refreshTokenSecret, {
    expiresIn: env.refreshTokenExpiresIn as jwt.SignOptions["expiresIn"],
  });

  return res.status(201).json({
    accessToken,
    refreshToken,
    user: {
      id: String(user._id),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: String(email) }).select("+password");

  if (!user || !(await user.comparePassword(String(password)))) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  if (!user.isActive) {
    return res
      .status(403)
      .json({ message: "Your account has been deactivated" });
  }

  user.isOnline = true;
  await user.save();

  // if (user.role === "driver") {
  //   const profile = await DriverProfile.findOne({ user: user._id });

  //   if (profile?.verificationStatus === "approved") {
  //     profile.isAvailable = true;

  //     await profile?.save();
  //   }
  // }

  const accessToken = jwt.sign({ userId: user._id }, env.accessTokenSecret, {
    expiresIn: env.accessTokenExpiresIn as jwt.SignOptions["expiresIn"],
  });

  const refreshToken = jwt.sign({ userId: user._id }, env.refreshTokenSecret, {
    expiresIn: env.refreshTokenExpiresIn as jwt.SignOptions["expiresIn"],
  });

  // saving the hashed refreshToken in the db but returning the actual refresh token to the client
  const hashedRefreshToken = await bcrypt.hash(refreshToken, 12);
  user.refreshToken = hashedRefreshToken;
  await user.save();

  return res.status(200).json({
    accessToken,
    refreshToken,
    user: {
      id: String(user._id),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
  });
};

export const logout = async (req: Request, res: Response) => {
  const user = await User.findById(req.user!._id);

  if (!user) {
    return res.status(404).json({ message: "user not found" });
  }

  // nullify user's refresh token when logged out
  user.refreshToken = null;
  user.isOnline = false;
  await user.save();

  // if the user is a driver, change their statuses
  if (user.role === "driver") {
    const driver = await DriverProfile.findOne({ user: user._id });

    if (driver) {
      driver.isAvailable = false;

      driver.save();
    }
  }

  return res.status(200).json({
    message: "Logged out successfully",
  });
};
