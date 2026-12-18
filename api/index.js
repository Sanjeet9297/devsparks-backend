import app from "../src/app.js";
import { connectDB } from "../src/config/db.js";
import { seedAdmin } from "../src/utils/seedAdmin.js";

let initialized = false;

export default async function handler(req, res) {
  await connectDB();

  if (!initialized) {
    await seedAdmin();
    initialized = true;
  }

  return app(req, res);
}
