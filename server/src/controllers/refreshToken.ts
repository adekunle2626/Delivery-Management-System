import { Request, Response } from "express";
import { env } from "../config/env";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import bcrypt from "bcryptjs";

export const refreshTokenController = async (req: Request, res: Response) => {
  const { refreshToken } = req.body ?? {};

  if (!refreshToken) {
    return res.status(400).json({
      message: "Refresh token is required",
    });
  }

  const refreshTokenSecret = env.refreshTokenSecret;

  //  if an invalid or expired refresh token was provided
  let payload: { userId: string };
  try {
    payload = jwt.verify(refreshToken, refreshTokenSecret) as {
      userId: string;
    };
  } catch (error) {
    return res
      .status(401)
      .json({ message: "Invalid or expired Refresh Token" });
  }

  const user = await User.findById(payload.userId).select("+refreshToken");

  if (!user || !user.refreshToken || !user.isActive) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  // validate the refreshtoken in the db with the one provided, the one in the db is hashed
  const isTokenValid = bcrypt.compare(refreshToken, user.refreshToken);

  if (!isTokenValid) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  // generate new refresh and access tokens
  const newRefreshToken = jwt.sign(
    { userId: user._id },
    env.refreshTokenSecret,
    {
      expiresIn: env.refreshTokenExpiresIn as jwt.SignOptions["expiresIn"],
    },
  );

  const newAccessToken = jwt.sign({ userId: user._id }, env.accessTokenSecret, {
    expiresIn: env.accessTokenExpiresIn as jwt.SignOptions["expiresIn"],
  });

  // store the newRefreshToken in the db(hashed one)
  user.refreshToken = await bcrypt.hash(newRefreshToken, 12);
  await user.save();

  return res.status(200).json({
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  });
};
