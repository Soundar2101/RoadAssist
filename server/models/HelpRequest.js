import mongoose from "mongoose";

const helpRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    mechanic: { type: mongoose.Schema.Types.ObjectId, ref: "Mechanic" },
    issueType: {
      type: String,
      required: true,
      enum: [
        "flat_tire",
        "no_fuel",
        "engine_failure",
        "battery",
        "accident",
      ],
    },
    description: { type: String, default: "" },
    images: [{ type: String }],
    userLocation: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    mechanicLiveLocation: {
      type: { type: String, enum: ["Point"] },
      coordinates: { type: [Number] },
    },
    status: {
      type: String,
      enum: [
        "searching",
        "accepted",
        "on_the_way",
        "reached",
        "completed",
        "cancelled",
        "rejected",
      ],
      default: "searching",
    },
    pricing: {
      baseFee: { type: Number, default: 0 },
      distanceKm: { type: Number, default: 0 },
      perKm: { type: Number, default: 0 },
      travelCharge: { type: Number, default: 0 },
      estimatedRepair: { type: Number, default: 0 },
      totalEstimated: { type: Number, default: 0 },
    },
    etaMinutes: { type: Number },
    notifiedMechanics: [{ type: mongoose.Schema.Types.ObjectId, ref: "Mechanic" }],
  },
  { timestamps: true }
);

helpRequestSchema.index({ userLocation: "2dsphere" });
helpRequestSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("HelpRequest", helpRequestSchema);
