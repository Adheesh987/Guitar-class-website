// Supabase Edge Function "admin-reset": lets the teacher make a one-time password reset link for a student,
// without needing email. Only a logged-in admin (with two-step code, if they turned it on) can use it.
// The link is shown to the teacher to send privately (e.g. WhatsApp). It expires after one use or about an hour.
// Optional secret ALLOWED_ORIGINS: your site origin(s), comma separated. Defaults to the GitHub Pages site.
import { createClient } from "npm:@supabase/supabase-js@2";

const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "https://adheesh987.github.io").split(",").map((s) => s.trim()).filter(Boolean);
function cors(origin: string | null) {
  const h: Record<string, string> = { "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
  if (origin && allowed.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}
const json = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
  if (!origin || !allowed.includes(origin)) return json({ error: "Origin not allowed" }, 403, origin);

  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Please log in" }, 401, origin);
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const caller = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: who, error: we } = await caller.auth.getUser();
  if (we || !who?.user) return json({ error: "Please log in" }, 401, origin);
  // is_admin() runs with the caller's own token, so it also enforces the two-step code (aal2) rule.
  const { data: isAdmin, error: ae } = await caller.rpc("is_admin");
  if (ae || isAdmin !== true) return json({ error: "Admins only" }, 403, origin);

  let body: { user_id?: string; redirect?: string; action?: string } = {};
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400, origin); }
  if (!body.user_id || !UUID.test(body.user_id)) return json({ error: "Bad request" }, 400, origin);
  if (body.action === "mfa") {
    // Student lost their phone: remove their two-step login so they set it up again at next login.
    if (body.user_id === who.user.id) return json({ error: "You cannot reset your own two-step login here." }, 400, origin);
    const sa = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: fl, error: fe } = await sa.auth.admin.mfa.listFactors({ userId: body.user_id });
    if (fe) return json({ error: "Could not reset. Try again." }, 500, origin);
    for (const f of fl?.factors ?? []) await sa.auth.admin.mfa.deleteFactor({ userId: body.user_id, id: f.id });
    console.log(`two-step reset by ${who.user.id} for ${body.user_id}`);
    return json({ ok: true, removed: (fl?.factors ?? []).length }, 200, origin);
  }
  let redirectTo: string;
  try { const r = new URL(body.redirect ?? ""); if (!allowed.includes(r.origin)) throw 0; redirectTo = r.href; } catch { return json({ error: "Bad redirect" }, 400, origin); }

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: target, error: te } = await admin.auth.admin.getUserById(body.user_id);
  if (te || !target?.user?.email) return json({ error: "Student not found" }, 404, origin);
  const { data: link, error: le } = await admin.auth.admin.generateLink({ type: "recovery", email: target.user.email, options: { redirectTo } });
  const hashed = link?.properties?.hashed_token;
  if (le || !hashed) return json({ error: "Could not make a link. Try again." }, 500, origin);
  // Point at our own reset page. The code is only used when the student taps "Continue",
  // so chat-app link previews (WhatsApp etc.) cannot use it up first.
  const out = new URL(redirectTo); out.search = ""; out.hash = ""; out.searchParams.set("t", hashed);
  console.log(`reset link made by ${who.user.id} for ${body.user_id}`);
  return json({ link: out.href }, 200, origin);
});
