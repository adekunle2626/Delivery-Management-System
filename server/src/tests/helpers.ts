import request from "supertest";
import app from "../app";

export const createTestUser = async () => {
  const response = await request(app).post("/api/register").send({
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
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

export const createTestDriver = async () => {
  const response = await request(app).post("/api/register").send({
    firstName: "Driver",
    lastName: "User",
    email: "driver@example.com",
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
  const response = await request(app).post("/api/register").send({
    firstName: "Admin",
    lastName: "User",
    email: "admin@example.com",
    phone: "08077653892",
    password: "password123",
    role: "driver",
  });

  return {
    ...response.body.user,
    accessToken: response.body.accessToken,
    refreshToken: response.body.refreshToken,
  };
};
