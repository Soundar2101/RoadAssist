import ChatMessage from "../models/ChatMessage.js";
import HelpRequest from "../models/HelpRequest.js";

export async function listMessages(req, res, next) {
  try {
    const request = await HelpRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: "Not found" });
    const uid = req.user.sub;
    const allowed =
      request.user.toString() === uid ||
      request.mechanic?.toString() === uid ||
      req.user.role === "admin";
    if (!allowed) return res.status(403).json({ message: "Forbidden" });

    const messages = await ChatMessage.find({ request: request._id })
      .sort({ createdAt: 1 })
      .lean();
    res.json(messages);
  } catch (e) {
    next(e);
  }
}

export async function postMessage(req, res, next) {
  try {
    const request = await HelpRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: "Not found" });
    const uid = req.user.sub;
    let role = req.user.role;
    if (role === "customer" && request.user.toString() !== uid) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (role === "mechanic" && request.mechanic?.toString() !== uid) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (role === "customer") role = "user";

    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: "text required" });
    }

    const msg = await ChatMessage.create({
      request: request._id,
      senderId: uid,
      senderRole: role === "admin" ? "user" : role,
      text: text.trim(),
    });

    const io = req.app.get("io");
    io.to(`request:${request._id}`).emit("chat:message", msg.toObject());

    res.status(201).json(msg);
  } catch (e) {
    next(e);
  }
}
