import { assistWithIssue } from "../utils/openai.js";

export async function chatAssist(req, res, next) {
  try {
    const { message, language } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ message: "message required" });
    }
    const reply = await assistWithIssue(message.trim(), language || "en");
    res.json({ reply });
  } catch (e) {
    next(e);
  }
}
