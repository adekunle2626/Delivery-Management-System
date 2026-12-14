// handle the db lifecycle for the tests

import { beforeAll, afterAll, beforeEach } from "vitest";
import mongoose from "mongoose";
import { connectDb } from "../config/database";
import { env } from "../config/env";

beforeAll(async () => {
  await connectDb(env.mongoTestURI);
}, 15000);

beforeEach(async () => {
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  await mongoose.connection.close();
});
