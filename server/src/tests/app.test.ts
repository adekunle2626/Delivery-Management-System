import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app";
import { createTestAdmin, createTestUser } from "./helpers";

// test the health check
describe("GET /", () => {
  it("should return the API running message", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Delivery management system is running");
  });
});

// test register endpoint
describe("POST /api/register", () => {
  it("should register a new user successfully", async () => {
    const response = await request(app).post("/api/register").send({
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      phone: "08012345678",
      password: "password123",
      role: "customer",
    });

    expect(response.status).toBe(201);
    expect(response.body.accessToken).toBeDefined();
    expect(response.body.refreshToken).toBeDefined();

    expect(response.body.user).toMatchObject({
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      phone: "08012345678",
      role: "customer",
    });

    expect(response.body.user.id).toBeDefined();
    expect(response.body.user.password).toBeUndefined();
  });
});

// check for existing email at the point of registration, returns a 409
describe("POST /api/register", () => {
  it("should return a 409 status code", async () => {
    const response1 = await request(app).post("/api/register").send({
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      phone: "08012345678",
      password: "password123",
      role: "customer",
    });

    const response2 = await request(app).post("/api/register").send({
      firstName: "John",
      lastName: "Customer",
      email: "john.doe@example.com",
      phone: "08011111111",
      password: "any",
      role: "customer",
    });

    expect(response1.status).toBe(201);

    expect(response2.status).toBe(409);
    expect(response2.body.message).toBe("Email already exists");
  });

  it("should reject an invalid email", async () => {
    const response = await request(app).post("/api/register").send({
      firstName: "John",
      lastName: "Doe",
      email: "invalid-email",
      phone: "08012345678",
      password: "password123",
      role: "customer",
    });

    expect(response.status).toBe(400);
  });
});

// login test
describe("POST /api/login", () => {
  it("should authenticate a user", async () => {
    await createTestUser();

    const response = await request(app)
      .post("/api/login")
      .send({ email: "john.doe@example.com", password: "password123" });

    expect(response.status).toBe(200);
  });
});

// logging in with invalid credentials
describe("POST /api/login", () => {
  it("should return a 401", async () => {
    await createTestUser();

    const response = await request(app)
      .post("/api/login")
      .send({ email: "john.doe@example.com", password: "wrongpass" });

    expect(response.status).toBe(401);
  });
});

// delivery creation
describe("POST /api/delivery/create", () => {
  it("create a delivery", async () => {
    const user = await createTestUser();

    const response = await request(app)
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

    expect(response.status).toBe(201);
  });
});

// unauthenticated user cannot create delivery
describe("POST /api/delivery/create", () => {
  it("should return a 401", async () => {
    const user = await createTestUser();

    const response = await request(app)
      .post("/api/delivery/create")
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

    expect(response.status).toBe(401);
  });
});

// admin can get deliveries
describe("GET /api/delivery", () => {
  it("should return all the deliveries in the db", async () => {
    const admin = await createTestAdmin();

    const response = await request(app)
      .get("/api/delivery")
      .set("Authorization", `Bearer ${admin.accessToken}`);

    expect(response.status).toBe(200);
  });
});
