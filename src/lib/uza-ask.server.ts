import { getStations } from "./uza-store.server";

// The assistant runs on Lovable AI (server-side only). If an ANTHROPIC_API_KEY
// is present in the deployment environment it is used instead; otherwise a
// keyword fallback keeps the page working with no AI at all.

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";

const SYSTEM_PROMPT =
  "You are the UZA Mobility assistant for Rwanda's EV charging and battery value chain. " +
  "Answer only from the station data given to you. Be brief, concrete and practical: name stations, " +
  "districts, connector/bay availability, tariffs and status. If nothing matches, say so and suggest " +
  "the closest alternatives. Never invent stations or prices.";

type ChatResponse = {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string };
};

export async function answerQuestion(question: string) {
  const stations = getStations();
  const context = "Station data (JSON): " + JSON.stringify(stations);

  const anthropicKey = process.env["ANTHROPIC_API_KEY"];
  if (anthropicKey) {
    const answer = await askAnthropic(anthropicKey, context, question);
    if (answer) return { answer, mode: "claude" };
  }

  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (lovableKey) {
    try {
      const res = await fetch(GATEWAY_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "Lovable-API-Key": lovableKey,
        },
        body: JSON.stringify({
          model: "openai/gpt-5.6-sol",
          reasoning_effort: "none",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: context + "\n\nQuestion: " + question },
          ],
        }),
      });

      if (res.status === 429) {
        return { answer: "The assistant is rate limited right now — try again in a moment.", mode: "error" };
      }
      if (res.status === 402) {
        return { answer: "AI credits are exhausted for this workspace. Top up to re-enable the assistant.", mode: "error" };
      }

      const data = (await res.json()) as ChatResponse;
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) return { answer: text, mode: "ai" };
      if (data.error?.message) {
        return { answer: "Assistant error: " + data.error.message, mode: "error" };
      }
    } catch {
      // fall through to the rule-based fallback below
    }
  }

  return { answer: keywordAnswer(question, stations), mode: "fallback" };
}

async function askAnthropic(apiKey: string, context: string, question: string) {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5",
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: context + "\n\nQuestion: " + question }],
      }),
    });
    const data = (await res.json()) as { content?: { text?: string }[] };
    return data.content?.[0]?.text?.trim();
  } catch {
    return undefined;
  }
}

function keywordAnswer(question: string, stations: ReturnType<typeof getStations>) {
  const q = (question || "").toLowerCase();
  const match = stations.filter(
    (s) =>
      q.includes(s.name.toLowerCase()) ||
      q.includes(s.district.toLowerCase()) ||
      q.includes(s.type.toLowerCase()),
  );
  const pool = match.length ? match : stations;
  const available = pool.filter((s) => s.status === "available");

  return available.length
    ? "Available now: " +
        available.map((s) => s.name + " (" + s.id + ", " + s.bays + ")").join("; ") +
        "."
    : "Nothing free in that match right now. Closest options: " +
        pool.map((s) => s.name + " — " + s.status).join("; ") +
        ".";
}
