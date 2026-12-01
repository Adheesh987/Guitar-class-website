// Supabase Edge Function "chat": safe bridge between the website and the free Gemini API.
// The Gemini key stays secret here on the server; students never see it.
// Secrets to set (Supabase > Edge Functions > Secrets):
//   GEMINI_API_KEY   your key from Google AI Studio
//   GEMINI_MODEL     optional, defaults to gemini-flash-latest (copy the exact model id from AI Studio)
//   ALLOWED_ORIGINS  your site address(es), comma separated, e.g. https://adheesh-guitar-academy.pages.dev
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided automatically by Supabase.
import { createClient } from "npm:@supabase/supabase-js@2";

const HOURLY_LIMIT = 15;
const DAILY_LIMIT = 50;
const SYSTEM = `You are the friendly guitar helper for Adheesh Guitar Academy, a guitar school for children and teenagers.
Answer questions about guitar (electric, acoustic, classical), music theory from beginner to Grade 8, practising, songs, exams (RSL Rockschool, Trinity, ABRSM) and music production.
Rules:
- Use simple, kind, encouraging words a 10-year-old understands. Keep answers under 120 words.
- Only talk about music and learning. If asked about anything else, politely say you can only help with music, and suggest asking a parent or the teacher.
- Never ask for or repeat personal information (names, addresses, schools, phone numbers, social media).
- Do not write song lyrics or copy sheet music or TAB of copyrighted songs; describe the chords or technique instead.
- If you are not sure, say so and suggest asking Adheesh in class.
- Plain text only, no markdown.`;

const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
function cors(origin: string | null) {
  const h: Record<string, string> = { "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
  if (origin && allowed.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}
const json = (body: unknown, status: number, origin: string | null) => new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
  if (allowed.length && (!origin || !allowed.includes(origin))) return json({ error: "Origin not allowed" }, 403, origin);

  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Please log in" }, 401, origin);
  const url = Deno.env.get("SUPABASE_URL")!;
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: u, error: ue } = await userClient.auth.getUser();
  if (ue || !u?.user) return json({ error: "Please log in" }, 401, origin);
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Must be an active student and the teacher must have switched the AI on.
  const { data: prof } = await admin.from("profiles").select("approved,banned").eq("id", u.user.id).maybeSingle();
  if (!prof || !prof.approved || prof.banned) return json({ error: "Account not active" }, 403, origin);
  const { data: setting } = await admin.from("settings").select("value").eq("key", "ai_enabled").maybeSingle();
  if (setting?.value !== true) return json({ error: "AI helper is switched off" }, 403, origin);

  // Rate limits per student.
  const hourAgo = new Date(Date.now() - 3600e3).toISOString(), dayAgo = new Date(Date.now() - 864e5).toISOString();
  const [{ count: h }, { count: d }] = await Promise.all([
    admin.from("chat_usage").select("id", { count: "exact", head: true }).eq("user_id", u.user.id).gte("created_at", hourAgo),
    admin.from("chat_usage").select("id", { count: "exact", head: true }).eq("user_id", u.user.id).gte("created_at", dayAgo),
  ]);
  if ((h ?? 0) >= HOURLY_LIMIT || (d ?? 0) >= DAILY_LIMIT) return json({ error: "You have asked a lot of questions! Please try again later." }, 429, origin);

  let question = "";
  try { const b = await req.json(); question = String(b?.question ?? "").trim().slice(0, 300); } catch { /* ignore */ }
  if (question.length < 2) return json({ error: "Please type a question" }, 400, origin);

  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return json({ error: "AI not configured" }, 503, origin);
  const model = Deno.env.get("GEMINI_MODEL") || "gemini-flash-latest";
  await admin.from("chat_usage").insert({ user_id: u.user.id });

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: question }] }],
        generationConfig: { maxOutputTokens: 400, temperature: 0.4 },
        safetySettings: ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH", "HARM_CATEGORY_SEXUALLY_EXPLICIT", "HARM_CATEGORY_DANGEROUS_CONTENT"].map((category) => ({ category, threshold: "BLOCK_LOW_AND_ABOVE" })),
      }),
    });
    if (!r.ok) return json({ error: "AI unavailable" }, 502, origin);
    const out = await r.json();
    const answer = (out?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("").trim().slice(0, 1500);
    if (!answer) return json({ error: "No answer" }, 502, origin);
    return json({ answer }, 200, origin);
  } catch {
    return json({ error: "AI unavailable" }, 502, origin);
  }
});
