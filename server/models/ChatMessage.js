import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HelpRequest",
      required: true,
      index: true,
    },
    senderId: { type: String, required: true },
    senderRole: { type: String, enum: ["user", "mechanic"], required: true },
    text: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("ChatMessage", chatMessageSchema);
