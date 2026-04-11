import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/roadassist";
const reset =
  process.env.ADMIN_RESET === "1" || process.argv.includes("--reset");

async function run() {
  await mongoose.connect(uri);
  const email = (process.env.ADMIN_EMAIL || "admin@roadassist.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const existing = await Admin.findOne({ email });
  const passwordHash = await bcrypt.hash(password, 10);

  if (existing) {
    if (reset) {
      existing.passwordHash = passwordHash;
      await existing.save();
      console.log("Password updated for admin:", email);
      console.log("Log in with this password:", password);
      process.exit(0);
    }
    console.log("Admin already exists:", email);
    console.log(
      "If login fails, reset the password (dev only): npm run seed:admin:reset"
    );
    process.exit(0);
  }

  await Admin.create({ name: "Admin", email, passwordHash });
  console.log("Created admin:", email, "/ password:", password);
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
