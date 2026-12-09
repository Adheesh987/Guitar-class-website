/* Starts the learning app: checks login, loads saved progress and the teacher's content, shows My tasks, then loads the lessons. */
(async () => {
const { sb, $, esc, fmtDate, header, footer, announcement, requireUser, toast, settings, gradeName } = window.AGA;
const p = await requireUser();
header('app', p);
await announcement();
const S = await settings();
const GR = ['debut', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'];

// Saved stars for the lesson packages (the database is the source of truth).
try { const { data } = await sb.from('progress').select('key,stars').eq('user_id', p.id); const prog = {}; (data || []).forEach(r => prog[r.key] = r.stars); localStorage.setItem('gth-prog', JSON.stringify(prog)); } catch (e) {}

// The teacher's own questions, notes, game choices and videos, merged into the lessons.
const C = window.GTH_CONTENT = { settings: { note_names: ['us', 'uk', 'both'].includes(S.note_names) ? S.note_names : 'us', note_names_locked: S.note_names_lock === true ? S.note_names : null }, questions: [], hidden: [], notes: {}, pkgGame: {}, videos: [], songVideos: {} };
try {
  const [q, c, v] = await Promise.all([
    sb.from('questions').select('id,grade,topic,pkg,question,answer,wrongs,explanation,image_url').eq('active', true).limit(2000),
    sb.from('content').select('key,value').limit(1000),
    sb.from('videos').select('*').order('created_at', { ascending: false }).limit(1000)]);
  C.questions = (q.data || []).map(r => ({ id: r.id, grade: r.grade, pkg: r.pkg, topic: r.topic, item: [r.question, r.answer, (r.wrongs || []).join('|'), r.explanation || '', r.image_url ? ['url', r.image_url] : null] }));
  (c.data || []).forEach(r => { if (r.key === 'hidden' && Array.isArray(r.value)) C.hidden = r.value; else if (r.key.startsWith('note:') && typeof r.value === 'string') C.notes[r.key.slice(5)] = r.value; else if (r.key.startsWith('game:') && r.value && r.value.type) C.pkgGame[r.key.slice(5)] = r.value; });
  (v.data || []).forEach(r => { if (r.song_key) C.songVideos[r.song_key] = r.url; else C.videos.push({ title: r.title, url: r.url, board: r.board, type: r.gtype, grade: r.grade ? GR.indexOf(r.grade) : null, pkg: r.pkg, note: r.note }); });
} catch (e) { console.warn('content', e); }

// Saving: lessons, tests, practice and games call these.
let lastToast = 0;
const save = async row => { const r = await sb.from('results').insert(row); if (!r.error && Date.now() - lastToast > 4000) { lastToast = Date.now(); toast('Saved to your account ✔'); } return r; };
window.GTH = {
  async result(kind, ref, score, max, stars) {
    score = Math.max(0, Math.round(+score || 0)); max = Math.max(1, Math.min(200, Math.round(+max || 1))); score = Math.min(score, max);
    await save({ kind, ref: String(ref).slice(0, 80), score, max_score: max });
    if (stars != null && /^[a-z0-9-]{3,30}$/.test(ref)) await sb.from('progress').upsert({ user_id: p.id, key: ref, stars: Math.max(0, Math.min(3, stars)), updated_at: new Date().toISOString() });
  },
  // songs a student is learning: 1 learning, 2 can play it, 3 mastered, 0 = remove
  async song(slug, stars) { const key = ('song-' + slug).slice(0, 30).replace(/-+$/, ''); if (!/^[a-z0-9-]{3,30}$/.test(key)) return; if (!stars) { await sb.from('progress').delete().eq('user_id', p.id).eq('key', key); return; } await sb.from('progress').upsert({ user_id: p.id, key, stars: Math.max(1, Math.min(3, stars)), updated_at: new Date().toISOString() }); },
  async game(name, stars, score, assignment) { if (assignment) return; await save({ kind: 'game', ref: String(name).slice(0, 80), score: Math.max(0, Math.min(3, stars | 0)), max_score: 3 }); },
};

// Looper recordings: MP3 files in the private "recordings" bucket, details in the recordings table.
if (window.GAMIFY && p.role !== 'admin') GAMIFY.startPracticeTimer(sb);
window.GTH.grade = p.role === 'admin' ? null : (p.grade || 'debut');
window.GTH.recordings = { where: 'your account',
  async list() { const { data, error } = await sb.from('recordings').select('id,title,bpm,beats,bars,seconds,bytes,tracks,teacher_note,created_at,updated_at').eq('user_id', p.id).order('updated_at', { ascending: false }).limit(200); if (error) throw error; return data || []; },
  async save(r) { const path = `${p.id}/${r.id}.mp3`; const up = await sb.storage.from('recordings').upload(path, r.blob, { upsert: true, contentType: 'audio/mpeg', cacheControl: '0' }); if (up.error) throw up.error;
    const row = { id: r.id, user_id: p.id, title: String(r.title || 'My loop').slice(0, 80), path, bpm: r.bpm, beats: r.beats, bars: r.bars, seconds: r.seconds, bytes: r.bytes, tracks: r.tracks };
    const { error } = await sb.from('recordings').upsert(row); if (error) { if (!r.existed) await sb.storage.from('recordings').remove([path]); throw error; } return r.id; },
  async blob(id) { const { data: row, error } = await sb.from('recordings').select('path').eq('id', id).maybeSingle(); if (error || !row) throw error || new Error('Recording not found'); const { data, error: e2 } = await sb.storage.from('recordings').download(row.path); if (e2) throw e2; return data; },
  async rename(id, title) { const { error } = await sb.from('recordings').update({ title: String(title).slice(0, 80) }).eq('id', id); if (error) throw error; },
  async remove(id) { const { data: row } = await sb.from('recordings').select('path').eq('id', id).maybeSingle(); if (row) await sb.storage.from('recordings').remove([row.path]); const { error } = await sb.from('recordings').delete().eq('id', id); if (error) throw error; },
};

$('#hello').textContent = 'Let’s play, ' + p.display_name + '!';
$('#hubRoot').hidden = false;

// Load the lesson scripts in order.
const files = document.currentScript ? document.currentScript.dataset.hub : document.querySelector('script[data-hub]').dataset.hub;
for (const f of files.split(',')) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'hub/' + f; s.async = false; s.onload = res; s.onerror = rej; document.body.appendChild(s); });
footer();
if (window.AGA_CHAT) AGA_CHAT.mount(p);

/* ---------- My tasks ---------- */
const H = window.GAMES && window.H_HUB;
const box = $('#tasksBox');
const KIND = { quiz: ['📝', 'Quiz'], game: ['🎮', 'Game'], video: ['🎬', 'Video'], package: ['🎁', 'Lesson'], task: ['✅', 'Task'] };
const LS = () => (typeof LESSONS !== 'undefined' ? LESSONS : {});
function builtIn(id) { const x = /^x-(debut|g[1-8])-(\d+)$/.exec(id); if (x) return ((window.QBANK || {})[x[1]] || [])[+x[2]] || null; const m = /^(debut|g[1-8])-(\d+)-(\d+)$/.exec(id); if (!m) return null; const l = (LS()[m[1]] || [])[+m[2] - 1]; return l && l.q[+m[3]] || null; }
async function quizItems(quizId) { const { data: qz } = await sb.from('quizzes').select('*').eq('id', quizId).maybeSingle(); if (!qz) return { title: 'Quiz', items: [] };
  const out = []; (qz.items || []).forEach(it => { if (it.b) { const q = builtIn(it.b); q && out.push(q); } else if (it.c != null) { const q = C.questions.find(x => x.id === +it.c); q && out.push(q.item); } else if (it.g && window.GAMES) { for (let i = 0; i < Math.min(20, +it.n || 1); i++) { const g = GAMES.genQ(it.g, it.lvl ?? 1); out.push([g.q, g.a, g.o.join('|'), g.e, g.img && g.img[0] === 'sym1' ? ['symg', g.img[1]] : g.img && g.img[0] === 'rh' ? ['rhg', g.img[1]] : g.img]); } } });
  return { title: qz.title, desc: qz.description, items: qz.shuffle ? out.sort(() => Math.random() - .5) : out }; }
function modal(title, inner) { const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.innerHTML = `<div class="modal wide" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(title)}</h2><button class="btn sm g" data-close>✕ Close</button></div><div class="mbody"></div></div>`; bg.querySelector('.mbody').innerHTML = inner || ''; document.body.appendChild(bg); const close = () => { const g = bg.querySelector('.game'); g && g._stop && g._stop(); bg.remove(); }; bg.onclick = e => { if (e.target === bg || e.target.closest('[data-close]')) close(); }; return { el: bg.querySelector('.mbody'), close }; }
const ytId = u => { const m = String(u).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{11})/); return m ? m[1] : null; };
async function finish(a, score, max) { await save({ kind: 'assignment', ref: 'a:' + a.id, score: Math.max(0, Math.min(max, Math.round(score))), max_score: Math.max(1, max) }); done.add(a.id); drawTasks(); }
async function openTask(a) {
  const r = a.ref || {};
  const inline = it => (it || []).map(x => x && x.b ? builtIn(x.b) : null).filter(Boolean);
  if (a.kind === 'quiz') { const z = r.items ? { title: a.title, items: inline(r.items) } : await quizItems(r.quiz); const m = modal(a.title || z.title); if (!z.items.length) { m.el.innerHTML = '<p>This quiz has no questions yet.</p>'; return; } if (a.note) m.el.insertAdjacentHTML('beforebegin', `<p class="note">${esc(a.note)}</p>`); GAMES.quiz(m.el, z.items, (s, t) => finish(a, s, t), window.H_HUB); return; }
  if (a.kind === 'game') { let qs; if (r.items) qs = inline(r.items); else if (r.quiz) qs = (await quizItems(r.quiz)).items; const m = modal(a.title); GAMES.play(m.el, r.type || 'quickfire', { level: GR.indexOf(r.level || p.grade) < 0 ? 1 : GR.indexOf(r.level || p.grade), qs, only: qs && qs.length >= 3 ? 1 : 0, pool: r.pool || undefined, assignment: a.id, label: 'Task' }, res => finish(a, res.stars, 3), window.H_HUB); const go = m.el.querySelector('.gm-go'); go && go.click(); return; }
  if (a.kind === 'video') { const id = ytId(r.url || ''); const m = modal(a.title, `${a.note ? `<p>${esc(a.note)}</p>` : ''}${id ? `<div class="vid-frame"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : ''}<p><a href="${esc(/^https:\/\//.test(r.url || '') ? r.url : '#')}" target="_blank" rel="noopener">Open the video ↗</a></p><button class="btn" data-done>✔ I watched it</button>`); m.el.querySelector('[data-done]').onclick = () => { finish(a, 1, 1); m.close(); toast('Nice work!'); }; return; }
  if (a.kind === 'package') { const m = modal(a.title, `${a.note ? `<p>${esc(a.note)}</p>` : ''}<p>Open the lesson, work through it and do the quiz.</p><div class="row"><a class="btn" href="#course-${esc(r.pkg || '')}" data-go>🎁 Open the lesson</a><button class="btn g" data-done>✔ Mark as done</button></div>`); m.el.querySelector('[data-go]').onclick = () => m.close(); m.el.querySelector('[data-done]').onclick = () => { finish(a, 1, 1); m.close(); }; return; }
  if (r.upload) { const m = modal(a.title, `${a.note ? `<p style="white-space:pre-wrap">${esc(a.note)}</p>` : ''}<p>Record yourself (or take a photo or scan of written work) and send it to ${esc(AGA.C.TEACHER_NAME || 'your teacher')}.</p><a class="btn" href="homework.html?task=${a.id}">📤 Send my homework</a>`); return; }
  const m = modal(a.title, `<p style="white-space:pre-wrap">${esc(a.note || 'Practise this and tick it off when you are done.')}</p><button class="btn" data-done>✔ Mark as done</button>`); m.el.querySelector('[data-done]').onclick = () => { finish(a, 1, 1); m.close(); toast('Great job!'); };
}
let tasks = [], done = new Set();
function drawTasks() { const open = tasks.filter(a => !done.has(a.id)); const fin = tasks.filter(a => done.has(a.id)); if (!tasks.length) { box.hidden = true; return; } box.hidden = false;
  const row = a => { const k = KIND[a.kind] || KIND.task; const late = a.due_date && !done.has(a.id) && a.due_date < new Date().toISOString().slice(0, 10); return `<button class="task ${done.has(a.id) ? 'done' : ''}" data-id="${a.id}"><span class="task-ic">${done.has(a.id) ? '✅' : k[0]}</span><span><b>${esc(a.title)}</b><small>${k[1]}${a.due_date ? ' · due ' + esc(fmtDate(a.due_date)) : ''}${late ? ' · <span style="color:var(--bad)">late</span>' : ''}</small></span></button>`; };
  box.innerHTML = `<div class="card w tasks"><div class="row" style="justify-content:space-between"><h2 style="margin:0">📋 My tasks from ${esc(AGA.C.TEACHER_NAME || 'your teacher')}</h2><span class="tag o">${open.length} to do</span></div><div class="task-list">${open.map(row).join('') || '<p class="muted">All done. Great work! 🎉</p>'}</div>${fin.length ? `<details><summary>Finished (${fin.length})</summary><div class="task-list">${fin.map(row).join('')}</div></details>` : ''}</div>`;
  box.querySelectorAll('.task').forEach(b => b.onclick = () => { const a = tasks.find(x => x.id === +b.dataset.id); a && openTask(a); }); }
try {
  const [{ data: as }, { data: rs }] = await Promise.all([sb.from('assignments').select('*').eq('active', true).order('created_at', { ascending: false }).limit(200), sb.from('results').select('ref').eq('user_id', p.id).eq('kind', 'assignment').limit(1000)]);
  tasks = (as || []).filter(a => p.role !== 'admin' || a.student_id === p.id || !a.student_id); (rs || []).forEach(r => { const m = /^a:(\d+)$/.exec(r.ref); m && done.add(+m[1]); });
  if (p.role === 'admin') tasks = []; drawTasks();
} catch (e) { console.warn('tasks', e); }
// Admin preview: /app.html?quiz=ID or ?game=type&level=g1
const qp = new URLSearchParams(location.search);
if (p.role === 'admin' && qp.get('quiz')) { const z = await quizItems(+qp.get('quiz')); const m = modal('Preview: ' + z.title); GAMES.quiz(m.el, z.items, null, window.H_HUB); }
if (p.role === 'admin' && qp.get('game') && GAMES.META[qp.get('game')]) { const m = modal('Preview'); GAMES.play(m.el, qp.get('game'), { level: Math.max(0, GR.indexOf(qp.get('level') || 'g1')), label: 'Preview' }, null, window.H_HUB); }
})();
