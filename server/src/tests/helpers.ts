import request from "supertest";
import app from "../app";
import { User } from "../models/User";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { Assignment } from "../models/Assignment";
import { Delivery } from "../models/Delivery";

export const createTestUser = async (
  email: string = "john.doe@example.com",
) => {
  const response = await request(app).post("/api/register").send({
    firstName: "John",
    lastName: "Doe",
    email,
    phone: "08012345678",
    password: "password123",
    role: "customer",
  });

  return {
    ...response.body.user,
    accessToken: response.body.accessToken,
    refreshToken: response.body.refreshToken,
  };
};

export const createTestDriver = async (
  email: string = "driver@example.com",
) => {
  const response = await request(app).post("/api/register").send({
    firstName: "Driver",
    lastName: "User",
    email,
    phone: "09022344870",
    password: "password123",
    role: "driver",
  });

  return {
    ...response.body.user,
    accessToken: response.body.accessToken,
    refreshToken: response.body.refreshToken,
  };
};

export const createTestAdmin = async () => {
  const admin = await User.create({
    firstName: "Admin",
    lastName: "User",
    email: "admin@example.com",
    phone: "08077653892",
    password: "password123",
    role: "admin",
    isOnline: true,
    isActive: true,
  });

  const accessToken = jwt.sign({ userId: admin._id }, env.accessTokenSecret, {
    expiresIn: env.accessTokenExpiresIn as jwt.SignOptions["expiresIn"],
  });

  return {
    id: String(admin._id),
    accessToken,
  };
};

export const createTestDriverProfile = async (
  email: string = "driver@example.com",
) => {
  const user = await createTestDriver(email);
  const response = await request(app)
    .post("/api/driver/profile")
    .set("Authorization", `Bearer ${user.accessToken}`)
    .send({ vehicle: "car", plateNumber: "LAG-123-AA" });

  return { ...response.body.profile, accessToken: user.accessToken };
};

export const createTestAssignment = async () => {
  const user = await createTestUser();
  const delivery = await request(app)
    .post("/api/delivery/create")
    .set("Authorization", `Bearer ${user.accessToken}`)
    .send({
      item: "an item",
      description: "",
      specialInstructions: "",
      senderPhone: "08044677829",
      recipientName: `${user.firstName} ${user.lastName}`,
      recipientPhone: "09022366712",
      pickupAddress: "anthony",
      deliveryAddress: "anthony",
    });

  const driver = await createTestDriverProfile();

  const assignment = await Assignment.create({
    delivery: delivery.body.delivery._id,
    driver: driver._id,
    status: "awaiting_response",
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
  });
  const deliveryDocument = await Delivery.findById(delivery.body.delivery._id);

  return { assignment, driver, delivery: deliveryDocument, customer: user };
};
