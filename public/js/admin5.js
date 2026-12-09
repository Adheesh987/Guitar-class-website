/* Admin: 💰 Tuition. Class calendar (add, move, delete, repeat weekly), attendance, students with fees,
   payments and monthly / yearly fee reports. Everything here is teacher-only (database rules: admin only).
   Classes for students who have a website account are also copied to their "Upcoming lessons". */
(() => {
const { sb, $, esc, toast, niceError } = window.AGA;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const err = e => toast(niceError(e));
const confirmBox = window.confirmBox || (m => Promise.resolve(window.confirm(m)));
const money = n => new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD', maximumFractionDigits: 2 }).format(+n || 0);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ymOf = d => ymd(d).slice(0, 7);
const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STAT = { scheduled: ['🕒', 'Scheduled'], present: ['✅', 'Present'], late: ['⏰', 'Late'], absent: ['❌', 'Absent'], cancelled: ['🚫', 'Cancelled'] };
const COLS = ['#c9a227', '#3a86ff', '#2bb673', '#e63946', '#9b5de5', '#f4a259', '#00b4d8', '#ff70a6', '#64748b', '#06d6a0'];
const monthName = m => { const [y, mo] = m.split('-'); return MONTHS[+mo - 1] + ' ' + y; };

/* fees */
const billable = c => c.status === 'present' || c.status === 'late' || (c.status === 'absent' && c.charge);
const classFee = (c, s) => c.fee_override != null ? +c.fee_override : s && s.fee_type === 'per_lesson' ? +s.fee : 0;

function modal(title, html) { const bg = document.createElement('div'); bg.className = 'modal-bg tu-modal'; bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(title)}</h2><button class="btn sm g" type="button" data-x>✕</button></div><div class="mbody">${html}</div></div>`;
  document.body.appendChild(bg); const close = () => bg.remove(); bg.querySelector('[data-x]').onclick = close; bg.onclick = e => { if (e.target === bg) close(); }; const f = bg.querySelector('input,select,textarea,button:not([data-x])'); f && f.focus(); return { el: bg.querySelector('.mbody'), close }; }

async function tuition({ box, fetchStudents }) {
  const S = { view: 'cal', month: new Date(new Date().getFullYear(), new Date().getMonth(), 1), studs: [], cls: [], pays: [], profiles: [], loadedYear: null, attDay: ymd(new Date()) };
  box.innerHTML = `<div class="tu-sum" id="tuSum"></div>
    <div class="chips tu-tabs" id="tuTabs"><button class="chip" data-v="cal">📅 Calendar</button><button class="chip" data-v="att">✅ Attendance</button><button class="chip" data-v="stu">👥 Students & fees</button><button class="chip" data-v="pay">💵 Payments & reports</button></div>
    <div id="tuBody"><div class="skel" style="height:200px"></div></div>`;
  $('#tuTabs').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; S.view = b.dataset.v; draw(); };

  async function load(force) { const y = S.month.getFullYear();
    if (force || S.loadedYear !== y) {
      const t0 = new Date(y, 0, 1), t1 = new Date(y + 1, 0, 8); t0.setDate(t0.getDate() - 7);
      const [st, cl, pa] = await Promise.all([sb.from('tuition_students').select('*').order('name'), sb.from('tuition_classes').select('*').gte('starts_at', t0.toISOString()).lt('starts_at', t1.toISOString()).order('starts_at').limit(5000), sb.from('tuition_payments').select('*').like('for_month', y + '-%').order('paid_on', { ascending: false }).limit(5000)]);
      const e = st.error || cl.error || pa.error; if (e) { $('#tuBody').innerHTML = /tuition_|does not exist|schema cache/i.test(e.message || '') ? '<div class="msg info">This needs the v11 database update (tuition). Run the v11 part of supabase/schema.sql.</div>' : `<p class="msg err">${esc(niceError(e))}</p>`; return false; }
      S.studs = st.data || []; S.cls = cl.data || []; S.pays = pa.data || []; S.loadedYear = y; }
    if (!S.profiles.length) S.profiles = (await fetchStudents()).filter(p => p.role === 'student' && !p.banned);
    return true; }
  const stu = id => S.studs.find(s => s.id === id);

  /* ---------- money maths ---------- */
  function monthRows(m) { const [y, mo] = m.split('-').map(Number); const end = new Date(y, mo, 0); const now = new Date(); const started = new Date(y, mo - 1, 1) <= now;
    return S.studs.map(s => { const cl = S.cls.filter(c => c.student_id === s.id && ymOf(new Date(c.starts_at)) === m);
      const done = cl.filter(billable), sched = cl.filter(c => c.status === 'scheduled');
      let due, expected; if (s.fee_type === 'monthly') { const on = s.active && new Date(s.start_date) <= end; expected = on ? +s.fee : 0; due = on && started ? +s.fee : 0; }
      else { due = done.reduce((t, c) => t + classFee(c, s), 0); expected = due + sched.reduce((t, c) => t + classFee(c, s), 0); }
      const paid = S.pays.filter(p => p.student_id === s.id && p.for_month === m).reduce((t, p) => t + +p.amount, 0);
      return { s, lessons: done.length, scheduled: sched.length, absent: cl.filter(c => c.status === 'absent').length, due, expected, paid, balance: due - paid }; }).filter(r => r.s.active || r.lessons || r.paid || r.scheduled); }
  const sum = (rows, k) => rows.reduce((t, r) => t + r[k], 0);
  function drawSummary() { const m = ymOf(S.month); const rows = monthRows(m); const act = S.studs.filter(s => s.active).length;
    const y = String(S.month.getFullYear()); const yr = MONTHS.map((_, i) => monthRows(`${y}-${pad(i + 1)}`)); const ytdDue = yr.reduce((t, r) => t + sum(r, 'due'), 0), ytdPaid = S.pays.reduce((t, p) => t + +p.amount, 0);
    $('#tuSum').innerHTML = [['👥', 'Active students', act], ['📅', `Expected in ${MONTHS[S.month.getMonth()]}`, money(sum(rows, 'expected'))], ['🎸', 'Earned so far this month', money(sum(rows, 'due'))], ['💵', 'Collected this month', money(sum(rows, 'paid'))], ['⏳', 'Still to collect (month)', money(Math.max(0, sum(rows, 'due') - sum(rows, 'paid')))], ['📈', `Collected in ${y}`, money(ytdPaid) + `<small> of ${money(ytdDue)} earned</small>`]]
      .map(([i, l, v]) => `<div class="tu-card"><span>${i}</span><div><small>${l}</small><b>${v}</b></div></div>`).join(''); }

  /* ---------- lesson slot sync (so linked students see their next lessons) ---------- */
  async function syncSlot(c) { const s = stu(c.student_id); try {
      if (!s || !s.profile_id || c.status === 'cancelled') { if (c.slot_id) { await sb.from('lesson_slots').delete().eq('id', c.slot_id); await sb.from('tuition_classes').update({ slot_id: null }).eq('id', c.id); c.slot_id = null; } return; }
      if (c.slot_id) await sb.from('lesson_slots').update({ student_id: s.profile_id, starts_at: c.starts_at, minutes: c.minutes }).eq('id', c.slot_id);
      else { const { data } = await sb.from('lesson_slots').insert({ student_id: s.profile_id, starts_at: c.starts_at, minutes: c.minutes, note: 'Guitar lesson' }).select('id').single(); if (data) { c.slot_id = data.id; await sb.from('tuition_classes').update({ slot_id: data.id }).eq('id', c.id); } }
    } catch (e) { /* the lesson still saves even if the copy fails */ } }

  /* ---------- views ---------- */
  function draw() { $$('#tuTabs .chip').forEach(b => b.classList.toggle('on', b.dataset.v === S.view)); drawSummary(); ({ cal: drawCal, att: drawAtt, stu: drawStu, pay: drawPay })[S.view](); }

  function chip(c) { const s = stu(c.student_id) || { name: '?', colour: '#64748b' }; const d = new Date(c.starts_at); if (!STAT[c.status]) c.status = 'scheduled';
    return `<button type="button" class="tu-chip st-${c.status}" draggable="true" data-c="${c.id}" style="--c:${esc(s.colour)}" title="${esc(s.name)} ${hm(d)} (${STAT[c.status][1]})"><b>${hm(d)}</b> ${esc(s.name)} <i>${STAT[c.status][0]}</i></button>`; }

  function drawCal() { const y = S.month.getFullYear(), mo = S.month.getMonth(); const first = new Date(y, mo, 1); const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7)); const today = ymd(new Date());
    const days = Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; }).filter((d, i) => i < 35 || d.getMonth() === mo);
    const byDay = {}; S.cls.forEach(c => { const k = ymd(new Date(c.starts_at)); (byDay[k] = byDay[k] || []).push(c); });
    $('#tuBody').innerHTML = `<div class="tu-bar"><div class="row"><button class="btn sm g" data-nav="-1" aria-label="Previous month">◀</button><h2 style="margin:0;min-width:190px;text-align:center">${MONTHS[mo]} ${y}</h2><button class="btn sm g" data-nav="1" aria-label="Next month">▶</button><button class="btn sm g" data-nav="0">Today</button></div>
      <div class="row"><button class="btn sm" data-add>＋ Add class</button><button class="btn sm g" data-new>＋ New student</button></div></div>
      ${S.studs.length ? '' : '<div class="msg info">Start by adding your students (with their fees), then add classes. Tip: "Add all website students" on the Students tab.</div>'}
      <p class="note">Tap a day to add a class. Tap a class to mark attendance, change the time or delete it. On a computer you can drag a class to another day.</p>
      <div class="tu-cal">${DAYS.map(d => `<div class="tu-dh">${d}</div>`).join('')}${days.map(d => { const k = ymd(d); const list = (byDay[k] || []).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
        return `<div class="tu-day ${d.getMonth() !== mo ? 'out' : ''} ${k === today ? 'today' : ''}" data-d="${k}"><span class="tu-dn">${d.getDate()}</span>${list.map(chip).join('')}</div>`; }).join('')}</div>`;
    const B = $('#tuBody');
    B.querySelectorAll('[data-nav]').forEach(b => b.onclick = async () => { const n = +b.dataset.nav; S.month = n ? new Date(y, mo + n, 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1); if (await load()) draw(); });
    B.querySelector('[data-add]').onclick = () => addClass(ymd(new Date()));
    B.querySelector('[data-new]').onclick = () => editStudent(null);
    B.querySelector('.tu-cal').onclick = e => { const c = e.target.closest('[data-c]'); if (c) return editClass(+c.dataset.c); const d = e.target.closest('[data-d]'); if (d) addClass(d.dataset.d); };
    // drag a class to another day (keeps the same time)
    B.querySelectorAll('[data-c]').forEach(c => c.ondragstart = e => { e.dataTransfer.setData('text/plain', c.dataset.c); e.dataTransfer.effectAllowed = 'move'; });
    B.querySelectorAll('[data-d]').forEach(d => { d.ondragover = e => { e.preventDefault(); d.classList.add('drop'); }; d.ondragleave = () => d.classList.remove('drop');
      d.ondrop = async e => { e.preventDefault(); d.classList.remove('drop'); const id = +e.dataTransfer.getData('text/plain'); const c = S.cls.find(x => x.id === id); if (!c) return; const old = new Date(c.starts_at); const [Y, M, D] = d.dataset.d.split('-').map(Number); const nd = new Date(Y, M - 1, D, old.getHours(), old.getMinutes());
        if (ymd(old) === d.dataset.d) return; const { error } = await sb.from('tuition_classes').update({ starts_at: nd.toISOString() }).eq('id', id); if (error) return err(error); c.starts_at = nd.toISOString(); await syncSlot(c); toast('Moved to ' + nd.toLocaleDateString()); draw(); }; }); }

  function studentOpts(sel) { return S.studs.filter(s => s.active || s.id === sel).map(s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join(''); }
  function addClass(day) { if (!S.studs.some(s => s.active)) { toast('Add a student first.'); return editStudent(null); }
    const m = modal('Add a class', `<form class="form" id="tuAF"><label>Student<select id="tuAS" required>${studentOpts()}</select></label>
      <div class="grid2"><label>Date<input type="date" id="tuAD" value="${day}" required></label><label>Start time<input type="time" id="tuAT" value="16:00" required step="300"></label></div>
      <div class="grid2"><label>Length (minutes)<input type="number" id="tuAM" min="10" max="240" step="5" value="60"></label><label>Repeat every week for<select id="tuAR"><option value="1">Just this once</option>${[4, 8, 12, 16, 26, 52].map(n => `<option value="${n}">${n} weeks</option>`).join('')}</select></label></div>
      <label>Note (optional)<input id="tuAN" maxlength="300" placeholder="e.g. Exam prep"></label><button class="btn full">Add class</button></form>`);
    const setLen = () => { const s = stu(+$('#tuAS').value); if (s) $('#tuAM').value = s.lesson_minutes; }; $('#tuAS').onchange = setLen; setLen();
    $('#tuAF').onsubmit = async e => { e.preventDefault(); const sid = +$('#tuAS').value, n = +$('#tuAR').value, mins = Math.max(10, Math.min(240, +$('#tuAM').value || 60)); const [Y, M, D] = $('#tuAD').value.split('-').map(Number); const [h, mi] = $('#tuAT').value.split(':').map(Number);
      const series = n > 1 ? 's' + Date.now().toString(36) : null; const rows = Array.from({ length: n }, (_, i) => ({ student_id: sid, starts_at: new Date(Y, M - 1, D + i * 7, h, mi).toISOString(), minutes: mins, series, status: 'scheduled', charge: true, note: $('#tuAN').value.trim().slice(0, 300) }));
      const clash = rows.filter(r => S.cls.some(c => c.status !== 'cancelled' && Math.abs(new Date(c.starts_at) - new Date(r.starts_at)) < Math.max(c.minutes, r.minutes) * 60000));
      if (clash.length && !await confirmBox(`${clash.length} of these overlap another class. Add anyway?`)) return;
      const btn = e.submitter || $('#tuAF button'); btn.disabled = true; const { data, error } = await sb.from('tuition_classes').insert(rows).select('*'); btn.disabled = false; if (error) return err(error);
      S.cls.push(...(data || [])); m.close(); toast(n > 1 ? `${n} weekly classes added ✔` : 'Class added ✔'); for (const c of data || []) await syncSlot(c); draw(); }; }

  function editClass(id) { const c = S.cls.find(x => x.id === id); if (!c) return; const s = stu(c.student_id) || {}; const d = new Date(c.starts_at);
    const m = modal(`${s.name || 'Class'} · ${d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}`, `<p class="note">Attendance</p><div class="tu-stat">${Object.entries(STAT).map(([k, v]) => `<button type="button" class="btn sm ${c.status === k ? '' : 'g'}" data-s="${k}">${v[0]} ${v[1]}</button>`).join('')}</div>
      <label class="check" id="tuChW" ${c.status === 'absent' ? '' : 'hidden'}><input type="checkbox" id="tuCh" ${c.charge ? 'checked' : ''}> Still charge for this missed lesson</label>
      <form class="form" id="tuEF"><div class="grid2"><label>Date<input type="date" id="tuED" value="${ymd(d)}"></label><label>Start time<input type="time" id="tuET" value="${hm(d)}" step="300"></label></div>
      <div class="grid2"><label>Length (minutes)<input type="number" id="tuEM" min="10" max="240" step="5" value="${c.minutes}"></label><label>Fee for this lesson (S$)<input type="number" id="tuEF2" min="0" step="0.5" placeholder="${s.fee_type === 'per_lesson' ? s.fee : 'Monthly fee'}" value="${c.fee_override ?? ''}"></label></div>
      <label>Note<input id="tuEN" maxlength="300" value="${esc(c.note)}"></label><button class="btn full">Save changes</button></form>
      <div class="row" style="margin-top:10px;justify-content:space-between"><button class="btn sm g" type="button" data-del>🗑 Delete this class</button>${c.series ? '<button class="btn sm g" type="button" data-dels>🗑 Delete this and later weeks</button>' : ''}</div>`);
    let status = c.status;
    m.el.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { status = b.dataset.s; m.el.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('g', x !== b)); $('#tuChW').hidden = status !== 'absent';
      const { error } = await sb.from('tuition_classes').update({ status, charge: status === 'absent' ? $('#tuCh').checked : true }).eq('id', c.id); if (error) return err(error); c.status = status; c.charge = status === 'absent' ? $('#tuCh').checked : true; await syncSlot(c); toast(STAT[status][1] + ' ✔'); draw(); });
    $('#tuCh').onchange = async () => { const { error } = await sb.from('tuition_classes').update({ charge: $('#tuCh').checked }).eq('id', c.id); if (error) return err(error); c.charge = $('#tuCh').checked; draw(); };
    $('#tuEF').onsubmit = async e => { e.preventDefault(); const [Y, M, D] = $('#tuED').value.split('-').map(Number); const [h, mi] = $('#tuET').value.split(':').map(Number); const fo = $('#tuEF2').value === '' ? null : Math.max(0, +$('#tuEF2').value);
      const up = { starts_at: new Date(Y, M - 1, D, h, mi).toISOString(), minutes: Math.max(10, Math.min(240, +$('#tuEM').value || 60)), fee_override: fo, note: $('#tuEN').value.trim().slice(0, 300) };
      const { error } = await sb.from('tuition_classes').update(up).eq('id', c.id); if (error) return err(error); Object.assign(c, up); await syncSlot(c); m.close(); toast('Saved ✔'); draw(); };
    m.el.querySelector('[data-del]').onclick = async () => { if (!await confirmBox('Delete this class? (Use "Cancelled" instead if you want to keep a record.)')) return; if (c.slot_id) await sb.from('lesson_slots').delete().eq('id', c.slot_id); const { error } = await sb.from('tuition_classes').delete().eq('id', c.id); if (error) return err(error); S.cls = S.cls.filter(x => x !== c); m.close(); toast('Deleted'); draw(); };
    const ds = m.el.querySelector('[data-dels]'); if (ds) ds.onclick = async () => { const later = S.cls.filter(x => x.series === c.series && x.starts_at >= c.starts_at); if (!await confirmBox(`Delete ${later.length} classes (this one and every later week in the series)?`)) return;
      const slots = later.map(x => x.slot_id).filter(Boolean); if (slots.length) await sb.from('lesson_slots').delete().in('id', slots); const { error } = await sb.from('tuition_classes').delete().in('id', later.map(x => x.id)); if (error) return err(error); S.cls = S.cls.filter(x => !later.includes(x)); m.close(); toast(later.length + ' classes deleted'); draw(); }; }

  function drawAtt() { const day = S.attDay; const list = S.cls.filter(c => ymd(new Date(c.starts_at)) === day).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    const now = new Date(); const old = S.cls.filter(c => c.status === 'scheduled' && new Date(c.starts_at) < now && ymd(new Date(c.starts_at)) !== day).sort((a, b) => b.starts_at.localeCompare(a.starts_at)).slice(0, 40);
    const row = c => { const s = stu(c.student_id) || {}; const d = new Date(c.starts_at); return `<div class="tu-arow" data-c="${c.id}" style="--c:${esc(s.colour || '#64748b')}"><div><b>${esc(s.name || '?')}</b><small>${d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })} · ${hm(d)} · ${c.minutes} min</small></div><div class="tu-stat">${['present', 'late', 'absent', 'cancelled'].map(k => `<button type="button" class="btn sm ${c.status === k ? '' : 'g'}" data-s="${k}" title="${STAT[k][1]}">${STAT[k][0]}<span> ${STAT[k][1]}</span></button>`).join('')}</div></div>`; };
    $('#tuBody').innerHTML = `<div class="tu-bar"><div class="row"><label style="margin:0">Day <input type="date" id="tuAtD" value="${day}"></label><button class="btn sm g" data-today>Today</button></div><button class="btn sm" data-add>＋ Add class on this day</button></div>
      <div class="card w"><h3 style="margin-top:0">Classes on ${new Date(day + 'T00:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>${list.length ? list.map(row).join('') : '<div class="empty"><b>No classes this day</b></div>'}</div>
      ${old.length ? `<div class="card w"><h3 style="margin-top:0">⚠️ Not marked yet (${old.length})</h3><p class="note">Past classes still showing "Scheduled". Mark them so the fees add up correctly.</p>${old.map(row).join('')}</div>` : ''}`;
    const B = $('#tuBody'); $('#tuAtD').onchange = e => { S.attDay = e.target.value || ymd(new Date()); drawAtt(); }; B.querySelector('[data-today]').onclick = () => { S.attDay = ymd(new Date()); drawAtt(); }; B.querySelector('[data-add]').onclick = () => addClass(S.attDay);
    B.onclick = async e => { const b = e.target.closest('[data-s]'); if (!b) return; const id = +b.closest('[data-c]').dataset.c; const c = S.cls.find(x => x.id === id); if (!c) return; const st = b.dataset.s;
      const { error } = await sb.from('tuition_classes').update({ status: st, charge: true }).eq('id', id); if (error) return err(error); c.status = st; c.charge = true; await syncSlot(c); toast(`${(stu(c.student_id) || {}).name}: ${STAT[st][1]}`); drawSummary(); drawAtt(); }; }

  function drawStu() { const m = ymOf(S.month); const rows = monthRows(m); const by = Object.fromEntries(rows.map(r => [r.s.id, r]));
    $('#tuBody').innerHTML = `<div class="tu-bar"><div class="row"><button class="btn sm" data-new>＋ New student</button><button class="btn sm g" data-imp>Add all website students</button></div><span class="muted">Figures for ${monthName(m)}</span></div>
      <div class="tbl"><table><thead><tr><th>Student</th><th>Fee</th><th class="num">Lessons done</th><th class="num">Still booked</th><th class="num">Due</th><th class="num">Paid</th><th class="num">Balance</th><th></th></tr></thead><tbody>${S.studs.map(s => { const r = by[s.id] || { lessons: 0, scheduled: 0, due: 0, paid: 0, balance: 0 };
        return `<tr data-s="${s.id}" class="${s.active ? '' : 'muted'}"><td><span class="tu-dot" style="--c:${esc(s.colour)}"></span><b>${esc(s.name)}</b>${s.profile_id ? ' <small class="tag">website</small>' : ''}${s.active ? '' : ' <small class="tag">inactive</small>'}${s.contact ? `<br><small class="muted">${esc(s.contact)}</small>` : ''}</td><td>${money(s.fee)}<br><small class="muted">${s.fee_type === 'monthly' ? 'per month' : 'per lesson'}</small></td><td class="num">${r.lessons}</td><td class="num">${r.scheduled}</td><td class="num">${money(r.due)}</td><td class="num">${money(r.paid)}</td><td class="num"><b class="${r.balance > 0.005 ? 'tu-owe' : 'tu-ok'}">${money(r.balance)}</b></td><td><button class="btn sm g" data-edit>Edit</button> <button class="btn sm" data-pay>＋ Payment</button></td></tr>`; }).join('') || '<tr><td colspan="8"><div class="empty"><b>No students yet</b>Add your first student.</div></td></tr>'}</tbody></table></div>`;
    const B = $('#tuBody'); B.querySelector('[data-new]').onclick = () => editStudent(null);
    B.querySelector('[data-imp]').onclick = async () => { const have = new Set(S.studs.map(s => s.profile_id).filter(Boolean)); const add = S.profiles.filter(p => p.approved && !have.has(p.id)); if (!add.length) return toast('Every website student is already here.');
      if (!await confirmBox(`Add ${add.length} website student${add.length > 1 ? 's' : ''}? Their fee starts at $0, so edit each one to set it.`)) return; const { data, error } = await sb.from('tuition_students').insert(add.map((p, i) => ({ name: p.display_name.slice(0, 80), profile_id: p.id, colour: COLS[(S.studs.length + i) % COLS.length] }))).select('*'); if (error) return err(error); S.studs.push(...(data || [])); S.studs.sort((a, b) => a.name.localeCompare(b.name)); toast(add.length + ' students added ✔'); draw(); };
    B.querySelector('tbody').onclick = e => { const tr = e.target.closest('[data-s]'); if (!tr) return; const s = stu(+tr.dataset.s); if (e.target.closest('[data-edit]')) editStudent(s); if (e.target.closest('[data-pay]')) addPayment(s); }; }

  function editStudent(s) { const linked = new Set(S.studs.filter(x => x !== s).map(x => x.profile_id).filter(Boolean)); const isNew = !s; s = s || { name: '', profile_id: null, contact: '', fee_type: 'per_lesson', fee: 0, lesson_minutes: 60, colour: COLS[S.studs.length % COLS.length], active: true, start_date: ymd(new Date()), notes: '' };
    const m = modal(isNew ? 'New student' : 'Edit ' + s.name, `<form class="form" id="tuSF"><label>Name<input id="tuSN" maxlength="80" required value="${esc(s.name)}"></label>
      <label>Website account (optional)<select id="tuSP"><option value="">Not linked</option>${S.profiles.filter(p => !linked.has(p.id)).map(p => `<option value="${esc(p.id)}" ${p.id === s.profile_id ? 'selected' : ''}>${esc(p.display_name)}</option>`).join('')}</select></label>
      <div class="grid2"><label>Fee type<select id="tuSFT"><option value="per_lesson" ${s.fee_type === 'per_lesson' ? 'selected' : ''}>Per lesson</option><option value="monthly" ${s.fee_type === 'monthly' ? 'selected' : ''}>Fixed per month</option></select></label><label>Fee (S$)<input type="number" id="tuSFe" min="0" step="0.5" value="${s.fee}"></label></div>
      <div class="grid2"><label>Usual lesson length (minutes)<input type="number" id="tuSL" min="10" max="240" step="5" value="${s.lesson_minutes}"></label><label>Colour on the calendar<input type="color" id="tuSC" value="${esc(s.colour)}"></label></div>
      <div class="grid2"><label>Parent / contact (optional)<input id="tuSCt" maxlength="120" value="${esc(s.contact)}" placeholder="e.g. Mum: 9123 4567"></label><label>Started on<input type="date" id="tuSD" value="${s.start_date}"></label></div>
      <label>Notes<textarea id="tuSNo" maxlength="500">${esc(s.notes)}</textarea></label><label class="check"><input type="checkbox" id="tuSA" ${s.active ? 'checked' : ''}> Active student (untick when they stop lessons; history is kept)</label>
      <button class="btn full">${isNew ? 'Add student' : 'Save'}</button></form>${isNew ? '' : '<button class="btn sm g" type="button" data-del style="margin-top:10px">🗑 Delete student and all their classes and payments</button>'}`);
    const pp = $('#tuSP'); pp.onchange = () => { const p = S.profiles.find(x => x.id === pp.value); if (p && !$('#tuSN').value) $('#tuSN').value = p.display_name; };
    $('#tuSF').onsubmit = async e => { e.preventDefault(); const row = { name: $('#tuSN').value.trim().slice(0, 80), profile_id: pp.value || null, fee_type: $('#tuSFT').value, fee: Math.max(0, +$('#tuSFe').value || 0), lesson_minutes: Math.max(10, Math.min(240, +$('#tuSL').value || 60)), colour: /^#[0-9a-f]{6}$/i.test($('#tuSC').value) ? $('#tuSC').value : '#c9a227', contact: $('#tuSCt').value.trim().slice(0, 120), start_date: $('#tuSD').value || ymd(new Date()), notes: $('#tuSNo').value.trim().slice(0, 500), active: $('#tuSA').checked };
      if (!row.name) return toast('Please add a name.');
      if (isNew) { const { data, error } = await sb.from('tuition_students').insert(row).select('*').single(); if (error) return err(error); S.studs.push(data); }
      else { const { error } = await sb.from('tuition_students').update(row).eq('id', s.id); if (error) return err(error); const relink = s.profile_id !== row.profile_id; Object.assign(s, row); if (relink) for (const c of S.cls.filter(c => c.student_id === s.id && new Date(c.starts_at) > new Date())) await syncSlot(c); }
      S.studs.sort((a, b) => a.name.localeCompare(b.name)); m.close(); toast(isNew ? 'Student added ✔' : 'Saved ✔'); draw(); };
    const del = m.el.querySelector('[data-del]'); if (del) del.onclick = async () => { if (!await confirmBox(`Delete ${s.name}? This removes all their classes and payment records. (Untick "Active" instead to keep the history.)`)) return;
      const slots = S.cls.filter(c => c.student_id === s.id && c.slot_id).map(c => c.slot_id); if (slots.length) await sb.from('lesson_slots').delete().in('id', slots); const { error } = await sb.from('tuition_students').delete().eq('id', s.id); if (error) return err(error); S.studs = S.studs.filter(x => x !== s); S.cls = S.cls.filter(c => c.student_id !== s.id); S.pays = S.pays.filter(p => p.student_id !== s.id); m.close(); toast('Deleted'); draw(); }; }

  function addPayment(s, month) { month = month || ymOf(S.month); const r = monthRows(month).find(x => x.s.id === s.id); const owed = r ? Math.max(0, r.balance) : 0;
    const m = modal('Payment from ' + s.name, `<form class="form" id="tuPF"><div class="grid2"><label>Amount (S$)<input type="number" id="tuPA" min="0.5" step="0.5" required value="${owed ? owed.toFixed(2) : s.fee}"></label><label>For the month<input type="month" id="tuPM" value="${month}" required></label></div>
      <div class="grid2"><label>Paid on<input type="date" id="tuPD" value="${ymd(new Date())}"></label><label>Method<select id="tuPMe"><option>PayNow</option><option>Cash</option><option>Bank transfer</option><option>Other</option></select></label></div>
      <label>Note (optional)<input id="tuPN" maxlength="200"></label><button class="btn full">Save payment</button></form>`);
    $('#tuPF').onsubmit = async e => { e.preventDefault(); const amt = +$('#tuPA').value; if (!(amt > 0)) return toast('Enter an amount.'); const row = { student_id: s.id, amount: Math.round(amt * 100) / 100, for_month: $('#tuPM').value, paid_on: $('#tuPD').value || ymd(new Date()), method: $('#tuPMe').value, note: $('#tuPN').value.trim().slice(0, 200) };
      const { data, error } = await sb.from('tuition_payments').insert(row).select('*').single(); if (error) return err(error); if (row.for_month.startsWith(String(S.loadedYear))) S.pays.unshift(data); m.close(); toast(money(row.amount) + ' recorded ✔'); draw(); }; }

  function drawPay() { const y = String(S.month.getFullYear()); const m = ymOf(S.month); const rows = monthRows(m);
    const yr = MONTHS.map((n, i) => { const mm = `${y}-${pad(i + 1)}`; const r = monthRows(mm); return { mm, n, expected: sum(r, 'expected'), due: sum(r, 'due'), paid: sum(r, 'paid'), lessons: sum(r, 'lessons'), studs: r.filter(x => x.lessons || x.due).length }; });
    const T = k => yr.reduce((t, r) => t + r[k], 0); const maxV = Math.max(1, ...yr.map(r => Math.max(r.due, r.paid, r.expected)));
    $('#tuBody').innerHTML = `<div class="tu-bar"><div class="row"><button class="btn sm g" data-nav="-1">◀</button><b style="min-width:150px;text-align:center">${monthName(m)}</b><button class="btn sm g" data-nav="1">▶</button></div><button class="btn sm g" data-csv>⬇ Download ${y} (CSV)</button></div>
      <div class="card w"><h3 style="margin-top:0">${monthName(m)}</h3><div class="tbl"><table><thead><tr><th>Student</th><th class="num">Lessons</th><th class="num">Due</th><th class="num">Paid</th><th class="num">Balance</th><th></th></tr></thead><tbody>${rows.map(r => `<tr data-s="${r.s.id}"><td><span class="tu-dot" style="--c:${esc(r.s.colour)}"></span>${esc(r.s.name)}</td><td class="num">${r.lessons}${r.scheduled ? ` <small class="muted">+${r.scheduled} booked</small>` : ''}</td><td class="num">${money(r.due)}</td><td class="num">${money(r.paid)}</td><td class="num"><b class="${r.balance > 0.005 ? 'tu-owe' : 'tu-ok'}">${money(r.balance)}</b></td><td><button class="btn sm" data-pay>＋ Payment</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No students this month.</td></tr>'}
        <tr class="tu-total"><td><b>Total (${rows.length} students)</b></td><td class="num"><b>${sum(rows, 'lessons')}</b></td><td class="num"><b>${money(sum(rows, 'due'))}</b></td><td class="num"><b>${money(sum(rows, 'paid'))}</b></td><td class="num"><b>${money(sum(rows, 'due') - sum(rows, 'paid'))}</b></td><td></td></tr></tbody></table></div>
        <h4>Payments recorded for ${monthName(m)}</h4>${S.pays.filter(p => p.for_month === m).map(p => `<div class="tu-pay" data-p="${p.id}"><span><b>${money(p.amount)}</b> · ${esc((stu(p.student_id) || {}).name || '?')} · ${esc(p.method)} · paid ${esc(new Date(p.paid_on + 'T00:00').toLocaleDateString())}${p.note ? ' · ' + esc(p.note) : ''}</span><button class="btn sm g" data-delp aria-label="Delete payment">🗑</button></div>`).join('') || '<p class="muted">None yet.</p>'}</div>
      <div class="card w"><h3 style="margin-top:0">${y} overview</h3><div class="tu-chart">${yr.map(r => `<div class="tu-col" title="${r.n}: earned ${money(r.due)}, collected ${money(r.paid)}"><div class="tu-bars"><i class="e" style="height:${r.expected / maxV * 100}%"></i><i class="d" style="height:${r.due / maxV * 100}%"></i><i class="p" style="height:${r.paid / maxV * 100}%"></i></div><small>${r.n.slice(0, 3)}</small></div>`).join('')}</div>
        <p class="note"><span class="tu-key e"></span> Expected (incl. booked) <span class="tu-key d"></span> Earned (lessons taught) <span class="tu-key p"></span> Collected</p>
        <div class="tbl"><table><thead><tr><th>Month</th><th class="num">Students</th><th class="num">Lessons</th><th class="num">Expected</th><th class="num">Earned</th><th class="num">Collected</th><th class="num">Outstanding</th></tr></thead><tbody>${yr.map(r => `<tr><td>${r.n}</td><td class="num">${r.studs}</td><td class="num">${r.lessons}</td><td class="num">${money(r.expected)}</td><td class="num">${money(r.due)}</td><td class="num">${money(r.paid)}</td><td class="num">${money(r.due - r.paid)}</td></tr>`).join('')}
        <tr class="tu-total"><td><b>${y} total</b></td><td></td><td class="num"><b>${T('lessons')}</b></td><td class="num"><b>${money(T('expected'))}</b></td><td class="num"><b>${money(T('due'))}</b></td><td class="num"><b>${money(T('paid'))}</b></td><td class="num"><b>${money(T('due') - T('paid'))}</b></td></tr></tbody></table></div></div>`;
    const B = $('#tuBody'); B.querySelectorAll('[data-nav]').forEach(b => b.onclick = async () => { S.month = new Date(S.month.getFullYear(), S.month.getMonth() + +b.dataset.nav, 1); if (await load()) draw(); });
    B.onclick = async e => { const tr = e.target.closest('[data-s]'); if (tr && e.target.closest('[data-pay]')) return addPayment(stu(+tr.dataset.s), m);
      const dp = e.target.closest('[data-delp]'); if (dp) { const id = +dp.closest('[data-p]').dataset.p; if (!await confirmBox('Delete this payment record?')) return; const { error } = await sb.from('tuition_payments').delete().eq('id', id); if (error) return err(error); S.pays = S.pays.filter(p => p.id !== id); toast('Deleted'); draw(); } };
    B.querySelector('[data-csv]').onclick = () => { const q = v => `"${String(v).replace(/"/g, '""')}"`; const lines = [['Month', 'Student', 'Lessons', 'Due', 'Paid', 'Balance'].join(',')];
      MONTHS.forEach((_, i) => { const mm = `${y}-${pad(i + 1)}`; monthRows(mm).forEach(r => lines.push([mm, q(r.s.name), r.lessons, r.due.toFixed(2), r.paid.toFixed(2), r.balance.toFixed(2)].join(','))); });
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' })); a.download = `tuition-${y}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }; }

  if (await load(true)) draw();
}
window.AGA_ADMIN_TABS = (window.AGA_ADMIN_TABS || []).concat([{ id: 'tu', label: '💰 Tuition & attendance', load: tuition }]);
})();
