import OpenAI from "openai";

let client = null;

function getClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

export async function assistWithIssue(userMessage, language = "en") {
  const c = getClient();
  if (!c) {
    return fallbackResponse(userMessage);
  }
  try {
    const completion = await c.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are RoadAssist, a roadside assistance advisor. Reply in ${language === "es" ? "Spanish" : "English"}.
Always structure your answer with these sections clearly labeled:
1) Problem diagnosis (brief)
2) Estimated repair cost range (USD, rough)
3) Typical travel/service charges (USD)
4) Basic troubleshooting or safety tips
Keep answers concise and practical.`,
        },
        { role: "user", content: userMessage },
      ],
      max_tokens: 600,
      temperature: 0.4,
    });
    return completion.choices[0]?.message?.content?.trim() || fallbackResponse(userMessage);
  } catch (e) {
    console.error("OpenAI error:", e.message);
    return fallbackResponse(userMessage);
  }
}

function fallbackResponse(userMessage) {
  return `**Problem diagnosis**
Based on "${userMessage.slice(0, 200)}", common causes include a flat tire, low fuel, battery drain, or engine fault—describe symptoms (sounds, lights) for a tighter guess.

**Estimated repair cost range**
Typical on-site fixes: tire $40–120, jump-start $50–100, fuel delivery $30–80, towing $75–150+.

**Travel / service charges**
Many providers charge a base dispatch fee ($35–80) plus $2–4 per km depending on region.

**Basic troubleshooting**
Ensure hazard lights are on; move to a safe spot if possible; do not open a hot radiator; for a suspected flat, use the spare only if trained and safe.

*(Configure OPENAI_API_KEY for AI-powered answers.)*`;
}
