import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_PROMPT_LENGTH = 4000;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;

// Demo-only in-memory limiter. Use Redis/database-backed limiting in production.
const buckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(ip: string) {
  const now = Date.now();
  const current = buckets.get(ip);
  if (!current || current.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_REQUESTS_PER_WINDOW) return false;
  current.count += 1;
  return true;
}

function extractOutputText(payload: any): string {
  if (typeof payload?.output_text === "string") return payload.output_text;
  const chunks: string[] = [];
  for (const item of payload?.output ?? []) {
    for (const content of item?.content ?? []) {
      if (content?.type === "output_text" && typeof content.text === "string") chunks.push(content.text);
    }
  }
  return chunks.join("\n");
}

function cleanHtml(input: unknown): string {
  if (typeof input !== "string") throw new Error("The AI did not return HTML.");
  let html = input.trim();
  html = html.replace(/^```(?:html)?\s*/i, "").replace(/\s*```$/, "");
  if (!/^<!doctype html/i.test(html) && !/^<html/i.test(html)) {
    throw new Error("The AI response was not a complete HTML document. Please try again.");
  }
  if (html.length > 700_000) throw new Error("Generated project is too large. Try a smaller prompt.");
  return html;
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!rateLimit(ip)) {
      return NextResponse.json({ error: "Too many generations. Please wait a minute and try again." }, { status: 429 });
    }

    const body = await request.json();
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    if (prompt.length < 12 || prompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json({ error: "Enter a description between 12 and 4,000 characters." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "AI is not configured yet. Add OPENAI_API_KEY to apps/web/.env.local and restart the server." }, { status: 503 });

    const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
    const systemPrompt = `You are the code-generation engine for Software Studio AI. Create a polished, responsive, self-contained front-end prototype from the user's requirements.
Return ONLY a valid JSON object with exactly these fields:
{"projectName":"short name","description":"one-sentence description","html":"complete HTML document"}
Requirements for html:
- Return a complete <!doctype html> document with embedded CSS and JavaScript; no external libraries, fonts, images, or network requests.
- Build a functional, attractive, accessible responsive user interface relevant to the requested software.
- Include realistic sample data, working navigation/tabs/forms/search/filter interactions where appropriate.
- Use semantic HTML, clear labels, keyboard-friendly controls, and mobile responsive layout.
- Do not include real authentication, payment collection, sensitive data handling, or claims of secure backend functionality. Use clearly labelled demo interactions only.
- Never ask for, expose, or hardcode secrets, API keys, credentials, or personal data.
- Do not include code that attempts to escape the preview sandbox, access the parent window, or navigate the top frame.
- Keep the generated document self-contained and reasonably compact (ideally under 80 KB).
- The application is a prototype, not a production service.`;

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        input: [
          { role: "system", content: [{ type: "input_text", text: systemPrompt }] },
          { role: "user", content: [{ type: "input_text", text: `Create this software prototype:\n${prompt}` }] }
        ],
        text: { format: { type: "json_object" } },
        max_output_tokens: 12000
      }),
      signal: AbortSignal.timeout(90_000)
    });

    const result = await upstream.json();
    if (!upstream.ok) {
      const message = result?.error?.message || "The AI provider returned an error.";
      return NextResponse.json({ error: message }, { status: upstream.status === 429 ? 429 : 502 });
    }

    const output = extractOutputText(result);
    if (!output) return NextResponse.json({ error: "The AI returned an empty response. Please retry." }, { status: 502 });

    let parsed: any;
    try { parsed = JSON.parse(output); }
    catch { return NextResponse.json({ error: "The AI response could not be parsed. Please retry." }, { status: 502 }); }

    const html = cleanHtml(parsed.html);
    const projectName = typeof parsed.projectName === "string" ? parsed.projectName.slice(0, 80) : "My Software Project";
    const description = typeof parsed.description === "string" ? parsed.description.slice(0, 300) : "Generated front-end prototype.";
    return NextResponse.json({ projectName, description, html, model });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    const timeout = message.toLowerCase().includes("timeout");
    return NextResponse.json({ error: timeout ? "Generation took too long. Try a shorter prompt." : "Unable to generate the project. Please try again." }, { status: timeout ? 504 : 500 });
  }
}
