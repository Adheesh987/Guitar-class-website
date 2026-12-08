/* Admin: Lesson log (lesson planner). After each lesson record what was covered, how it went, homework and goals.
   Students see their own lesson notes on their dashboard. "Private teacher note" is stored in a separate admin-only table. */
(() => {
const { sb, $, esc, fmtDate, gradeName, toast, niceError } = window.AGA;
const err = e => toast(niceError(e));
const confirmBox = window.confirmBox || (m => Promise.resolve(window.confirm(m)));
const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const FIELDS = [['topics', 'Topics covered', 'e.g. G to C changes, A minor pentatonic box 1'], ['exercises', 'Exercises completed', 'e.g. 1-minute changes: 24, chromatic at 80 BPM'], ['did_well', 'What went well', 'Shown to the student'], ['improve', 'Needs improvement', 'Shown to the student'], ['homework', 'Homework', 'What to practise before next time'], ['next_goals', 'Objectives for next lesson', 'What you plan to do next time']];
const ATT = { present: '✅ Present', late: '⏰ Late', absent: '❌ Absent', cancelled: '🚫 Cancelled' };

async function lessonLog({ box, fetchStudents }) {
  const studs = (await fetchStudents()).filter(x => x.role === 'student' && !x.banned).sort((a, b) => a.display_name.localeCompare(b.display_name));
  if (!studs.length) { box.innerHTML = '<div class="empty"><b>No students yet</b></div>'; return; }
  box.innerHTML = `<div class="card w"><h3>📝 Lesson log</h3><p class="note">Fill this in after each lesson. The student sees everything except the private note.</p>
   <div class="form adm-form"><label>Student<select id="lgS">${studs.map(s => `<option value="${esc(s.id)}">${esc(s.display_name)} (${esc(gradeName(s.grade))})</option>`).join('')}</select></label>
   <label>Lesson date<input type="date" id="lgD" value="${today()}"></label>
   <label>Attendance<select id="lgA">${Object.entries(ATT).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label></div>
   <p class="note" id="lgPlan" hidden></p>
   <div class="form">${FIELDS.map(([k, l, ph]) => `<label>${l}<textarea id="lg_${k}" maxlength="600" rows="2" placeholder="${esc(ph)}"></textarea></label>`).join('')}
   <label>🔒 Private teacher note (never shown to the student)<textarea id="lgP" maxlength="2000" rows="2" placeholder="Learning difficulties, things to watch, notes for yourself"></textarea></label>
   <label class="check"><input type="checkbox" id="lgT"> Also add the homework as a task on this student's dashboard</label></div>
   <div class="row"><button class="btn" id="lgSave" type="button">Save lesson</button><button class="btn g" id="lgNew" type="button" hidden>Cancel editing</button></div></div>
   <div class="g2" style="margin-top:16px"><div class="card"><h3>📈 Summary</h3><div id="lgSum"></div></div><div class="card"><h3>🎯 Areas needing attention</h3><div id="lgAtt"></div></div></div>
   <h3 class="sec">History</h3><div id="lgH" class="lg-hist"><div class="skel" style="height:80px"></div></div>`;
  let editId = null;
  const sid = () => $('#lgS').value;
  const clear = () => { editId = null; FIELDS.forEach(([k]) => { $('#lg_' + k).value = ''; }); $('#lgP').value = ''; $('#lgA').value = 'present'; $('#lgD').value = today(); $('#lgT').checked = false; $('#lgSave').textContent = 'Save lesson'; $('#lgNew').hidden = true; };
  async function draw() {
    const [{ data, error }, { data: priv }, { data: res }] = await Promise.all([
      sb.from('lesson_notes').select('*').eq('student_id', sid()).order('lesson_date', { ascending: false }).limit(60),
      sb.from('teacher_notes').select('id,lesson_note_id,note,created_at').eq('student_id', sid()).order('created_at', { ascending: false }).limit(100),
      sb.from('results').select('kind,ref,score,max_score,created_at').eq('user_id', sid()).order('created_at', { ascending: false }).limit(200)]);
    if (error) { $('#lgH').innerHTML = /lesson_notes|does not exist|schema cache/i.test(error.message || '') ? '<div class="msg info">This needs the v9 database update (lesson log). Run the v9 part of supabase/schema.sql.</div>' : `<p class="msg err">${esc(niceError(error))}</p>`; return; }
    const rows = data || [], pv = priv || [];
    const next = rows[0] && rows[0].next_goals; $('#lgPlan').hidden = !next || !!editId; if (next) $('#lgPlan').innerHTML = `<b>Planned for this lesson (from ${esc(fmtDate(rows[0].lesson_date))}):</b> ${esc(next)}`;
    const n = rows.length, att = rows.filter(r => r.attendance === 'present' || r.attendance === 'late').length, held = rows.filter(r => r.attendance !== 'cancelled').length;
    const sc = (res || []).filter(r => r.kind !== 'game').map(r => r.score / r.max_score); const half = Math.floor(sc.length / 2);
    const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100) : null; const recent = avg(sc.slice(0, Math.max(1, half))), older = avg(sc.slice(half));
    $('#lgSum').innerHTML = `<ul class="lst"><li><b>${n}</b><span>lessons logged</span></li><li><b>${held ? Math.round(att / held * 100) + '%' : '–'}</b><span>attendance (${att} of ${held})</span></li><li><b>${recent == null ? '–' : recent + '%'}</b><span>recent quiz average${older != null && sc.length > 3 ? ` (earlier ${older}%, ${recent >= older ? '📈 improving' : '📉 slipping'})` : ''}</span></li></ul>`;
    const weak = {}; (res || []).forEach(r => { if (r.kind === 'game') return; (weak[r.ref] = weak[r.ref] || []).push(r.score / r.max_score); });
    const lowQ = Object.entries(weak).map(([k, v]) => [k, avg(v)]).filter(x => x[1] < 70).sort((a, b) => a[1] - b[1]).slice(0, 5);
    const imp = rows.filter(r => r.improve).slice(0, 3);
    $('#lgAtt').innerHTML = (lowQ.length || imp.length) ? `${imp.length ? `<p class="note">From your recent lesson notes:</p><ul class="lst">${imp.map(r => `<li><span class="muted">${esc(fmtDate(r.lesson_date))}</span><span>${esc(r.improve)}</span></li>`).join('')}</ul>` : ''}${lowQ.length ? `<p class="note">Quizzes under 70% average:</p><ul class="lst">${lowQ.map(([k, v]) => `<li><b>${esc(k)}</b><span>${v}%</span></li>`).join('')}</ul>` : ''}` : '<div class="empty"><b>Nothing flagged</b>No low quiz scores or improvement notes yet.</div>';
    $('#lgH').innerHTML = rows.length ? rows.map(r => { const mine = pv.filter(x => x.lesson_note_id === r.id);
      return `<div class="card" data-id="${r.id}"><div class="sec-h"><h4 style="margin:0">${esc(fmtDate(r.lesson_date))} · ${ATT[r.attendance] || ''}</h4><span class="row" style="gap:6px"><button class="btn sm g" data-edit type="button">Edit</button><button class="btn sm g" data-del type="button">Delete</button></span></div>
      <dl>${FIELDS.filter(([k]) => r[k]).map(([k, l]) => `<dt>${l}</dt><dd>${esc(r[k])}</dd>`).join('')}</dl>${mine.map(x => `<div class="lg-priv">🔒 ${esc(x.note)}</div>`).join('')}</div>`; }).join('')
      + (pv.filter(x => !x.lesson_note_id).length ? `<div class="card"><h4>🔒 Other private notes</h4>${pv.filter(x => !x.lesson_note_id).map(x => `<div class="lg-priv">${esc(fmtDate(x.created_at))}: ${esc(x.note)}</div>`).join('')}</div>` : '')
      : '<div class="empty"><div class="ic">📝</div><b>No lessons logged yet</b>Save your first lesson above.</div>';
    $('#lgH').onclick = async e => { const card = e.target.closest('[data-id]'); if (!card) return; const r = rows.find(x => x.id === +card.dataset.id); if (!r) return;
      if (e.target.closest('[data-del]')) { if (!await confirmBox(`Delete the lesson log for ${fmtDate(r.lesson_date)}? Its private note is deleted too.`)) return; const { error: de } = await sb.from('lesson_notes').delete().eq('id', r.id); de ? err(de) : (toast('Deleted'), draw()); }
      if (e.target.closest('[data-edit]')) { editId = r.id; $('#lgD').value = r.lesson_date; $('#lgA').value = r.attendance; FIELDS.forEach(([k]) => { $('#lg_' + k).value = r[k] || ''; }); const pn = pv.find(x => x.lesson_note_id === r.id); $('#lgP').value = pn ? pn.note : ''; $('#lgSave').textContent = 'Update lesson'; $('#lgNew').hidden = false; $('#lgPlan').hidden = true; box.scrollIntoView({ behavior: 'smooth' }); } };
  }
  $('#lgS').onchange = () => { clear(); draw(); };
  $('#lgNew').onclick = () => { clear(); draw(); };
  $('#lgSave').onclick = async () => {
    const row = { student_id: sid(), lesson_date: $('#lgD').value || today(), attendance: $('#lgA').value, updated_at: new Date().toISOString() };
    FIELDS.forEach(([k]) => { row[k] = $('#lg_' + k).value.trim().slice(0, 600); });
    if (!FIELDS.some(([k]) => row[k]) && row.attendance === 'present') return toast('Write at least one thing about the lesson.');
    const btn = $('#lgSave'); btn.disabled = true;
    try {
      let id = editId;
      if (editId) { const { error } = await sb.from('lesson_notes').update(row).eq('id', editId); if (error) throw error; }
      else { const { data, error } = await sb.from('lesson_notes').insert(row).select('id').single(); if (error) throw error; id = data.id; }
      const pn = $('#lgP').value.trim().slice(0, 2000);
      await sb.from('teacher_notes').delete().eq('lesson_note_id', id);
      if (pn) { const { error } = await sb.from('teacher_notes').insert({ student_id: row.student_id, lesson_note_id: id, note: pn }); if (error) throw error; }
      if ($('#lgT').checked && row.homework && !editId) { const { error } = await sb.from('assignments').insert({ student_id: row.student_id, kind: 'task', title: ('Homework: ' + row.homework).slice(0, 100), note: row.homework.slice(0, 500), active: true }); if (error) toast('Lesson saved, but the task could not be added: ' + niceError(error)); }
      toast(editId ? 'Lesson updated ✔' : 'Lesson saved ✔'); clear(); draw();
    } catch (e) { err(e); } finally { btn.disabled = false; }
  };
  draw();
}
window.AGA_ADMIN_TABS = (window.AGA_ADMIN_TABS || []).concat([{ id: 'lg', label: '📝 Lesson log', load: lessonLog }]);
})();
