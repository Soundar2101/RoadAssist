import jwt from "jsonwebtoken";
import ChatMessage from "../models/ChatMessage.js";
import HelpRequest from "../models/HelpRequest.js";

export function initSocketIO(io) {
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.query?.token ||
        "";
      if (!token) {
        return next(new Error("Authentication required"));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.sub;
      socket.role = decoded.role;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const uid = socket.userId;
    const role = socket.role;

    if (role === "customer") {
      socket.join(`user:${uid}`);
    } else if (role === "mechanic") {
      socket.join(`mechanic:${uid}`);
    } else if (role === "admin") {
      socket.join("admin");
    }

    socket.on("request:join", async (requestId, cb) => {
      try {
        if (!requestId) return cb?.({ ok: false });
        const reqDoc = await HelpRequest.findById(requestId);
        if (!reqDoc) return cb?.({ ok: false });
        const ok =
          reqDoc.user.toString() === uid ||
          reqDoc.mechanic?.toString() === uid ||
          role === "admin";
        if (!ok) return cb?.({ ok: false });
        socket.join(`request:${requestId}`);
        cb?.({ ok: true });
      } catch {
        cb?.({ ok: false });
      }
    });

    socket.on(
      "chat:send",
      async ({ requestId, text }, cb) => {
        try {
          if (!requestId || !text?.trim()) {
            return cb?.({ ok: false, error: "Invalid" });
          }
          const reqDoc = await HelpRequest.findById(requestId);
          if (!reqDoc) return cb?.({ ok: false });

          let senderRole = role === "mechanic" ? "mechanic" : "user";
          if (role === "customer") {
            if (reqDoc.user.toString() !== uid) {
              return cb?.({ ok: false, error: "Forbidden" });
            }
            senderRole = "user";
          } else if (role === "mechanic") {
            if (reqDoc.mechanic?.toString() !== uid) {
              return cb?.({ ok: false, error: "Forbidden" });
            }
          } else {
            return cb?.({ ok: false, error: "Forbidden" });
          }

          const msg = await ChatMessage.create({
            request: requestId,
            senderId: uid,
            senderRole,
            text: text.trim(),
          });

          const payload = msg.toObject();
          io.to(`request:${requestId}`).emit("chat:message", payload);
          cb?.({ ok: true, message: payload });
        } catch (e) {
          cb?.({ ok: false, error: e.message });
        }
      }
    );

    socket.on("disconnect", () => {});
  });
}
