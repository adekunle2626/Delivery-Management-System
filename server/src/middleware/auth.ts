import { HydratedDocument } from "mongoose";
import { User, IUser } from "../models/User";
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

declare global {
  namespace Express {
    interface Request {
      user?: HydratedDocument<IUser>;
    }
  }
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = header.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const accessTokenSecret = env.accessTokenSecret;

    // invalid token provided
    let payload: { userId: string };
    try {
      payload = jwt.verify(token, accessTokenSecret) as {
        userId: string;
      };
    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    const user = await User.findById(payload.userId);

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // check if user has been deactivated
    if (!user.isActive) {
      return res
        .status(403)
        .json({ message: "Your account has been deactivated" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({
      message: "Access token secret not properly configured.",
    });
  }
};
