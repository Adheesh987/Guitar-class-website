/* Starts the learning app: checks login, loads saved progress, then loads the lessons. */
(async () => {
const { sb, $, header, footer, announcement, requireUser, toast } = window.AGA;
const p = await requireUser();
header('app', p);
await announcement();

// Load this student's saved stars into the lesson packages (the database is the source of truth).
try {
  const { data } = await sb.from('progress').select('key,stars').eq('user_id', p.id);
  const prog = {}; (data || []).forEach(r => prog[r.key] = r.stars);
  localStorage.setItem('gth-prog', JSON.stringify(prog));
} catch (e) {}

// Called by lessons, grade checks, tests and practice stations when a student finishes something.
let lastToast = 0;
window.GTH = {
  async result(kind, ref, score, max, stars) {
    score = Math.max(0, Math.round(+score || 0)); max = Math.max(1, Math.min(200, Math.round(+max || 1))); score = Math.min(score, max);
    const r1 = await sb.from('results').insert({ kind, ref: String(ref).slice(0, 80), score, max_score: max });
    if (stars != null && /^[a-z0-9-]{3,30}$/.test(ref)) await sb.from('progress').upsert({ user_id: p.id, key: ref, stars: Math.max(0, Math.min(3, stars)), updated_at: new Date().toISOString() });
    if (!r1.error && Date.now() - lastToast > 4000) { lastToast = Date.now(); toast('Saved to your account ✔'); }
  }
};

$('#hello').textContent = 'Let’s play, ' + p.display_name + '!';
$('#hubRoot').hidden = false;

// Load the lesson scripts in order.
const files = document.currentScript ? document.currentScript.dataset.hub : document.querySelector('script[data-hub]').dataset.hub;
for (const f of files.split(',')) {
  await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/hub/' + f; s.async = false; s.onload = res; s.onerror = rej; document.body.appendChild(s); });
}
footer();
if (window.AGA_CHAT) AGA_CHAT.mount(p);
})();
