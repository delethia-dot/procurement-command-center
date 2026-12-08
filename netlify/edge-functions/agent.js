// Runs one agent, prompt, test or report. Streams Claude's answer back to the page.
// Needs these environment variables in Netlify (Functions scope):
//   ANTHROPIC_API_KEY  your Claude API key
//   ACCESS_CODE        the code participants type into the page
//   ANTHROPIC_MODEL    optional, defaults to claude-sonnet-5-5
import { buildRequest } from "../../public/agents.js";

const json = (obj, status) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Use POST." }, 405);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Send JSON." }, 400);
  }

  const expected = Netlify.env.get("ACCESS_CODE");
  if (!expected || typeof body.code !== "string" || body.code.trim() !== expected) {
    return json({ error: "That access code did not match." }, 401);
  }

  // The page checks the access code as soon as it is entered, before anything runs.
  if (body.kind === "check") return json({ ok: true }, 200);
  const key = Netlify.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "The server is missing its API key." }, 500);

  // Every instruction comes from agents.js on the server. The page only names what to run.
  const built = buildRequest(body);
  if (!built) return json({ error: "Unknown request." }, 400);

  const payload = {
    model: Netlify.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5",
    // The model thinks before it writes, and that thinking counts toward this limit.
    // The limit is a ceiling, not a spend: only the tokens used are billed.
    max_tokens: 16000,
    stream: true,
    system: built.system,
    messages: [{ role: "user", content: built.user }],
  };
  if (built.search) {
    payload.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }];
  }

  // Optional: set ANTHROPIC_THINKING to "off" in Netlify for faster, shorter runs.
  const thinkingOff = (Netlify.env.get("ANTHROPIC_THINKING") || "").toLowerCase() === "off";
  if (thinkingOff) payload.thinking = { type: "disabled" };
  const send = (p) => fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify(p),
  });
  let upstream = await send(payload);
  // If the model does not accept the thinking setting, run once more without it.
  if (upstream.status === 400 && thinkingOff) { delete payload.thinking; upstream = await send(payload); }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    console.log("Claude API error", upstream.status, detail.slice(0, 500));
    const busy = upstream.status === 429 || upstream.status === 529;
    return json({ error: busy ? "The agents are busy right now. Wait a few seconds and run it again." : "The agent could not start. Run it again." }, busy ? 429 : 502);
  }

  return new Response(upstream.body, {
    headers: { "content-type": "text/event-stream", "cache-control": "no-cache" },
  });
};

export const config = { path: "/api/agent" };
