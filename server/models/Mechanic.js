import mongoose from "mongoose";

const mechanicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: "" },
    shopName: { type: String, default: "" },
    services: [{ type: String }],
    specialtyCategories: [
      {
        type: String,
        enum: [
          "flat_tire",
          "no_fuel",
          "engine_failure",
          "battery",
          "accident",
        ],
      },
    ],
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] },
    },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    isOnline: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: false },
    earningsDaily: { type: Number, default: 0 },
    earningsWeekly: { type: Number, default: 0 },
    lastEarningsReset: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

mechanicSchema.index({ location: "2dsphere" });

export default mongoose.model("Mechanic", mechanicSchema);
