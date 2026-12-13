/* Admin: 🔔 Send a message. Pops up for students in the app and on their phones
   (if they turned alerts on). Automatic alerts already go out for new tasks, marks,
   points, class bookings, announcements and new sign-ups. */
(() => {
const { sb, $, esc, toast, niceError, GRADES, gradeName } = window.AGA;
async function messages(ctx) { const el = ctx.box;
  const [{ data: st }, { count: subs }] = await Promise.all([
    sb.from('profiles').select('id,display_name,grade').eq('role', 'student').eq('approved', true).eq('banned', false).order('display_name'),
    sb.from('push_subs').select('id', { count: 'exact', head: true })]);
  const grades = (GRADES || []).map(g => g[0]);
  el.innerHTML = `<div class="card w"><h3 style="margin-top:0">🔔 Send a message</h3>
  <p class="muted">It pops up at the top right of the app, shows under the 🔔 bell, and arrives on phones and computers where students turned alerts on.</p>
  <form class="form" id="ntF" novalidate><div id="ntMsg" hidden></div>
  <label for="ntWho">Send to</label><select id="ntWho"><option value="all">Everyone</option><optgroup label="A grade">${grades.map(g => `<option value="g:${g}">${esc(gradeName(g))}</option>`).join('')}</optgroup><optgroup label="One student">${(st || []).map(s => `<option value="s:${s.id}">${esc(s.display_name)} (${esc(gradeName(s.grade))})</option>`).join('')}</optgroup></select>
  <label for="ntT">Title</label><input id="ntT" maxlength="80" placeholder="e.g. No class this Saturday" required>
  <label for="ntB">Message <small class="muted">(optional)</small></label><textarea id="ntB" maxlength="300" rows="3" placeholder="e.g. Practise the A minor pentatonic shapes 1 and 2."></textarea>
  <label for="ntU">When they tap it, open</label><select id="ntU"><option value="app.html">The learning app</option><option value="homework.html">Homework</option><option value="leaderboard.html">Leaderboard</option><option value="points.html">My points</option><option value="account.html">My account (classes)</option><option value="app.html#scales">Scales</option><option value="app.html#songs">Songs</option></select>
  <button class="btn full">Send now</button></form>
  <p class="note" style="margin-top:10px">${subs ? `Your own alerts: ${subs} device(s) on.` : ''} Automatic alerts already go out for: new tasks and homework, homework marked, points given, classes booked, announcements, students accepted, and (to you) new sign-ups and homework handed in.</p></div>`;
  $('#ntF').onsubmit = async e => { e.preventDefault(); const t = $('#ntT').value.trim(); if (t.length < 2) return toast('Please add a title.');
    const w = $('#ntWho').value; const args = { p_title: t, p_body: $('#ntB').value.trim(), p_url: $('#ntU').value, p_student: w.startsWith('s:') ? w.slice(2) : null, p_grade: w.startsWith('g:') ? w.slice(2) : null };
    const b = e.target.querySelector('button'); b.disabled = true;
    const { data, error } = await sb.rpc('notify_send', args); b.disabled = false;
    if (error) return toast(niceError(error));
    toast(data ? `Sent to ${data} student${data === 1 ? '' : 's'}.` : 'Nobody matched. Check who you are sending to.'); if (data) { $('#ntT').value = ''; $('#ntB').value = ''; } };
}
window.AGA_ADMIN_TABS = (window.AGA_ADMIN_TABS || []).concat([{ id: 'nt', label: '🔔 Send a message', load: messages }]);
})();
