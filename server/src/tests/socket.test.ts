import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer, Server as HttpServer } from "http";
import { io as Client, Socket } from "socket.io-client";
import { Server } from "socket.io";
import app from "../app";
import { initializeSocket } from "../config/socket";
import { createTestUser } from "./helpers";
import { sendNotification } from "../config/socket";
import request from "supertest";
import { createTestAssignment } from "./helpers";

let httpServer: HttpServer;
let io: Server;
let clientSocket: Socket;

beforeAll(async () => {
  httpServer = createServer(app);
  io = initializeSocket(httpServer);

  await new Promise<void>((resolve) => {
    httpServer.listen(() => resolve());
  });
});

afterAll(async () => {
  clientSocket?.disconnect();
  await io.close();
});

it("should connect an authenticated user", async () => {
  const user = await createTestUser();

  const address = httpServer.address();

  if (!address || typeof address === "string") {
    throw new Error("HTTP server is not listening");
  }

  //   console.log(user.accessToken);

  clientSocket = Client(`http://localhost:${address.port}`, {
    auth: {
      token: user.accessToken,
    },
  });

  await new Promise<void>((resolve, reject) => {
    clientSocket.once("connect", resolve);
    clientSocket.once("connect_error", reject);
  });

  expect(clientSocket.connected).toBe(true);
});
// - Client() simulates the frontend connecting to your backend.
// - auth.token sends the JWT.
// - connect fires if authentication succeeds.
// - connect_error fires if authentication fails.

it("should receive notifications sent to its private room", async () => {
  const user = await createTestUser();

  const address = httpServer.address();

  if (!address || typeof address === "string") {
    throw new Error("HTTP server is not listening");
  }

  clientSocket = Client(`http://localhost:${address.port}`, {
    auth: { token: user.accessToken },
  });

  await new Promise<void>((resolve, reject) => {
    clientSocket.once("connect", resolve);
    clientSocket.once("connect_error", reject);
  });

  const notificationPromise = new Promise((resolve) => {
    clientSocket.once("test:notification", resolve);
  });

  //   console.log(user);

  sendNotification(user.id, "test:notification", {
    message: "Hello from the server",
  });

  const notification = await notificationPromise;

  expect(notification).toEqual({
    message: "Hello from the server",
  });
});

it("should not send private notifications to other users", async () => {
  const userA = await createTestUser("userA@example.com");
  const userB = await createTestUser("userB@example.com");

  const address = httpServer.address();

  if (!address || typeof address === "string") {
    throw new Error("HTTP server is not listening");
  }

  const socketA = Client(`http://localhost:${address.port}`, {
    auth: { token: userA.accessToken },
  });

  const socketB = Client(`http://localhost:${address.port}`, {
    auth: { token: userB.accessToken },
  });

  await Promise.all(
    [socketA, socketB].map(
      (socket) =>
        new Promise<void>((resolve, reject) => {
          socket.once("connect", resolve);
          socket.once("connect_error", reject);
        }),
    ),
  );

  const receivedByA = new Promise((resolve) => {
    socketA.once("test:private", resolve);
  });

  let receivedByB = false;

  socketB.once("test:private", () => {
    receivedByB = true;
  });

  sendNotification(userA.id, "test:private", {
    message: "Private notification",
  });

  const notification = await receivedByA;

  await new Promise((resolve) => setTimeout(resolve, 200));

  expect(notification).toEqual({
    message: "Private notification",
  });
  expect(receivedByB).toBe(false);

  socketA.disconnect();
  socketB.disconnect();
});

it("should notify the customer when a driver accepts an assignment", async () => {
  const { assignment, driver, delivery, customer } =
    await createTestAssignment();

  const address = httpServer.address();

  if (!address || typeof address === "string") {
    throw new Error("HTTP server is not listening");
  }

  const customerSocket = Client(`http://localhost:${address.port}`, {
    auth: { token: customer.accessToken },
  });

  await new Promise<void>((resolve, reject) => {
    customerSocket.once("connect", resolve);
    customerSocket.once("connect_error", reject);
  });

  const notificationPromise = new Promise((resolve) => {
    customerSocket.once("delivery:accepted", resolve);
  });

  await request(app)
    .post(`/api/assignment/${assignment._id}/accept`)
    .set("Authorization", `Bearer ${driver.accessToken}`)
    .expect(200);

  const notification = await notificationPromise;

  expect(notification).toMatchObject({
    deliveryId: delivery?._id.toString(),
    message: "Your driver has accepted the delivery",
  });

  customerSocket.disconnect();
});

it("should notify the customer when a driver rejects an assignment", async () => {
  const { assignment, driver, delivery, customer } =
    await createTestAssignment();

  const address = httpServer.address();

  if (!address || typeof address === "string") {
    throw new Error("HTTP server is not listening");
  }

  const customerSocket = Client(`http://localhost:${address.port}`, {
    auth: { token: customer.accessToken },
  });

  await new Promise<void>((resolve, reject) => {
    customerSocket.once("connect", resolve);
    customerSocket.once("connect_error", reject);
  });

  const notificationPromise = new Promise((resolve) => {
    customerSocket.once("delivery:rejected", resolve);
  });

  await request(app)
    .post(`/api/assignment/${assignment._id}/reject`)
    .set("Authorization", `Bearer ${driver.accessToken}`)
    .expect(200);

  const notification = await notificationPromise;

  expect(notification).toMatchObject({
    deliveryId: delivery?._id.toString(),
    message: "Your driver declined the delivery. We're finding another driver.",
  });

  customerSocket.disconnect();
});

it("should notify the customer when a driver reports an issue on an assignment", async () => {
  const { assignment, driver, delivery, customer } =
    await createTestAssignment();

    assignment.status = "accepted";
    await assignment.save();

    if (delivery) {
      delivery.status = "assigned";
      await delivery.save();
    }

  const address = httpServer.address();

  if (!address || typeof address === "string") {
    throw new Error("HTTP server is not listening");
  }

  const customerSocket = Client(`http://localhost:${address.port}`, {
    auth: { token: customer.accessToken },
  });

  await new Promise<void>((resolve, reject) => {
    customerSocket.once("connect", resolve);
    customerSocket.once("connect_error", reject);
  });

  const notificationPromise = new Promise((resolve) => {
    customerSocket.once("delivery:issue_reported", resolve);
  });

  await request(app)
    .post(`/api/assignment/${assignment._id}/report`)
    .set("Authorization", `Bearer ${driver.accessToken}`)
    .send({ issue: "vehicle_breakdown" })
    .expect(200);

  const notification = await notificationPromise;

  expect(notification).toMatchObject({
    deliveryId: delivery?._id.toString(),
    message:
      "An issue occurred with the delivery. We're finding another driver.",
  });

  customerSocket.disconnect();
});
