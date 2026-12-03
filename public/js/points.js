/* Class points: the teacher grades students for each lesson. Only admins can write points (enforced by the database). */
(async () => {
const { sb, $, $$, esc, fmtDate, gradeName, GRADES, header, footer, requireUser, toast, niceError, settings } = window.AGA;
const me = await requireUser({ admin: true });
header('points', me); footer();
const S = await settings(); const CATS = Array.isArray(S.point_categories) && S.point_categories.length ? S.point_categories : ['Attendance', 'Practice', 'Performance', 'Theory', 'Effort', 'Bonus'];
const main = $('#main');
const today = new Date().toISOString().slice(0, 10);
main.innerHTML = `<h1>Class points and scores</h1><p class="lead">Give points for the leaderboard, or enter marks for in-class work. Students only see their own.</p>
<div class="tabs" id="ptTabs"><button class="on" data-t="pt">⭐ Points</button><button data-t="cs">📝 Class scores</button></div><section data-s="pt">
<div class="card w"><div class="row" style="gap:14px"><label>Lesson date <input type="date" id="pDate" value="${today}" max="${today}" style="min-height:44px;border-radius:10px;border:1px solid var(--line);padding:6px 10px;background:var(--panel2);color:var(--ink)"></label>
<label>Category <select id="pCat">${CATS.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
<label>Show <select id="pG"><option value="">All grades</option>${GRADES.map(g => `<option value="${g[0]}">${g[1]}</option>`).join('')}</select></label>
<input type="search" id="pQ" placeholder="Find a student" style="min-height:44px;border-radius:10px;border:1px solid var(--line);padding:8px 12px;background:var(--panel2);color:var(--ink);font:inherit"></div></div>
<div class="tbl" style="margin-top:14px"><table><thead><tr><th>Student</th><th>Grade</th><th class="num">Total</th><th>Quick award</th><th>Custom points and comment</th></tr></thead><tbody id="pBody"><tr><td>Loading...</td></tr></tbody></table></div>
<div class="row" style="margin-top:12px"><button class="btn" id="pSaveAll">Save all custom points</button><span class="note">Quick buttons save immediately. Custom rows save when you press this button.</span></div>
<h2 class="sec">Recent points</h2><div class="tbl"><table><thead><tr><th>Date</th><th>Student</th><th>Category</th><th class="num">Points</th><th>Comment</th><th></th></tr></thead><tbody id="pHist"></tbody></table></div></section><section data-s="cs" hidden></section>`;
$('#ptTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#ptTabs button').forEach(x => x.classList.toggle('on', x === b)); $$('section[data-s]').forEach(x => x.hidden = x.dataset.s !== b.dataset.t); if (b.dataset.t === 'cs') classScores(); };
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

/* ---------- Class scores: marks for in-class work, for many students at once ---------- */
async function classScores() { const box = $('[data-s=cs]'); if (!students.length) await refresh();
  box.innerHTML = `<div class="card w"><div class="grid2"><div><label>What was marked</label><input id="csT" maxlength="80" placeholder="For example: Week 4 performance: Smoke on the Water" style="width:100%"></div><div><label>Category</label><select id="csC">${['Class', ...CATS].map(c => `<option>${esc(c)}</option>`).join('')}</select></div></div>
  <div class="row" style="gap:14px;margin-top:8px"><label>Out of <input type="number" id="csM" min="1" max="1000" value="10" style="width:90px"></label><label>Date <input type="date" id="csD" value="${today}" max="${today}"></label><label>Show <select id="csG"><option value="">All grades</option>${GRADES.map(g => `<option value="${g[0]}">${g[1]}</option>`).join('')}</select></label>
  <label class="check" style="margin:0"><input type="checkbox" id="csP"> <span>Also give leaderboard points (score out of 10)</span></label></div></div>
  <div class="tbl" style="margin-top:12px"><table><thead><tr><th>Student</th><th>Grade</th><th class="num">Score</th><th>Comment (optional)</th></tr></thead><tbody id="csBody"></tbody></table></div>
  <div class="row" style="margin-top:12px"><button class="btn" id="csSave">💾 Save scores</button><span class="note">Leave a score empty to skip that student.</span></div>
  <h2 class="sec">Saved class scores</h2><div class="row"><select id="csHS"><option value="">All students</option>${students.map(s => `<option value="${esc(s.id)}">${esc(s.display_name)}</option>`).join('')}</select><button class="btn sm g" id="csCsv">Download CSV</button></div><div class="tbl" style="margin-top:8px"><table><thead><tr><th>Date</th><th>Student</th><th>What</th><th>Category</th><th class="num">Score</th><th class="num">%</th><th>Comment</th><th></th></tr></thead><tbody id="csHist"></tbody></table></div>`;
  const draw = () => { const g = $('#csG').value; $('#csBody').innerHTML = students.filter(s => !g || s.grade === g).sort((a, b) => a.display_name.localeCompare(b.display_name)).map(s => `<tr data-id="${esc(s.id)}"><td><b>${esc(s.display_name)}</b></td><td>${esc(gradeName(s.grade))}</td><td class="num"><input type="number" data-c="sc" min="0" step="0.5" style="width:90px"></td><td><input data-c="cm" maxlength="300" placeholder="Well done!" style="width:100%"></td></tr>`).join('') || '<tr><td colspan="4" class="muted">No students.</td></tr>'; };
  $('#csG').onchange = draw; draw();
  $('#csSave').onclick = async () => { const title = $('#csT').value.trim(), max = +$('#csM').value; if (!title) return toast('Please say what was marked.'); if (!(max > 0 && max <= 1000)) return toast('"Out of" must be between 1 and 1000.');
    const rows = $$('#csBody tr[data-id]').map(tr => ({ id: tr.dataset.id, sc: tr.querySelector('[data-c=sc]').value, cm: tr.querySelector('[data-c=cm]').value.trim() })).filter(r => r.sc !== '');
    const bad = rows.filter(r => !(+r.sc >= 0 && +r.sc <= max)); if (bad.length) return toast(`Scores must be between 0 and ${max}.`); if (!rows.length) return toast('Enter at least one score.');
    const { error } = await sb.from('class_scores').insert(rows.map(r => ({ student_id: r.id, title: title.slice(0, 80), category: $('#csC').value, score: +(+r.sc).toFixed(1), max_score: max, comment: r.cm.slice(0, 300), lesson_date: $('#csD').value || today }))); if (error) return toast(niceError(error));
    if ($('#csP').checked) { const pts = rows.map(r => ({ student_id: r.id, points: Math.round(+r.sc / max * 10), category: $('#csC').value === 'Class' ? 'Performance' : $('#csC').value, reason: title.slice(0, 200), lesson_date: $('#csD').value || today })).filter(r => r.points > 0); if (pts.length) { const r2 = await sb.from('points').insert(pts); if (r2.error) toast(niceError(r2.error)); } }
    toast(`Saved ${rows.length} score${rows.length > 1 ? 's' : ''} ✔`); draw(); hist(); };
  let rowsH = []; const nm = id => (students.find(s => s.id === id) || {}).display_name || 'Former student';
  const hist = async () => { let q = sb.from('class_scores').select('*').order('lesson_date', { ascending: false }).order('created_at', { ascending: false }).limit(500); if ($('#csHS').value) q = q.eq('student_id', $('#csHS').value); const { data } = await q; rowsH = data || [];
    $('#csHist').innerHTML = rowsH.map(r => `<tr data-id="${r.id}"><td>${esc(fmtDate(r.lesson_date))}</td><td>${esc(nm(r.student_id))}</td><td><b>${esc(r.title)}</b></td><td>${esc(r.category)}</td><td class="num">${+r.score} / ${+r.max_score}</td><td class="num">${Math.round(r.score / r.max_score * 100)}%</td><td class="wrap">${esc(r.comment)}</td><td style="white-space:nowrap"><button class="btn sm g" data-edit>Edit</button> <button class="btn sm g" data-del>Delete</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted">No class scores yet.</td></tr>'; };
  $('#csHS').onchange = hist; hist();
  $('#csHist').onclick = async e => { const tr = e.target.closest('tr[data-id]'); if (!tr) return; const r = rowsH.find(x => String(x.id) === tr.dataset.id);
    if (e.target.closest('[data-edit]')) { const v = prompt(`New score for ${nm(r.student_id)} (out of ${+r.max_score}):`, +r.score); if (v == null) return; const n = +v; if (!(n >= 0 && n <= +r.max_score)) return toast('Score must be between 0 and ' + +r.max_score); const c = prompt('Comment:', r.comment); const { error } = await sb.from('class_scores').update({ score: +n.toFixed(1), comment: (c == null ? r.comment : c).slice(0, 300) }).eq('id', r.id); error ? toast(niceError(error)) : (toast('Updated'), hist()); }
    if (e.target.closest('[data-del]') && confirm('Delete this score?')) { const { error } = await sb.from('class_scores').delete().eq('id', r.id); error ? toast(niceError(error)) : hist(); } };
  $('#csCsv').onclick = () => { const rows = [['Date', 'Student', 'What', 'Category', 'Score', 'Out of', '%', 'Comment'], ...rowsH.map(r => [r.lesson_date, nm(r.student_id), r.title, r.category, +r.score, +r.max_score, Math.round(r.score / r.max_score * 100), r.comment])]; const s = rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""').replace(/^[=+\-@]/, "'$&") + '"').join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = 'class-scores.csv'; a.click(); };
}
refresh();
})();
