/* Admin extras: lesson schedule, rewards and leaderboard, student analytics, class overview charts. */
(() => {
const { sb, $, $$, esc, fmtDate, fmtDT, gradeName, toast, niceError } = window.AGA;
const G = window.GAMIFY;
const err = e => toast(niceError(e));
const missing = e => e && /relation .* does not exist|schema cache|lesson_slots|practice_log|Could not find/i.test(e.message || '');
const NEEDS = '<div class="msg info">This needs the database update for XP, practice time and lessons. Ask Claude to run it (or run the v7 part of supabase/schema.sql in Supabase).</div>';

/* ---------- one student's full data, for analytics ---------- */
async function studentData(id) {
  const q = (t, c, col = 'user_id') => sb.from(t).select(c).eq(col, id);
  const [r, pt, pg, cs, pr, rc] = await Promise.all([q('results', 'kind,ref,score,max_score,created_at').order('created_at', { ascending: false }).limit(1000), q('points', 'points,category,reason,lesson_date,created_at', 'student_id').order('created_at', { ascending: false }), q('progress', 'key,stars,updated_at'), q('class_scores', 'title,category,score,max_score,comment,lesson_date,created_at', 'student_id').order('lesson_date', { ascending: false }), q('practice_log', 'day,minutes').order('day', { ascending: false }), q('recordings', 'title,created_at,teacher_note')]);
  const prog = pg.data || [];
  return { results: r.data || [], points: pt.data || [], progress: prog, scores: cs.data || [], practice: pr.data || [], recordings: rc.data || [], songs: prog.filter(x => x.key.startsWith('song-')).map(x => ({ ...x, name: x.key.slice(5).replace(/-/g, ' ') })) }; }
function analyticsHTML(s, D) {
  const X = G.xp(D), XW = G.xp(D, G.weekStart()), L = G.levelOf(X.total), st = G.streak(D), B = G.badges(D).filter(b => b.earned);
  const days = [...Array(14)].map((_, i) => G.addDays(G.today(), i - 13)); const mins = Object.fromEntries(D.practice.map(r => [r.day, r.minutes])); const acts = {}; D.results.forEach(r => { const k = G.day(r.created_at); acts[k] = (acts[k] || 0) + 1; });
  const trend = D.results.filter(r => r.kind !== 'game').slice(0, 16).reverse().map(r => ({ v: Math.round(r.score / r.max_score * 100), t: r.ref }));
  const pk = D.progress.filter(r => /^(debut|g\d)-\d+$/.test(r.key)); const avg = D.results.length ? Math.round(D.results.slice(0, 30).reduce((a, r) => a + r.score / r.max_score, 0) / Math.min(30, D.results.length) * 100) : null;
  const totalMin = D.practice.reduce((a, r) => a + r.minutes, 0);
  return `<div class="an-head">${G.ring(L.pct, 'L' + L.level, L.title, 110)}<div class="dash-tiles an-tiles">
    <div class="stat"><span>XP total</span><b>${X.total.toLocaleString()}</b><small>${XW.total} this week</small></div><div class="stat"><span>🔥 Streak</span><b>${st}</b><small>best ${G.bestStreak(D)} days</small></div>
    <div class="stat"><span>⏱️ Practice time</span><b>${Math.round(totalMin / 60 * 10) / 10} h</b><small>${D.practice.filter(r => r.day >= G.weekStart()).reduce((a, r) => a + r.minutes, 0)} min this week</small></div>
    <div class="stat"><span>📦 Lessons done</span><b>${pk.length}</b><small>${pk.filter(r => r.key.startsWith(s.grade + '-')).length}/13 in ${esc(gradeName(s.grade))}</small></div>
    <div class="stat"><span>🎯 Quiz average</span><b>${avg == null ? '–' : avg + '%'}</b><small>last 30</small></div><div class="stat"><span>🎵 Songs</span><b>${D.songs.length}</b><small>${D.songs.filter(x => x.stars >= 3).length} mastered</small></div></div></div>
  <div class="g2"><div class="card"><h4>Practice minutes, last 14 days</h4>${G.bars(days.map(d => ({ l: new Date(d + 'T12:00:00Z').getUTCDate(), v: mins[d] || 0, t: d + ' · ' + (acts[d] || 0) + ' activities', hl: d === G.today() })), { min: 15, unit: ' min' })}</div><div class="card"><h4>Quiz and test scores</h4>${G.line(trend)}</div></div>
  <div class="card"><h4>XP breakdown</h4><p>⭐ Class points ${X.award} · 📝 Marks ${X.mark} · 🎮 Quizzes and games ${X.practice} · ⏱️ Practice time ${X.time}</p><h4>Badges (${B.length})</h4><div class="bdg-row" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${B.map(b => `<div class="bdg on" title="${esc(b.desc)}"><span>${b.icon}</span><small>${esc(b.name)}</small></div>`).join('') || '<p class="muted">None yet.</p>'}</div>
  ${D.songs.length ? `<h4>Songs</h4><p>${D.songs.map(x => `${esc(x.name)} (${['', 'learning', 'can play', 'mastered'][x.stars]})`).join(' · ')}</p>` : ''}</div>`; }
window.AGA_ADMIN_EXTRA = { studentData, analyticsHTML };

/* ---------- class overview: charts and quick actions ---------- */
window.AGA_ADMIN_EXTRA.overview = async (box, students) => {
  const studs = students.filter(x => x.role === 'student' && x.approved && !x.banned);
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const [{ data: rs }, wk, sl] = await Promise.all([sb.from('results').select('user_id,created_at,score,max_score').gte('created_at', since).limit(5000), sb.rpc('leaderboard_xp', { period: 'week' }), sb.from('lesson_slots').select('student_id,starts_at,minutes,note').gte('starts_at', new Date().toISOString()).order('starts_at').limit(8)]);
  const days = [...Array(14)].map((_, i) => G.addDays(G.today(), i - 13)); const per = {}, who = {}; (rs || []).forEach(r => { const k = G.day(r.created_at); per[k] = (per[k] || 0) + 1; (who[k] = who[k] || new Set()).add(r.user_id); });
  const name = id => (students.find(x => x.id === id) || {}).display_name || 'Student';
  box.innerHTML = `<div class="adm-quick"><a class="btn" href="points.html">⭐ Give points or marks</a><button class="btn g" type="button" data-go="ib">📝 Weekly marks</button><button class="btn g" type="button" data-go="sc">📅 Schedule a lesson</button><button class="btn g" type="button" data-go="tk">📋 Set a task</button><button class="btn g" type="button" data-go="se">📣 Announcement</button></div>
  <div class="g2"><div class="card"><h4>Class activity, last 14 days</h4>${G.bars(days.map(d => ({ l: new Date(d + 'T12:00:00Z').getUTCDate(), v: per[d] || 0, t: d + ' · ' + (who[d] ? who[d].size : 0) + ' students', hl: d === G.today() })), { min: 5 })}<p class="note">Finished quizzes, games and tests per day.</p></div>
  <div class="card"><h4>Top this week</h4>${wk.error ? NEEDS : (wk.data || []).slice(0, 5).map((r, i) => `<div class="lst-row"><span>${['🥇', '🥈', '🥉', '4', '5'][i]} <b>${esc(r.display_name)}</b> <small class="muted">${esc(gradeName(r.grade))}</small></span><b>${r.xp} XP</b></div>`).join('') || '<div class="empty"><b>No XP yet this week</b></div>'}
   <h4 style="margin-top:14px">Next lessons</h4>${sl.error ? (missing(sl.error) ? NEEDS : '') : (sl.data || []).map(x => `<div class="lst-row"><span><b>${esc(name(x.student_id))}</b> <small class="muted">${esc(x.note)}</small></span><span>${esc(fmtDT(x.starts_at))}</span></div>`).join('') || '<p class="muted">Nothing scheduled. Use 📅 Schedule.</p>'}</div></div>
  <div class="card"><h4>Students by grade</h4><div class="gbars">${AGA.GRADES.map(([g, n]) => { const c = studs.filter(x => x.grade === g).length; return `<div><span>${n}</span><div class="pbar"><i style="width:${studs.length ? c / studs.length * 100 : 0}%"></i></div><b>${c}</b></div>`; }).join('')}</div></div>`;
  box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const t = $(`.tabs [data-t="${b.dataset.go}"]`); t && t.click(); });
};

/* ---------- 📅 lesson schedule ---------- */
async function scheduleTab({ box, fetchStudents }) {
  const studs = (await fetchStudents()).filter(x => x.role === 'student' && !x.banned);
  const nextHour = () => { const d = new Date(Date.now() + 864e5); d.setMinutes(0, 0, 0); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:00`; };
  box.innerHTML = `<div class="card w"><h3>Book a lesson</h3><p class="note">Students see their next lessons on their dashboard.</p><div class="form adm-form">
   <label>Student<select id="scS">${studs.map(s => `<option value="${esc(s.id)}">${esc(s.display_name)} (${esc(gradeName(s.grade))})</option>`).join('')}</select></label>
   <label>Date and time<input type="datetime-local" id="scT" value="${nextHour()}"></label><label>Length<select id="scM">${[30, 45, 60, 90].map(m => `<option ${m === 60 ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
   <label>Note (optional)<input id="scN" maxlength="200" placeholder="For example: bring your capo"></label><label class="check"><input type="checkbox" id="scW"> Repeat weekly for 8 weeks</label></div>
   <button class="btn" id="scAdd" type="button">Add lesson</button></div><h3 class="sec">Upcoming</h3><div id="scL"><div class="skel" style="height:80px"></div></div>`;
  const name = id => (studs.find(x => x.id === id) || {}).display_name || 'Student';
  const draw = async () => { const { data, error } = await sb.from('lesson_slots').select('id,student_id,starts_at,minutes,note').gte('starts_at', new Date(Date.now() - 3600e3).toISOString()).order('starts_at').limit(200);
    if (error) { $('#scL').innerHTML = missing(error) ? NEEDS : `<p class="msg err">${esc(niceError(error))}</p>`; return; }
    $('#scL').innerHTML = (data || []).length ? `<div class="tbl"><table><thead><tr><th>When</th><th>Student</th><th class="num">Minutes</th><th>Note</th><th></th></tr></thead><tbody>${data.map(x => `<tr data-id="${x.id}"><td>${esc(fmtDT(x.starts_at))}</td><td><b>${esc(name(x.student_id))}</b></td><td class="num">${x.minutes}</td><td class="wrap">${esc(x.note)}</td><td><button class="btn sm g" data-del type="button">Delete</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><div class="ic">🗓️</div><b>No lessons booked</b>Add one above.</div>'; };
  $('#scAdd').onclick = async () => { const sid = $('#scS').value, t = $('#scT').value; if (!sid || !t) return toast('Pick a student and a time.'); const base = new Date(t); const rows = [...Array($('#scW').checked ? 8 : 1)].map((_, i) => ({ student_id: sid, starts_at: new Date(base.getTime() + i * 7 * 864e5).toISOString(), minutes: +$('#scM').value, note: $('#scN').value.trim().slice(0, 200) }));
    const { error } = await sb.from('lesson_slots').insert(rows); if (error) return missing(error) ? ($('#scL').innerHTML = NEEDS) : err(error); toast(rows.length > 1 ? `${rows.length} lessons booked ✔` : 'Lesson booked ✔'); draw(); };
  $('#scL').onclick = async e => { const b = e.target.closest('[data-del]'); if (!b) return; if (!await confirmBox('Delete this lesson booking?')) return; const { error } = await sb.from('lesson_slots').delete().eq('id', +b.closest('tr').dataset.id); error ? err(error) : (toast('Deleted'), draw()); };
  draw(); }

/* ---------- 🏆 rewards and leaderboard ---------- */
async function rewardsTab({ box }) {
  const { data } = await sb.from('settings').select('key,value').in('key', ['rewards', 'leaderboard_enabled']); const S = {}; (data || []).forEach(r => S[r.key] = r.value);
  let R = Array.isArray(S.rewards) ? S.rewards.slice() : [];
  const IDEAS = [[3, 'Pick the warm-up song for the next lesson'], [5, 'Choose any song to learn next'], [8, 'Play a song for the class'], [10, 'Certificate and a shout-out'], [12, 'Free extra 15 minutes of jam time']];
  const draw = () => { $('#rwL', box).innerHTML = R.length ? R.map((r, i) => `<div class="rw-row" data-i="${i}"><label>Level<input type="number" min="1" max="50" value="${+r.level}" data-k="level"></label><label style="flex:1">Reward<input maxlength="120" value="${esc(r.text)}" data-k="text"></label><button class="btn sm g" type="button" data-rm>Remove</button></div>`).join('') : '<div class="empty"><div class="ic">🎁</div><b>No rewards yet</b>Add your own or use the ideas below.</div>'; };
  box.innerHTML = `<div class="g2"><div class="card w"><h3>🎁 Level rewards</h3><p class="note">Students see these on their dashboard and unlock them as they level up. Only add rewards you are happy to give.</p><div id="rwL"></div>
   <div class="row" style="margin-top:10px"><button class="btn g" type="button" id="rwAdd">+ Add reward</button><button class="btn" type="button" id="rwSave">Save rewards</button></div>
   <p class="note" style="margin-top:12px">Ideas: ${IDEAS.map((x, i) => `<button class="chip" type="button" data-idea="${i}">Lv ${x[0]}: ${esc(x[1])}</button>`).join(' ')}</p></div>
   <div class="card w"><h3>🏆 Leaderboard</h3><label class="check"><input type="checkbox" id="lbOn" ${S.leaderboard_enabled !== false ? 'checked' : ''}> Show the leaderboard to students</label>
   <h4 style="margin-top:14px">How XP is worked out</h4><ul><li>⭐ 1 class point = 10 XP</li><li>📝 Marks out of 10 x 10 (8/10 = 80 XP)</li><li>🎮 Each quiz, game or test 5 to 15 XP, max 150 a day</li><li>⏱️ 1 XP per minute practising, max 60 a day</li></ul>
   <h4>Levels</h4><div class="lv-tbl">${G.TITLES.slice(0, 12).map((t, i) => `<div><b>Lv ${i + 1}</b><span>${esc(t)}</span><small>${G.xpFor(i + 1)} XP</small></div>`).join('')}</div>
   <p class="note">Edit points and marks in <a href="points.html">Points and marks</a>. Weekly, monthly and all-time boards are on the <a href="leaderboard.html">Leaderboard</a>.</p></div></div>`;
  draw();
  box.addEventListener('input', e => { const el = e.target.closest('[data-k]'); if (!el) return; const i = +el.closest('[data-i]').dataset.i; R[i][el.dataset.k] = el.dataset.k === 'level' ? +el.value : el.value; });
  box.addEventListener('click', e => { if (e.target.closest('[data-rm]')) { R.splice(+e.target.closest('[data-i]').dataset.i, 1); draw(); } const id = e.target.closest('[data-idea]'); if (id) { const x = IDEAS[+id.dataset.idea]; R.push({ level: x[0], text: x[1] }); draw(); } });
  $('#rwAdd', box).onclick = () => { R.push({ level: (R.length ? Math.max(...R.map(r => r.level)) : 1) + 2, text: '' }); draw(); };
  $('#rwSave', box).onclick = async () => { const clean = R.filter(r => r.text.trim() && r.level >= 1 && r.level <= 50).map(r => ({ level: Math.round(r.level), text: r.text.trim().slice(0, 120) })).sort((a, b) => a.level - b.level).slice(0, 20);
    const { error } = await sb.from('settings').upsert({ key: 'rewards', value: clean, updated_at: new Date().toISOString() }); error ? err(error) : (R = clean, draw(), toast('Rewards saved ✔')); };
  $('#lbOn', box).onchange = async e => { const { error } = await sb.from('settings').upsert({ key: 'leaderboard_enabled', value: e.target.checked, updated_at: new Date().toISOString() }); error ? err(error) : toast(e.target.checked ? 'Leaderboard is on' : 'Leaderboard is hidden from students'); };
}
window.AGA_ADMIN_TABS = (window.AGA_ADMIN_TABS || []).concat([{ id: 'sc', label: '📅 Schedule', load: scheduleTab }, { id: 'rw', label: '🏆 Rewards & leaderboard', load: rewardsTab }]);
})();
