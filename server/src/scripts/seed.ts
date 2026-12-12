import mongoose from "mongoose";
import { connectDb } from "../config/database";
import { User } from "../models/User";
import DriverProfile from "../models/Driver";
import { Delivery } from "../models/Delivery";
import { Assignment } from "../models/Assignment";

export const seedDatabase = async () => {
  try {
    await connectDb();

    await User.deleteMany();
    await DriverProfile.deleteMany();
    await Delivery.deleteMany();
    await Assignment.deleteMany();

    const customer = await User.create({
      firstName: "John",
      lastName: "Customer",
      email: "customer@test.com",
      phone: "08011111111",
      password: "any",
      role: "customer",
      isActive: true,
    });

    const admin = await User.create({
      firstName: "Admin",
      lastName: "User",
      email: "admin@test.com",
      phone: "08022222222",
      password: "any",
      role: "admin",
      isActive: true,
    });

    const drivers = await User.create([
      {
        firstName: "David",
        lastName: "Driver",
        email: "david@test.com",
        phone: "08033333331",
        password: "any",
        role: "driver",
        isActive: true,
      },
      {
        firstName: "Michael",
        lastName: "Driver",
        email: "michael@test.com",
        phone: "08033333332",
        password: "any",
        role: "driver",
        isActive: true,
      },
      {
        firstName: "Samuel",
        lastName: "Driver",
        email: "samuel@test.com",
        phone: "08033333333",
        password: "any",
        role: "driver",
        isActive: true,
      },
    ]);

    await DriverProfile.create([
      {
        user: drivers[0]._id,
        vehicle: "Motorcycle",
        plateNumber: "LAG-123-AA",
        isAvailable: true,
        hasActiveDelivery: false,
        verificationStatus: "approved",
      },
      {
        user: drivers[1]._id,
        vehicle: "Car",
        plateNumber: "LAG-456-BB",
        isAvailable: true,
        hasActiveDelivery: false,
        verificationStatus: "approved",
      },
      {
        user: drivers[2]._id,
        vehicle: "Van",
        plateNumber: "LAG-789-CC",
        isAvailable: true,
        hasActiveDelivery: false,
        verificationStatus: "approved",
      },
    ]);

    await Delivery.create([
      {
        customer: customer._id,
        item: "Electronics",
        senderName: "John Customer",
        senderPhone: "08011111111",
        recipientName: "Alice",
        recipientPhone: "08044444441",
        pickupAddress: {
          address: "Ikeja, Lagos",
          coordinates: { lat: 6.6018, lng: 3.3515 },
        },
        deliveryAddress: {
          address: "Yaba, Lagos",
          coordinates: { lat: 6.5158, lng: 3.3721 },
        },
        distance: 12,
        deliveryFee: 2850,
        status: "pending",
      },
      {
        customer: customer._id,
        item: "Clothing",
        senderName: "John Customer",
        senderPhone: "08011111111",
        recipientName: "Daniel",
        recipientPhone: "08044444442",
        pickupAddress: {
          address: "Lekki Phase 1, Lagos",
          coordinates: { lat: 6.4474, lng: 3.4723 },
        },
        deliveryAddress: {
          address: "Victoria Island, Lagos",
          coordinates: { lat: 6.4281, lng: 3.4219 },
        },
        distance: 8,
        deliveryFee: 2250,
        status: "pending",
      },
      {
        customer: customer._id,
        item: "Documents",
        senderName: "John Customer",
        senderPhone: "08011111111",
        recipientName: "Grace",
        recipientPhone: "08044444443",
        pickupAddress: {
          address: "Surulere, Lagos",
          coordinates: { lat: 6.4969, lng: 3.3515 },
        },
        deliveryAddress: {
          address: "Apapa, Lagos",
          coordinates: { lat: 6.4488, lng: 3.359 },
        },
        distance: 10,
        deliveryFee: 2550,
        status: "pending",
      },
      {
        customer: customer._id,
        item: "Food package",
        senderName: "John Customer",
        senderPhone: "08011111111",
        recipientName: "Peter",
        recipientPhone: "08044444444",
        pickupAddress: {
          address: "Maryland, Lagos",
          coordinates: { lat: 6.5715, lng: 3.367 },
        },
        deliveryAddress: {
          address: "Ojota, Lagos",
          coordinates: { lat: 6.58, lng: 3.386 },
        },
        distance: 5,
        deliveryFee: 1800,
        status: "pending",
      },
      {
        customer: customer._id,
        item: "Household items",
        senderName: "John Customer",
        senderPhone: "08011111111",
        recipientName: "Sarah",
        recipientPhone: "08044444445",
        pickupAddress: {
          address: "Ajah, Lagos",
          coordinates: { lat: 6.4698, lng: 3.5852 },
        },
        deliveryAddress: {
          address: "Sangotedo, Lagos",
          coordinates: { lat: 6.4698, lng: 3.655 },
        },
        distance: 7,
        deliveryFee: 2100,
        status: "pending",
      },
    ]);

    console.log("Database seeded successfully!");
    console.log("Customer:", customer.email);
    console.log("Admin:", admin.email);
    console.log("Drivers:", drivers.length);
    console.log("Deliveries: 5");
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed");
  }
};

seedDatabase();
