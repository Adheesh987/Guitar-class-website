/* Admin: overview, students, results, settings, chatbot answers. Every action is also checked by the database rules. */
(async () => {
const { sb, $, $$, esc, fmtDate, fmtDT, gradeName, GRADES, header, footer, requireUser, toast, niceError } = window.AGA;
const me = await requireUser({ admin: true });
header('admin', me); footer();
const main = $('#main');
const XT = window.AGA_ADMIN_TABS || []; const tb = id => { const t = XT.find(x => x.id === id); return t ? `<button data-t="${t.id}">${t.label}</button>` : ''; };
const NAV = [['Dashboard', '<button data-t="ib">📥 Inbox <span class="nbadge" id="ibCount" hidden></span></button><button class="on" data-t="ov">📊 Overview</button>' + tb('nt')],
  ['Students', '<button data-t="st">👥 Students</button>' + tb('tu') + tb('tk') + tb('lg') + tb('hw') + tb('sc') + '<a href="points.html" class="adm-link">⭐ Points & marks ↗</a><button data-t="rs">📈 Results</button>' + tb('rc')],
  ['Motivation', tb('rw')],
  ['Teaching content', tb('ls') + tb('qz') + tb('qb') + tb('vd')],
  ['Website', tb('lf') + '<button data-t="se">⚙️ Settings</button>' + tb('iv') + '<button data-t="fq">💬 Chatbot answers</button>']];
const known = ['nt', 'tu', 'lg', 'hw', 'sc', 'rw', 'ls', 'tk', 'qz', 'qb', 'vd', 'lf', 'iv', 'rc']; const extra = XT.filter(t => !known.includes(t.id)).map(t => tb(t.id)).join('');
main.innerHTML = `<div class="adm-top"><div><h1>Admin</h1><p class="lead">Manage students, marks, content and how the website behaves.</p></div><a class="btn g" href="app.html">Open the learning app ↗</a></div>
<div class="adm"><nav class="tabs adm-nav" aria-label="Admin sections">${NAV.map(([h, html]) => html ? `<div class="adm-g"><span class="adm-h">${h}</span>${html}</div>` : '').join('')}${extra ? `<div class="adm-g"><span class="adm-h">More</span>${extra}</div>` : ''}</nav>
<div class="adm-body"><section data-s="ib" hidden></section><section data-s="ov"></section><section data-s="st" hidden></section>${XT.map(t => `<section data-s="${t.id}" hidden></section>`).join('')}<section data-s="rs" hidden></section><section data-s="se" hidden></section><section data-s="fq" hidden></section></div></div>`;
const load = {};
$('.tabs').onclick = e => { const b = e.target.closest('button[data-t]'); if (!b) return; $$('.tabs button').forEach(x => x.classList.toggle('on', x === b)); $$('section[data-s]').forEach(s => s.hidden = s.dataset.s !== b.dataset.t); load[b.dataset.t] && load[b.dataset.t](); };
const csv = (name, rows) => { const s = rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""').replace(/^[=+\-@]/, "'$&") + '"').join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const modal = html => { const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="row" style="justify-content:flex-end"><button class="btn sm g" data-close>Close</button></div>${html}</div>`; bg.onclick = e => { if (e.target === bg || e.target.closest('[data-close]')) bg.remove(); }; document.body.appendChild(bg); return bg; };
let students = [];
const fetchStudents = async () => { const { data, error } = await sb.rpc('admin_students'); if (error) { toast(niceError(error)); return []; } return students = data || []; };

/* ---------- Overview ---------- */
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const weekStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const weekLabel = ws => `${ws.toLocaleDateString([], { day: 'numeric', month: 'short' })} to ${addDays(ws, 6).toLocaleDateString([], { day: 'numeric', month: 'short' })}`;
const WEEKLY = 'Weekly mark';
async function weekStatus(ws, studs) { const { data } = await sb.from('class_scores').select('id,student_id,score,comment').eq('category', WEEKLY).eq('lesson_date', ymd(ws)); const done = new Map((data || []).map(r => [r.student_id, r])); return { done, missing: studs.filter(x => !done.has(x.id)) }; }
async function weeklyBlock(studs) {
  const thisW = weekStart(), lastW = addDays(thisW, -7);
  const prevStuds = studs.filter(x => new Date(x.created_at) < thisW);
  const [cur, prev] = await Promise.all([weekStatus(thisW, studs), weekStatus(lastW, prevStuds)]);
  const card = (ws, st, tag) => { const n = (tag === 'overdue' ? prevStuds : studs).length, d = n - st.missing.length; const ok = n && !st.missing.length;
    return `<div class="wk-item ${ok ? 'ok' : tag === 'overdue' ? 'late' : ''}"><div><b>${tag === 'overdue' ? '⏰ Overdue: ' : '📝 '}Weekly marks, ${esc(weekLabel(ws))}</b><br><small class="muted">${n ? `${d} of ${n} students marked` : 'No active students yet'}${ok ? ' ✔ all done' : ''}</small></div><button class="btn sm ${ok ? 'g' : ''}" type="button" data-wk="${ymd(ws)}">${ok ? 'View or change' : 'Fill in marks'}</button></div>`; };
  const items = [];
  if (prevStuds.length && prev.missing.length) items.push(card(lastW, prev, 'overdue'));
  items.push(card(thisW, cur, ''));
  const due = (studs.length && cur.missing.length ? 1 : 0) + (prevStuds.length && prev.missing.length ? 1 : 0);
  return { lastW, prevStuds, html: `<div class="card w"><h2 style="margin-top:0">📝 Weekly marks</h2><p class="note">Every week, give each student a mark out of 10 based on their quiz scores and how they did in class. This reminder stays until everyone has a mark. You can change marks any time.</p>${items.join('')}<div id="wkGrid"></div></div>`, due };
}
async function weeklyGrid(box, ws, studs, onSaved) {
  const from = ymd(ws), to = ymd(addDays(ws, 7)); const ids = studs.map(x => x.id);
  const [{ data: res }, { data: cls }, st] = await Promise.all([
    sb.from('results').select('user_id,score,max_score,kind').in('user_id', ids).gte('created_at', from).lt('created_at', to).limit(5000),
    sb.from('class_scores').select('student_id,score,max_score,category').in('student_id', ids).gte('lesson_date', from).lt('lesson_date', to).neq('category', WEEKLY).limit(5000),
    weekStatus(ws, studs)]);
  const pct = rows => rows.length ? Math.round(rows.reduce((a, r) => a + r.score / r.max_score, 0) / rows.length * 100) : null;
  box.innerHTML = `<h3>Marks for ${esc(weekLabel(ws))}</h3><div class="tbl"><table><thead><tr><th>Student</th><th class="num">Quizzes this week</th><th class="num">In class this week</th><th class="num">Suggested</th><th class="num">Mark /10</th><th>Comment (optional)</th></tr></thead><tbody>${studs.map(x => {
    const q = (res || []).filter(r => r.user_id === x.id), c = (cls || []).filter(r => r.student_id === x.id); const qp = pct(q), cp = pct(c);
    const parts = [qp, cp].filter(v => v != null); const sug = parts.length ? Math.round(parts.reduce((a, v) => a + v, 0) / parts.length / 10) : ''; const ex = st.done.get(x.id);
    return `<tr data-id="${esc(x.id)}"><td><b>${esc(x.display_name)}</b><br><small class="muted">${esc(gradeName(x.grade))}</small></td><td class="num">${qp == null ? '<span class="muted">none</span>' : qp + '% <small class="muted">(' + q.length + ')</small>'}</td><td class="num">${cp == null ? '<span class="muted">none</span>' : cp + '% <small class="muted">(' + c.length + ')</small>'}</td><td class="num">${sug === '' ? '-' : sug}</td>
      <td class="num"><input type="number" min="0" max="10" step="0.5" style="width:80px" data-mk value="${ex ? +ex.score : ''}" placeholder="${sug}" aria-label="Mark out of 10 for ${esc(x.display_name)}"></td><td><input data-cm maxlength="300" value="${ex ? esc(ex.comment || '') : ''}" placeholder="e.g. great strumming"></td></tr>`; }).join('')}</tbody></table></div>
    <div class="row" style="margin-top:10px"><button class="btn" type="button" id="wkSave">💾 Save marks</button><button class="btn g" type="button" id="wkFill">Use suggested where empty</button><span class="note">Students see these marks in My account → Class scores (unless you hide class scores).</span></div>`;
  $('#wkFill', box).onclick = () => box.querySelectorAll('[data-mk]').forEach(i => { if (i.value === '' && i.placeholder !== '') i.value = i.placeholder; });
  $('#wkSave', box).onclick = async () => { const rows = [...box.querySelectorAll('tbody tr')]; let saved = 0, bad = 0;
    for (const tr of rows) { const v = tr.querySelector('[data-mk]').value; if (v === '') continue; const n = +v; if (!(n >= 0 && n <= 10)) { bad++; continue; } const cm = tr.querySelector('[data-cm]').value.trim().slice(0, 300); const ex = st.done.get(tr.dataset.id);
      const { error } = ex ? await sb.from('class_scores').update({ score: n, comment: cm }).eq('id', ex.id) : await sb.from('class_scores').insert({ student_id: tr.dataset.id, title: 'Week of ' + weekLabel(ws), category: WEEKLY, score: n, max_score: 10, comment: cm, lesson_date: from });
      if (error) { toast(niceError(error)); return; } saved++; }
    toast(bad ? `Saved ${saved}. ${bad} mark(s) were not between 0 and 10.` : `Saved ${saved} mark(s) ✔`); onSaved && onSaved(); };
}
const setInboxCount = n => { const c = $('#ibCount'); if (c) { c.textContent = n; c.hidden = !n; } };
load.ib = async () => {
  const s = await fetchStudents(); const wait = s.filter(x => !x.approved && !x.banned), declined = s.filter(x => !x.approved && x.banned).slice(0, 20);
  const active = s.filter(x => x.role === 'student' && x.approved && !x.banned); const wk = await weeklyBlock(active); setInboxCount(wait.length + wk.due);
  const row = (x, done) => `<div class="appr-row" data-id="${esc(x.id)}"><div><b>${esc(x.display_name)}</b> <span class="muted">${esc(x.email)}</span><br><small class="muted">${esc(gradeName(x.grade))} · signed up ${esc(fmtDT(x.created_at))}</small></div><div class="row">${done ? '<button class="btn sm g" data-ap="1">Accept instead</button>' : '<button class="btn sm" data-ap="1">✔ Accept</button><button class="btn sm g" data-ap="0">✖ Decline</button>'}</div></div>`;
  $('[data-s=ib]').innerHTML = wk.html + `<div class="card w"><h2 style="margin-top:0">📥 New sign-ups (${wait.length})</h2><p class="note">People who registered on the website. They cannot use anything until you accept. Only accept people you know.</p>${wait.length ? wait.map(x => row(x)).join('') : '<p class="muted" style="font-size:1.1rem">All caught up ✨ No one is waiting.</p>'}</div>
    ${declined.length ? `<details class="card w"><summary><b>Declined (${declined.length})</b></summary>${declined.map(x => row(x, true)).join('')}</details>` : ''}`;
  $('[data-s=ib]').onclick = async e => { const w = e.target.closest('[data-wk]'); if (w) { const [y, m, d] = w.dataset.wk.split('-').map(Number); const g = $('#wkGrid'); g.innerHTML = '<p class="muted">Loading...</p>'; const wsd = new Date(y, m - 1, d); await weeklyGrid(g, wsd, wsd < weekStart() ? active.filter(x => new Date(x.created_at) < addDays(wsd, 7)) : active, () => load.ib()); g.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const b = e.target.closest('[data-ap]'); if (!b) return; const r = b.closest('.appr-row'); const ok = b.dataset.ap === '1';
    if (!ok && !await confirmBox('Decline this account? It will be paused and cannot use the site. You can still accept it later.')) return; b.disabled = true;
    const { error } = await sb.from('profiles').update(ok ? { approved: true, banned: false } : { approved: false, banned: true }).eq('id', r.dataset.id); if (error) { b.disabled = false; return toast(niceError(error)); }
    toast(ok ? 'Accepted ✔ They can use the site now.' : 'Declined. The account is paused.'); load.ib(); };
};
load.ov = async () => {
  const s = await fetchStudents(); const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const [{ count: rc }, { data: recent }] = await Promise.all([sb.from('results').select('id', { count: 'exact', head: true }).gte('created_at', weekAgo), sb.from('results').select('score,max_score').gte('created_at', weekAgo).limit(1000)]);
  const avg = recent && recent.length ? Math.round(recent.reduce((a, r) => a + r.score / r.max_score, 0) / recent.length * 100) + '%' : '-';
  const pending = s.filter(x => !x.approved && !x.banned).length; weeklyBlock(s.filter(x => x.role === 'student' && x.approved && !x.banned)).then(w => { setInboxCount(pending + w.due); if (w.due) { const el = $('#wkNote'); if (el) el.innerHTML = `<div class="msg info" style="margin-top:14px">📝 Weekly marks are waiting in your Inbox. <button class="btn sm" type="button" id="wkOpen">Open Inbox</button></div>`; $('#wkOpen').onclick = () => $('.tabs [data-t="ib"]').click(); } });
  $('[data-s=ov]').innerHTML = `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr))">${[['Students', s.filter(x => x.role === 'student').length], ['Waiting for approval', pending], ['Results this week', rc ?? 0], ['Average score this week', avg], ['Active this week', s.filter(x => x.last_seen && x.last_seen > weekAgo).length]].map(x => `<div class="stat"><span class="muted">${x[0]}</span><b>${esc(x[1])}</b></div>`).join('')}</div>
  <div id="mfaNag"></div><div id="wkNote"></div>
  ${pending ? `<div class="msg info" style="margin-top:14px">📥 ${pending} new account(s) in your Inbox waiting for Accept or Decline. <button class="btn sm" type="button" id="toInbox">Open Inbox</button></div>` : ''}
  <div id="ovX" style="margin-top:14px"><div class="skel" style="height:200px"></div></div>
  <h3 class="sec">Newest students</h3><div class="tbl"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Status</th></tr></thead><tbody>${s.slice(0, 8).map(x => `<tr><td>${esc(x.display_name)}</td><td>${esc(x.email)}</td><td>${esc(fmtDate(x.created_at))}</td><td>${x.banned ? 'Paused' : x.approved ? 'Active' : 'Waiting'}</td></tr>`).join('')}</tbody></table></div>`;
  const ti = $('#toInbox'); if (ti) ti.onclick = () => $('.tabs [data-t="ib"]').click();
  if (window.AGA_ADMIN_EXTRA) AGA_ADMIN_EXTRA.overview($('#ovX'), s).catch(e => { console.warn(e); $('#ovX').innerHTML = ''; });
  try { const { data: f } = await sb.auth.mfa.listFactors(); if (!(f && f.totp && f.totp.some(x => x.status === 'verified'))) $('#mfaNag').innerHTML = '<div class="msg info" style="margin-top:14px"><b>🔐 Tip:</b> two-step login on your own admin account adds extra protection. It is optional: <a href="account.html#security">My account → Two-step login</a>.</div>'; } catch (x) {}
};

/* ---------- Students ---------- */
load.st = async () => {
  await fetchStudents(); const box = $('[data-s=st]');
  box.innerHTML = `<div class="row"><input type="search" id="stQ" placeholder="Search name, username or email" style="flex:1 1 260px;min-height:44px;border-radius:12px;border:1px solid var(--line);padding:10px;background:var(--panel2);color:var(--ink);font:inherit"><button class="btn g" id="stCsv">Download CSV</button></div>
  <div class="tbl" style="margin-top:12px"><table><thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Grade</th><th>Role</th><th>Approved</th><th>Paused</th><th class="num">Points</th><th class="num">Results</th><th>Last seen</th><th></th></tr></thead><tbody id="stBody"></tbody></table></div>
  <p class="note">Changes save straight away. You cannot pause or demote your own account.</p>`;
  const draw = () => { const q = $('#stQ').value.toLowerCase(); $('#stBody').innerHTML = students.filter(x => !q || (x.display_name + ' ' + x.username + ' ' + x.email).toLowerCase().includes(q)).map(x => { const self = x.id === me.id;
    return `<tr data-id="${esc(x.id)}"><td><b>${esc(x.display_name)}</b></td><td>${esc(x.username)}</td><td>${esc(x.email)}</td>
    <td><select data-f="grade" aria-label="Grade">${GRADES.map(g => `<option value="${g[0]}" ${x.grade === g[0] ? 'selected' : ''}>${g[1]}</option>`).join('')}</select></td>
    <td><select data-f="role" ${self ? 'disabled' : ''} aria-label="Role"><option value="student" ${x.role === 'student' ? 'selected' : ''}>Student</option><option value="admin" ${x.role === 'admin' ? 'selected' : ''}>Admin</option></select></td>
    <td><input type="checkbox" data-f="approved" ${x.approved ? 'checked' : ''} ${self ? 'disabled' : ''} aria-label="Approved"></td><td><input type="checkbox" data-f="banned" ${x.banned ? 'checked' : ''} ${self ? 'disabled' : ''} aria-label="Paused"></td>
    <td class="num">${x.total_points}</td><td class="num">${x.results_count}</td><td>${esc(fmtDT(x.last_seen)) || 'never'}</td><td><button class="btn sm" data-view>📊 Progress</button> <a class="btn sm g" style="text-decoration:none" href="points.html#${esc(x.id)}">Points</a> ${self ? '' : '<button class="btn sm g" data-reset title="Make a one-time link to set a new password">🔑 Reset password</button><button class="btn sm g" data-mfa title="Student lost their phone: they set up two-step login again">📱 Reset two-step</button>'}</td></tr>`; }).join(''); };
  $('#stQ').oninput = draw; draw();
  $('#stBody').onchange = async e => { const el = e.target.closest('[data-f]'); if (!el) return; const id = el.closest('tr').dataset.id; const f = el.dataset.f; const v = el.type === 'checkbox' ? el.checked : el.value;
    if (f === 'role' && v === 'admin' && !await confirmBox('Give this person full admin access?')) { el.value = 'student'; return; }
    const { error } = await sb.from('profiles').update({ [f]: v }).eq('id', id); if (error) { toast(niceError(error)); load.st(); return; } const s = students.find(x => x.id === id); s[f] = v; toast('Saved'); };
  $('#stBody').addEventListener('click', async e => { const b = e.target.closest('[data-mfa]'); if (!b) return; const id = b.closest('tr').dataset.id; const s = students.find(x => x.id === id);
    if (!await confirmBox(`Reset two-step login for ${s.display_name}? Only do this if they lost their phone. Next time they log in they will scan a new code.`)) return; b.disabled = true;
    const { data, error } = await sb.functions.invoke('admin-reset', { body: { user_id: id, action: 'mfa', redirect: new URL('reset.html', location.href).href } }); b.disabled = false;
    if (error || !data || !data.ok) { let m = 'Could not reset.'; try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch (x) {} return toast(m); }
    toast(`Done. ${s.display_name} will set up two-step login again at their next login.`); });
  $('#stBody').addEventListener('click', async e => { const b = e.target.closest('[data-reset]'); if (!b) return; const id = b.closest('tr').dataset.id; const s = students.find(x => x.id === id);
    if (!await confirmBox(`Make a one-time password reset link for ${s.display_name}? Send it only to them (or their parent).`)) return; b.disabled = true;
    const { data, error } = await sb.functions.invoke('admin-reset', { body: { user_id: id, redirect: new URL('reset.html', location.href).href } }); b.disabled = false;
    if (error || !data || !data.link) { let m = 'Could not make the link.'; try { const j = await error.context.json(); if (j && j.error) m = j.error === 'Admins only' ? 'Admins only. If you turned on two-step login, log out and in again with your code.' : j.error; } catch (x) {} return toast(m); }
    const msg = encodeURIComponent(`Hi ${s.display_name}! Here is your link to set a new password for Adheesh Guitar Academy (it works once, so open it soon): ${data.link}`);
    modal(`<h3 style="margin-top:0">🔑 Reset link for ${esc(s.display_name)}</h3><p>Send this only to ${esc(s.display_name)}. It works <b>once</b> and expires in about an hour. They open it, type a new password, and they are in.</p>
      <div class="inv-link"><input readonly value="${esc(data.link)}" aria-label="Reset link"><button class="btn sm" type="button" id="rsCopy">📋 Copy</button><a class="btn g sm" target="_blank" rel="noopener" href="https://wa.me/?text=${msg}">WhatsApp</a></div>`);
    const c = document.getElementById('rsCopy'); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(data.link); } catch (x) { c.previousElementSibling.select(); document.execCommand('copy'); } toast('Link copied ✔'); }; });
  $('#stBody').onclick = async e => { const b = e.target.closest('[data-view]'); if (!b) return; const id = b.closest('tr').dataset.id; const s = students.find(x => x.id === id);
    const [{ data: r }, { data: pt }, { data: pg }] = await Promise.all([sb.from('results').select('kind,ref,score,max_score,created_at').eq('user_id', id).order('created_at', { ascending: false }).limit(200), sb.from('points').select('points,category,reason,lesson_date').eq('student_id', id).order('created_at', { ascending: false }), sb.from('progress').select('key,stars').eq('user_id', id)]);
    let AN = ''; try { if (window.AGA_ADMIN_EXTRA) AN = AGA_ADMIN_EXTRA.analyticsHTML(s, await AGA_ADMIN_EXTRA.studentData(id)); } catch (x) { console.warn(x); }
    modal(`<h2>${esc(s.display_name)}</h2><p class="muted">${esc(s.email)} · ${esc(gradeName(s.grade))} · joined ${esc(fmtDate(s.created_at))}</p>${AN}<p><b>${(pg || []).length}</b> packages completed · <b>${s.total_points}</b> points</p>
    <h3>Results</h3>${r && r.length ? `<div class="tbl"><table><tbody>${r.map(x => `<tr><td>${esc(fmtDT(x.created_at))}</td><td>${esc(x.ref)}</td><td class="num">${x.score}/${x.max_score}</td><td class="num">${Math.round(x.score / x.max_score * 100)}%</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No results yet.</p>'}
    <h3>Points</h3>${pt && pt.length ? `<div class="tbl"><table><tbody>${pt.map(x => `<tr><td>${esc(fmtDate(x.lesson_date))}</td><td>${esc(x.category)}</td><td class="num">${x.points}</td><td class="wrap">${esc(x.reason)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No points yet.</p>'}`); };
  $('#stCsv').onclick = () => csv('students.csv', [['Name', 'Username', 'Email', 'Grade', 'Role', 'Approved', 'Paused', 'Points', 'Results', 'Joined', 'Last seen'], ...students.map(x => [x.display_name, x.username, x.email, gradeName(x.grade), x.role, x.approved, x.banned, x.total_points, x.results_count, x.created_at, x.last_seen])]);
};

/* ---------- Results ---------- */
load.rs = async () => {
  if (!students.length) await fetchStudents(); const box = $('[data-s=rs]');
  box.innerHTML = `<div class="row"><select id="rsS" aria-label="Student"><option value="">All students</option>${students.map(s => `<option value="${esc(s.id)}">${esc(s.display_name)}</option>`).join('')}</select><select id="rsK" aria-label="Type"><option value="">All types</option><option value="package">Lesson packages</option><option value="grade_check">Grade Checks</option><option value="test">Tests</option><option value="practice">Practice</option><option value="game">Games</option><option value="assignment">Tasks</option></select><button class="btn g" id="rsCsv">Download CSV</button></div><div class="tbl" style="margin-top:12px"><table><thead><tr><th>When</th><th>Student</th><th>Type</th><th>What</th><th class="num">Marks</th><th class="num">%</th><th></th></tr></thead><tbody id="rsBody"><tr><td>Loading...</td></tr></tbody></table></div>`;
  let rows = [];
  const draw = async () => { let q = sb.from('results').select('id,user_id,kind,ref,score,max_score,created_at').order('created_at', { ascending: false }).limit(500); if ($('#rsS').value) q = q.eq('user_id', $('#rsS').value); if ($('#rsK').value) q = q.eq('kind', $('#rsK').value);
    const { data } = await q; rows = data || []; const nm = id => (students.find(s => s.id === id) || {}).display_name || '?';
    $('#rsBody').innerHTML = rows.map(r => `<tr data-id="${r.id}"><td>${esc(fmtDT(r.created_at))}</td><td>${esc(nm(r.user_id))}</td><td>${esc(r.kind)}</td><td>${esc(r.ref)}</td><td class="num">${r.score}/${r.max_score}</td><td class="num">${Math.round(r.score / r.max_score * 100)}%</td><td style="white-space:nowrap"><button class="btn sm g" data-edit aria-label="Change score">Edit</button> <button class="btn sm g" data-del aria-label="Delete result">Delete</button></td></tr>`).join('') || '<tr><td colspan="7">No results.</td></tr>'; };
  $('#rsS').onchange = draw; $('#rsK').onchange = draw; await draw();
  $('#rsBody').onclick = async e => { const ed = e.target.closest('[data-edit]'); if (ed) { const id = ed.closest('tr').dataset.id; const r = rows.find(x => String(x.id) === id); const v = prompt(`New score for "${r.ref}" (out of ${r.max_score}):`, r.score); if (v == null) return; const n = Math.round(+v); if (!(n >= 0 && n <= r.max_score)) return toast('Score must be between 0 and ' + r.max_score); const { error } = await sb.from('results').update({ score: n }).eq('id', id); error ? toast(niceError(error)) : (toast('Score changed'), draw()); return; } const b = e.target.closest('[data-del]'); if (!b || !await confirmBox('Delete this result?')) return; const id = b.closest('tr').dataset.id; const { error } = await sb.from('results').delete().eq('id', id); error ? toast(niceError(error)) : (toast('Deleted'), draw()); };
  $('#rsCsv').onclick = () => { const nm = id => (students.find(s => s.id === id) || {}).display_name || '?'; csv('results.csv', [['When', 'Student', 'Type', 'What', 'Score', 'Max', '%'], ...rows.map(r => [r.created_at, nm(r.user_id), r.kind, r.ref, r.score, r.max_score, Math.round(r.score / r.max_score * 100)])]); };
};

/* ---------- Settings ---------- */
load.se = async () => {
  const { data } = await sb.from('settings').select('key,value'); const S = {}; (data || []).forEach(r => S[r.key] = r.value);
  $('[data-s=se]').innerHTML = `<div class="card w narrow" style="max-width:720px;margin:0"><form class="form" id="seF">
  <label class="check"><input type="checkbox" id="seAppr" ${S.require_approval ? 'checked' : ''}> <span>New sign-ups need my approval before they can use the site</span></label>
  <label class="check"><input type="checkbox" id="seLb" ${S.leaderboard_enabled !== false ? 'checked' : ''}> <span>Show the leaderboard to students</span></label>
  <label class="check"><input type="checkbox" id="seAi" ${S.ai_enabled ? 'checked' : ''}> <span>Let the chatbot use the free AI for questions it cannot answer (needs the "chat" function set up, see README)</span></label>
  <label for="seAnn">Announcement banner (shown on every page, leave empty to hide)</label><input id="seAnn" maxlength="200" value="${esc(S.announcement || '')}">
  <label for="seWel">Welcome text on the home page</label><textarea id="seWel" maxlength="300">${esc(S.welcome || '')}</textarea>
  <label for="seCat">Point categories (comma separated)</label><input id="seCat" maxlength="300" value="${esc((S.point_categories || []).join(', '))}">
  <button class="btn full">Save settings</button></form></div>`;
  $('#seF').onsubmit = async e => { e.preventDefault();
    const cats = $('#seCat').value.split(',').map(x => x.trim().replace(/[<>]/g, '')).filter(Boolean).slice(0, 15).map(x => x.slice(0, 30));
    const up = [['require_approval', $('#seAppr').checked], ['leaderboard_enabled', $('#seLb').checked], ['ai_enabled', $('#seAi').checked], ['announcement', $('#seAnn').value.trim().slice(0, 200)], ['welcome', $('#seWel').value.trim().slice(0, 300)], ['point_categories', cats.length ? cats : ['Effort']]].map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }));
    const { error } = await sb.from('settings').upsert(up); error ? toast(niceError(error)) : toast('Settings saved'); };
};

/* ---------- FAQ ---------- */
load.fq = async () => {
  const box = $('[data-s=fq]');
  const { data } = await sb.from('faq').select('*').order('id');
  box.innerHTML = `<p class="lead">Add your own answers for the chat helper. They are used before the built-in answers. Keywords help it match (for example: <i>fees, price, cost</i>).</p>
  <div class="card w" style="max-width:720px"><form class="form" id="fqF"><input type="hidden" id="fqId"><label for="fqQ">Question</label><input id="fqQ" maxlength="200" required><label for="fqA">Answer</label><textarea id="fqA" maxlength="1500" required></textarea><label for="fqK">Keywords</label><input id="fqK" maxlength="300"><div class="row"><button class="btn" style="margin-top:14px">Save answer</button><button class="btn g" type="reset" style="margin-top:14px">Clear</button></div></form></div>
  <div class="grid" style="margin-top:14px">${(data || []).map(f => `<div class="card" data-id="${f.id}"><h4>${esc(f.question)}</h4><p style="white-space:pre-wrap">${esc(f.answer)}</p><p class="note">Keywords: ${esc(f.keywords) || '-'}</p><div class="row"><button class="btn sm g" data-edit>Edit</button><button class="btn sm g" data-del>Delete</button></div></div>`).join('') || '<p class="muted">No custom answers yet.</p>'}</div>`;
  $('#fqF').onsubmit = async e => { e.preventDefault(); const row = { question: $('#fqQ').value.trim(), answer: $('#fqA').value.trim(), keywords: $('#fqK').value.trim().toLowerCase() };
    if (row.question.length < 3 || !row.answer) return toast('Please fill in the question and answer.');
    const id = $('#fqId').value; const { error } = id ? await sb.from('faq').update(row).eq('id', id) : await sb.from('faq').insert(row); error ? toast(niceError(error)) : (toast('Saved'), load.fq()); };
  box.onclick = async e => { const c = e.target.closest('[data-id]'); if (!c) return; const f = (data || []).find(x => String(x.id) === c.dataset.id);
    if (e.target.closest('[data-edit]')) { $('#fqId').value = f.id; $('#fqQ').value = f.question; $('#fqA').value = f.answer; $('#fqK').value = f.keywords; $('#fqQ').focus(); }
    if (e.target.closest('[data-del]') && await confirmBox('Delete this answer?')) { const { error } = await sb.from('faq').delete().eq('id', f.id); error ? toast(niceError(error)) : load.fq(); } };
};
(window.AGA_ADMIN_TABS || []).forEach(t => load[t.id] = () => t.load({ box: $(`[data-s=${t.id}]`), fetchStudents, getStudents: () => students, modal, csv, me }));
load.ov();
if (/^#(inbox|approve)$/.test(location.hash)) $('.tabs [data-t="ib"]').click();
})();
