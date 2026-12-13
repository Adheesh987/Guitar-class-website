// Supabase Edge Function "push-send": sends phone/desktop notifications (Web Push).
// Called by the database (trigger on public.notifications) with a private hook key,
// or by a logged-in user with {test:true} to send themselves a test notification.
// VAPID keys are generated here once and kept in the private schema. Nothing secret lives in GitHub.
import { createClient } from "npm:@supabase/supabase-js@2";
import { generateVapid, sendPush } from "./webpush.ts";

const SITE = (Deno.env.get("SITE_URL") ?? "https://adheesh987.github.io/Guitar-class-website/").replace(/\/?$/, "/");
const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "https://adheesh987.github.io").split(",").map((s) => s.trim()).filter(Boolean);
const cors = (o: string | null) => ({ "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", ...(o && allowed.includes(o) ? { "Access-Control-Allow-Origin": o } : {}) });
const json = (b: unknown, s: number, o: string | null = null) => new Response(JSON.stringify(b), { status: s, headers: { ...cors(o), "Content-Type": "application/json", "Cache-Control": "no-store" } });
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cfg = async (k: string) => (await admin.rpc("push_cfg", { k })).data as string | null;

async function vapid() {
  let pub = await cfg("vapid_public"), priv = await cfg("vapid_private");
  if (!pub || !priv) { const v = await generateVapid(); await admin.rpc("push_store_keys", { pub: v.publicKey, priv: v.privateJwk }); pub = await cfg("vapid_public"); priv = await cfg("vapid_private"); }
  return { publicKey: pub!, privateJwk: priv!, subject: (await cfg("vapid_subject")) ?? "mailto:noreply@adheesh-guitar-academy.app" };
}

async function pushIds(ids: number[]) {
  const { data: notes } = await admin.from("notifications").select("id,user_id,title,body,url,kind").in("id", ids.slice(0, 500)).is("pushed_at", null);
  if (!notes?.length) return { sent: 0 };
  const users = [...new Set(notes.map((n) => n.user_id))];
  const { data: subs } = await admin.from("push_subs").select("id,user_id,endpoint,p256dh,auth").in("user_id", users);
  if (!subs?.length) { await admin.from("notifications").update({ pushed_at: new Date().toISOString() }).in("id", notes.map((n) => n.id)); return { sent: 0, nosubs: true }; }
  const v = await vapid(); let sent = 0; const dead = new Set<number>();
  const jobs: Promise<void>[] = [];
  for (const n of notes) for (const s of subs.filter((x) => x.user_id === n.user_id)) {
    const payload = JSON.stringify({ id: n.id, title: n.title, body: n.body, url: SITE + (n.url || "app.html"), tag: n.kind + "-" + n.id });
    jobs.push(sendPush(s, payload, v).then((st) => { if (st >= 200 && st < 300) sent++; else if (st === 404 || st === 410) dead.add(s.id); else console.log("push status", st); }).catch((e) => console.log("push err", String(e))));
  }
  await Promise.all(jobs);
  if (dead.size) await admin.from("push_subs").delete().in("id", [...dead]);
  await admin.from("notifications").update({ pushed_at: new Date().toISOString() }).in("id", notes.map((n) => n.id));
  return { sent, removed: dead.size };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
  let body: Record<string, unknown> = {}; try { body = await req.json(); } catch { /* empty */ }
  // From the database trigger
  const hook = req.headers.get("x-hook-key");
  if (hook) {
    const k = await cfg("hook_key"); if (!k || hook !== k) return json({ error: "bad key" }, 403);
    const ids = Array.isArray(body.ids) ? (body.ids as unknown[]).map(Number).filter(Number.isFinite) : [];
    return json(await pushIds(ids), 200);
  }
  // From the website: create keys once, or send a test to myself
  if (body.setup) { const v = await vapid(); return json({ publicKey: v.publicKey }, 200, origin); }
  if (body.test) {
    if (!origin || !allowed.includes(origin)) return json({ error: "Origin not allowed" }, 403, origin);
    const auth = req.headers.get("Authorization") ?? ""; if (!auth.startsWith("Bearer ")) return json({ error: "Please log in" }, 401, origin);
    const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: who } = await caller.auth.getUser(); if (!who?.user) return json({ error: "Please log in" }, 401, origin);
    const { data: recent } = await admin.from("notifications").select("id").eq("user_id", who.user.id).eq("kind", "test").gte("created_at", new Date(Date.now() - 60000).toISOString());
    if (recent?.length) return json({ error: "Please wait a minute before another test." }, 429, origin);
    await admin.from("notifications").insert({ user_id: who.user.id, kind: "test", title: "🔔 Notifications are on!", body: "This is how homework and class news will reach you.", url: "app.html" });
    return json({ ok: true }, 200, origin);
  }
  return json({ error: "Nothing to do" }, 400, origin);
});
