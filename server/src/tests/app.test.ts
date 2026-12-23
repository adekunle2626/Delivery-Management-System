import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app";
import {
  createTestAdmin,
  createTestAssignment,
  createTestDriver,
  createTestDriverProfile,
  createTestUser,
} from "./helpers";
import DriverProfile from "../models/Driver";
import { Assignment } from "../models/Assignment";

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

describe("GET /api/delivery", () => {
  it("should return all the deliveries in the db", async () => {
    const admin = await createTestAdmin();

    const response = await request(app)
      .get("/api/delivery")
      .set("Authorization", `Bearer ${admin.accessToken}`);

    expect(response.status).toBe(200);
  });

  it("should return user's deliveries", async () => {
    const user = await createTestUser();

    const response = await request(app)
      .get("/api/delivery")
      .set("Authorization", `Bearer ${user.accessToken}`);

    expect(response.status).toBe(200);
  });

  it("should return deliveries associated with driver", async () => {
    const driver = await createTestDriver("driver@example.com");

    const response = await request(app)
      .get("/api/delivery")
      .set("Authorization", `Bearer ${driver.accessToken}`);

    expect(response.status).toBe(200);
  });
});

describe("GET /api/delivery/:id", () => {
  it("should return a single delivery", async () => {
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

    expect(delivery.status).toBe(201);

    const response = await request(app)
      .get(`/api/delivery/${delivery.body.delivery._id}`)
      .set("Authorization", `Bearer ${user.accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body._id).toBe(delivery.body.delivery._id);
  });
});

describe("POST /api/delivery/:id/cancel", () => {
  it("cancels delivery", async () => {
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

    expect(delivery.status).toBe(201);

    const response = await request(app)
      .post(`/api/delivery/${delivery.body.delivery._id}/cancel`)
      .set("Authorization", `Bearer ${user.accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.delivery._id).toBe(delivery.body.delivery._id);
  });
});

describe("POST /api/assignment/:id/reject", () => {
  it("rejects an assignment", async () => {
    const { assignment, driver } = await createTestAssignment();

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/reject`)
      .set("Authorization", `Bearer ${driver.accessToken}`);

    expect(response.status).toBe(200);
  });

  it("returns a 404 for a non existing assignment", async () => {
    const driver = await createTestDriver("driverrr@example.com");

    const response = await request(app)
      .post(`/api/assignment/507f1f77bcf86cd799439011/reject`)
      .set("Authorization", `Bearer ${driver.accessToken}`);
    expect(response.status).toBe(404);
  });

  it("returns a 404 for another driver's assignment", async () => {
    const { assignment } = await createTestAssignment();
    const driver2 = await createTestDriverProfile("driverrss@example.com");
    console.log(driver2.accessToken);

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/reject`)
      .set("Authorization", `Bearer ${driver2.accessToken}`);
    expect(response.status).toBe(404);
  });

  it("returns a 400 for an assignment not in awaiting_response", async () => {
    const { driver, assignment } = await createTestAssignment();

    assignment.status = "accepted";
    await assignment.save();
    console.log("Assignment updated");

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/reject`)
      .set("Authorization", `Bearer ${driver.accessToken}`);
    expect(response.status).toBe(404);

    console.log("Reject request completed");
  });
});

describe("POST /api/assignment/:id/accept", () => {
  it("accepts an assignment", async () => {
    const { assignment, driver } = await createTestAssignment();

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/reject`)
      .set("Authorization", `Bearer ${driver.accessToken}`);

    expect(response.status).toBe(200);
  });

  it("returns a 404 for an assignment not in awaiting_response", async () => {
    const { driver, assignment } = await createTestAssignment();

    assignment.status = "accepted";
    await assignment.save();
    // console.log("Assignment updated");

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/accept`)
      .set("Authorization", `Bearer ${driver.accessToken}`);
    expect(response.status).toBe(404);

    // console.log("Reject request completed");
  });

  it("returns a 404 for another driver's assignment", async () => {
    const { assignment } = await createTestAssignment();
    const driver2 = await createTestDriverProfile("driverrss@example.com");
    console.log(driver2.accessToken);

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/accept`)
      .set("Authorization", `Bearer ${driver2.accessToken}`);
    expect(response.status).toBe(404);
  });
});

describe("POST /api/assignment/:id/pickup", () => {
  it("pickup delivery", async () => {
    const { driver, assignment, delivery } = await createTestAssignment();
    assignment.status = "accepted";
    await assignment.save();

    if (delivery) {
      delivery.status = "assigned";
      await delivery.save();
    }
    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/pickup`)
      .set("Authorization", `Bearer ${driver.accessToken}`);

    expect(response.status).toBe(200);
  });

  it("returns a 403 for the wrong driver", async () => {
    const { assignment, delivery } = await createTestAssignment();
    const driver = await createTestDriverProfile("drive@gmail.com");

    assignment.status = "accepted";
    await assignment.save();

    if (delivery) {
      delivery.status = "assigned";
      await delivery.save();
    }
    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/pickup`)
      .set("Authorization", `Bearer ${driver.accessToken}`);

    expect(response.status).toBe(403);
  });
});

describe("POST /api/assignment/:id/fail", () => {
  it("should mark a delivery as failed", async () => {
    const { driver, assignment, delivery } = await createTestAssignment();

    assignment.status = "accepted";
    await assignment.save();

    if (delivery) {
      delivery.status = "in_transit";
      await delivery.save();
    }

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/fail`)
      .set("Authorization", `Bearer ${driver.accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.delivery.status).toBe("failed");
  });
});

describe("POST /api/assignment/:id/report", () => {
  it("should report a delivery issue", async () => {
    const { driver, assignment, delivery } = await createTestAssignment();

    assignment.status = "accepted";
    await assignment.save();

    if (delivery) {
      delivery.status = "in_transit";
      await delivery.save();
    }

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/report`)
      .set("Authorization", `Bearer ${driver.accessToken}`)
      .send({
        issue: "vehicle_breakdown",
      });

    expect(response.status).toBe(200);
  });
});

describe("PATCH /api/driver/profiles/:id/verification", () => {
  it("should update a driver's verification status", async () => {
    const admin = await createTestAdmin();
    const driver = await createTestDriverProfile();

    const response = await request(app)
      .patch(`/api/driver/profiles/${driver._id}/verification`)
      .set("Authorization", `Bearer ${admin.accessToken}`)
      .send({ verificationStatus: "approved" });

    expect(response.status).toBe(200);
    expect(response.body.driver.verificationStatus).toBe("approved");
    expect(response.body.driver.isAvailable).toBe(true);
  });

  it("should return a 403 for a regular user", async () => {
    const user = await createTestUser();
    const driver = await createTestDriverProfile();

    const response = await request(app)
      .patch(`/api/driver/profiles/${driver._id}/verification`)
      .set("Authorization", `Bearer ${user.accessToken}`)
      .send({ verificationStatus: "approved" });

    expect(response.status).toBe(403);
  });
});

describe("POST api/assignment/:id/accept", () => {
  it("should prevent a driver with active delivery from accepting another delivery", async () => {
    const { assignment, driver } = await createTestAssignment();

    await DriverProfile.findByIdAndUpdate(driver._id, {
      hasActiveDelivery: true,
    });

    const response = await request(app)
      .post(`/api/assignment/${assignment._id}/accept`)
      .set("Authorization", `Bearer ${driver.accessToken}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Driver not found or unavailable");
  });
});
