/* Class points: the teacher grades students for each lesson. Only admins can write points (enforced by the database). */
(async () => {
const { sb, $, $$, esc, fmtDate, gradeName, GRADES, header, footer, requireUser, toast, niceError, settings } = window.AGA;
const me = await requireUser({ admin: true });
header('points', me); footer();
const S = await settings(); const CATS = Array.isArray(S.point_categories) && S.point_categories.length ? S.point_categories : ['Attendance', 'Practice', 'Performance', 'Theory', 'Effort', 'Bonus'];
const main = $('#main');
const today = new Date().toISOString().slice(0, 10);
main.innerHTML = `<h1>Class points</h1><p class="lead">Grade your class after each lesson. Points feed the leaderboard. Students only see their own points.</p>
<div class="card w"><div class="row" style="gap:14px"><label>Lesson date <input type="date" id="pDate" value="${today}" max="${today}" style="min-height:44px;border-radius:10px;border:1px solid var(--line);padding:6px 10px;background:var(--panel2);color:var(--ink)"></label>
<label>Category <select id="pCat">${CATS.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
<label>Show <select id="pG"><option value="">All grades</option>${GRADES.map(g => `<option value="${g[0]}">${g[1]}</option>`).join('')}</select></label>
<input type="search" id="pQ" placeholder="Find a student" style="min-height:44px;border-radius:10px;border:1px solid var(--line);padding:8px 12px;background:var(--panel2);color:var(--ink);font:inherit"></div></div>
<div class="tbl" style="margin-top:14px"><table><thead><tr><th>Student</th><th>Grade</th><th class="num">Total</th><th>Quick award</th><th>Custom points and comment</th></tr></thead><tbody id="pBody"><tr><td>Loading...</td></tr></tbody></table></div>
<div class="row" style="margin-top:12px"><button class="btn" id="pSaveAll">Save all custom points</button><span class="note">Quick buttons save immediately. Custom rows save when you press this button.</span></div>
<h2 class="sec">Recent points</h2><div class="tbl"><table><thead><tr><th>Date</th><th>Student</th><th>Category</th><th class="num">Points</th><th>Comment</th><th></th></tr></thead><tbody id="pHist"></tbody></table></div>`;
let students = [];
const refresh = async () => {
  const { data, error } = await sb.rpc('admin_students'); if (error) return toast(niceError(error));
  students = (data || []).filter(s => s.role === 'student' && s.approved && !s.banned);
  draw(); hist();
};
const draw = () => { const g = $('#pG').value, q = $('#pQ').value.toLowerCase(); const focus = decodeURIComponent(location.hash.slice(1));
  $('#pBody').innerHTML = students.filter(s => (!g || s.grade === g) && (!q || (s.display_name + ' ' + s.username).toLowerCase().includes(q))).sort((a, b) => a.display_name.localeCompare(b.display_name)).map(s => `<tr data-id="${esc(s.id)}" class="${s.id === focus ? 'me' : ''}"><td><b>${esc(s.display_name)}</b><div class="note">@${esc(s.username)}</div></td><td>${esc(gradeName(s.grade))}</td><td class="num"><b>${s.total_points}</b></td>
  <td><div class="pill-btns">${[1, 2, 5, 10].map(n => `<button class="pos" data-q="${n}" aria-label="Give ${n} points">+${n}</button>`).join('')}<button class="neg" data-q="-1" aria-label="Take 1 point">-1</button></div></td>
  <td><div class="row" style="flex-wrap:nowrap"><input type="number" min="-100" max="100" step="1" data-c="pts" placeholder="pts" style="width:80px;min-height:40px;border-radius:10px;border:1px solid var(--line);padding:6px;background:var(--panel2);color:var(--ink)"><input data-c="why" maxlength="200" placeholder="Comment (optional)" style="min-width:180px;min-height:40px;border-radius:10px;border:1px solid var(--line);padding:6px 10px;background:var(--panel2);color:var(--ink);font:inherit"></div></td></tr>`).join('') || '<tr><td colspan="5">No active students yet. New sign-ups appear here once approved.</td></tr>'; };
const award = async rows => { const valid = rows.filter(r => Number.isInteger(r.points) && r.points !== 0 && Math.abs(r.points) <= 100); if (!valid.length) return toast('Nothing to save');
  const { error } = await sb.from('points').insert(valid.map(r => ({ student_id: r.id, points: r.points, category: $('#pCat').value, reason: (r.why || '').slice(0, 200), lesson_date: $('#pDate').value || today })));
  if (error) return toast(niceError(error)); toast(`Saved ${valid.length} award${valid.length > 1 ? 's' : ''}`); refresh(); };
$('#pBody').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; const tr = b.closest('tr'); award([{ id: tr.dataset.id, points: +b.dataset.q, why: tr.querySelector('[data-c=why]').value.trim() }]); };
$('#pSaveAll').onclick = () => award($$('#pBody tr[data-id]').map(tr => ({ id: tr.dataset.id, points: parseInt(tr.querySelector('[data-c=pts]').value, 10), why: tr.querySelector('[data-c=why]').value.trim() })).filter(r => !isNaN(r.points)));
$('#pG').onchange = draw; $('#pQ').oninput = draw;
const hist = async () => { const { data } = await sb.from('points').select('id,student_id,points,category,reason,lesson_date').order('created_at', { ascending: false }).limit(60); const nm = id => (students.find(s => s.id === id) || {}).display_name || 'Former student';
  $('#pHist').innerHTML = (data || []).map(r => `<tr data-id="${r.id}"><td>${esc(fmtDate(r.lesson_date))}</td><td>${esc(nm(r.student_id))}</td><td>${esc(r.category)}</td><td class="num" style="color:${r.points > 0 ? 'var(--good)' : 'var(--bad)'};font-weight:800">${r.points > 0 ? '+' : ''}${r.points}</td><td class="wrap">${esc(r.reason)}</td><td><button class="btn sm g" data-undo>Undo</button></td></tr>`).join('') || '<tr><td colspan="6">No points awarded yet.</td></tr>'; };
$('#pHist').onclick = async e => { const b = e.target.closest('[data-undo]'); if (!b || !confirm('Remove this award?')) return; const { error } = await sb.from('points').delete().eq('id', b.closest('tr').dataset.id); error ? toast(niceError(error)) : (toast('Removed'), refresh()); };
refresh();
})();
