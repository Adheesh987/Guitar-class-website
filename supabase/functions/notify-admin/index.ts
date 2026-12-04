// Supabase Edge Function "notify-admin": tells the teacher by email when a new student has registered
// (and finished two-step login, if that is switched on), so they can press Accept. Runs once per student (safe to call many times).
// Email setup (Supabase > Edge Functions > Secrets), either:
//   RESEND_API_KEY  (resend.com; can email your own address without a domain), or
//   GMAIL_USER + GMAIL_APP_PASSWORD  (a Google "App password", never your normal password).
// Optional: SITE_URL (default https://adheesh987.github.io/Guitar-class-website/), ALLOWED_ORIGINS.
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.16";

const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "https://adheesh987.github.io").split(",").map((s) => s.trim()).filter(Boolean);
const SITE = (Deno.env.get("SITE_URL") ?? "https://adheesh987.github.io/Guitar-class-website/").replace(/\/?$/, "/");
const cors = (o: string | null) => ({ "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", ...(o && allowed.includes(o) ? { "Access-Control-Allow-Origin": o } : {}) });
const json = (b: unknown, s: number, o: string | null) => new Response(JSON.stringify(b), { status: s, headers: { ...cors(o), "Content-Type": "application/json", "Cache-Control": "no-store" } });
const esc = (t: string) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const GRADES: Record<string, string> = { debut: "Debut", g1: "Grade 1", g2: "Grade 2", g3: "Grade 3", g4: "Grade 4", g5: "Grade 5", g6: "Grade 6", g7: "Grade 7", g8: "Grade 8" };

async function sendMail(to: string[], subject: string, html: string, text: string): Promise<string> {
  const resend = Deno.env.get("RESEND_API_KEY");
  if (resend) {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: Deno.env.get("MAIL_FROM") ?? "Guitar Academy <onboarding@resend.dev>", to, subject, html, text }) });
    if (!r.ok) throw new Error("Resend " + r.status);
    return "resend";
  }
  const user = Deno.env.get("GMAIL_USER"), pass = Deno.env.get("GMAIL_APP_PASSWORD");
  if (user && pass) {
    const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass: pass.replace(/\s+/g, "") } });
    await t.sendMail({ from: `"Guitar Academy" <${user}>`, to: to.join(","), subject, html, text });
    return "gmail";
  }
  return "";
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
  if (!origin || !allowed.includes(origin)) return json({ error: "Origin not allowed" }, 403, origin);
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Please log in" }, 401, origin);

  const url = Deno.env.get("SUPABASE_URL")!;
  const caller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: who, error: we } = await caller.auth.getUser();
  if (we || !who?.user) return json({ error: "Please log in" }, 401, origin);
  // Only after the student has finished two-step login (their token is "aal2").
  let aal = "";
  try { aal = JSON.parse(atob(auth.slice(7).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).aal ?? ""; } catch { /* ignore */ }
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: tsRow } = await admin.from("settings").select("value").eq("key", "require_twostep").maybeSingle();
  if (tsRow && tsRow.value === true && aal !== "aal2") return json({ ok: false, reason: "two-step login first" }, 200, origin);
  // Claim the "teacher told" marker atomically so the email goes out once per student.
  const { data: claimed } = await admin.from("profiles").update({ notified_at: new Date().toISOString() })
    .eq("id", who.user.id).eq("approved", false).eq("banned", false).is("notified_at", null).select("display_name, grade").maybeSingle();
  if (!claimed) return json({ ok: true, already: true }, 200, origin);

  const { data: admins } = await admin.from("profiles").select("id").eq("role", "admin").eq("banned", false);
  const emails: string[] = [];
  for (const a of admins ?? []) { const { data } = await admin.auth.admin.getUserById(a.id); if (data?.user?.email) emails.push(data.user.email); }
  if (!emails.length) return json({ ok: true, sent: false }, 200, origin);

  const name = claimed.display_name || "A new student", grade = GRADES[claimed.grade] ?? claimed.grade, link = SITE + "admin.html#approve";
  const subject = `New student waiting: ${name}`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px"><h2 style="color:#f26b1d">🎸 ${esc(name)} wants to join</h2>
    <p><b>Name:</b> ${esc(name)}<br><b>Email:</b> ${esc(who.user.email ?? "")}<br><b>Grade:</b> ${esc(grade)}</p>
    <p>Only accept people you know.</p><p><a href="${link}" style="display:inline-block;background:#f26b1d;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold">Review and Accept</a></p>
    <p style="color:#777;font-size:12px">You will be asked to log in with your two-step code first.</p></div>`;
  const text = `${name} (${who.user.email}, ${grade}) wants to join Guitar Academy. Review and accept: ${link}`;
  try {
    const via = await sendMail(emails, subject, html, text);
    if (!via) { await admin.from("profiles").update({ notified_at: null }).eq("id", who.user.id); return json({ ok: true, sent: false, reason: "email not set up" }, 200, origin); }
    return json({ ok: true, sent: true }, 200, origin);
  } catch (e) {
    console.error("mail failed", String(e));
    await admin.from("profiles").update({ notified_at: null }).eq("id", who.user.id);
    return json({ ok: false, sent: false }, 200, origin);
  }
});
