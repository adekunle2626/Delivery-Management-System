import mongoose from "mongoose";
import { connectDb } from "../config/database";
import { User } from "../models/User";
import { env } from "../config/env";

const seedAdmin = async () => {
  try {
    await connectDb();

    const existingAdmin = await User.findOne({
      email: env.adminEmail,
    });

    if (existingAdmin) {
      console.log("Admin already exists");
      return;
    }

    const admin = await User.create({
      firstName: env.adminFirstName,
      lastName: env.adminLastName,
      email: env.adminEmail,
      phone: env.adminPhone,
      password: env.adminPassword,
      role: "admin",
      isActive: true,
      isEmailVerified: true,
    });

    console.log("Admin created successfully:", admin.email);
  } catch (error) {
    console.error("Error seeding admin:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed");
  }
};

seedAdmin();
