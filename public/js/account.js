/* My account: profile, password, email, two-step login, my points, results and progress. */
(async () => {
const { sb, $, $$, esc, fmtDate, fmtDT, gradeName, header, footer, announcement, requireUser, toast, showMsg, niceError, settings } = window.AGA;
const p = await requireUser();
header('account', p); await announcement(); footer();
if (window.AGA_CHAT) AGA_CHAT.mount(p);
const main = $('#main');
main.innerHTML = `<h1>Hi, ${esc(p.display_name)}</h1><p class="lead">Your points, results and account settings.</p>
<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr))" id="stats"></div>
<div class="tabs" role="tablist"><button class="on" data-t="points">My points</button><button data-t="class">Class scores</button><button data-t="results">My results</button><button data-t="progress">My progress</button><button data-t="profile">Profile</button><button data-t="security">Password and security</button></div>
<section data-s="points"></section><section data-s="class" hidden></section><section data-s="results" hidden></section><section data-s="progress" hidden></section><section data-s="profile" hidden></section><section data-s="security" hidden></section>`;
$('.tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('.tabs button').forEach(x => x.classList.toggle('on', x === b)); $$('section[data-s]').forEach(s => s.hidden = s.dataset.s !== b.dataset.t); };

const [{ data: pts }, { data: res }, { data: prg }, lb, { data: cls }] = await Promise.all([
  sb.from('points').select('points,category,reason,lesson_date,created_at').eq('student_id', p.id).order('created_at', { ascending: false }),
  sb.from('results').select('kind,ref,score,max_score,created_at').eq('user_id', p.id).order('created_at', { ascending: false }).limit(300),
  sb.from('progress').select('key,stars').eq('user_id', p.id),
  sb.rpc('leaderboard'),
  sb.from('class_scores').select('title,category,score,max_score,comment,lesson_date').eq('student_id', p.id).order('lesson_date', { ascending: false }).limit(300)
]);
const total = (pts || []).reduce((a, r) => a + r.points, 0);
const me = (lb.data || []).find(r => r.is_me);
const avg = res && res.length ? Math.round(res.reduce((a, r) => a + r.score / r.max_score, 0) / res.length * 100) : 0;
$('#stats').innerHTML = [['Leaderboard points', me && me.total_points != null ? me.total_points : total], ['Leaderboard place', me ? '#' + me.rank + ' of ' + lb.data.length : 'Hidden'], ['Quiz and game average', res && res.length ? avg + '%' : 'No tests yet'], ['Packages done', (prg || []).filter(r => !r.key.endsWith('check')).length], ['Grade', gradeName(p.grade)]].map(s => `<div class="stat"><span class="muted">${s[0]}</span><b>${esc(s[1])}</b></div>`).join('');

$('[data-s=points]').innerHTML = pts && pts.length ? `<div class="tbl"><table><thead><tr><th>Date</th><th>Category</th><th class="num">Points</th><th>Comment</th></tr></thead><tbody>${pts.map(r => `<tr><td>${esc(fmtDate(r.lesson_date))}</td><td>${esc(r.category)}</td><td class="num" style="color:${r.points > 0 ? 'var(--good)' : 'var(--bad)'};font-weight:800">${r.points > 0 ? '+' : ''}${r.points}</td><td class="wrap">${esc(r.reason)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No points yet. Your teacher awards points in class.</p>';

{ const S = await settings(); const box = $('[data-s=class]');
  if (S.show_class_scores === false) { box.innerHTML = '<p class="muted">Your teacher keeps class scores private for now.</p>'; }
  else box.innerHTML = cls && cls.length ? `<div class="tbl"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Score</th><th class="num">%</th><th>Comment</th></tr></thead><tbody>${cls.map(r => `<tr><td>${esc(fmtDate(r.lesson_date))}</td><td><b>${esc(r.title)}</b></td><td>${esc(r.category)}</td><td class="num">${+r.score} / ${+r.max_score}</td><td class="num">${Math.round(r.score / r.max_score * 100)}%</td><td class="wrap">${esc(r.comment)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No class scores yet. Your teacher adds these during lessons.</p>'; }
const KIND = { package: 'Lesson package', grade_check: 'Grade Check', test: 'Test', practice: 'Practice', game: 'Game (stars)', assignment: 'Task' };
$('[data-s=results]').innerHTML = res && res.length ? `<div class="tbl"><table><thead><tr><th>When</th><th>Type</th><th>What</th><th class="num">Marks</th><th class="num">%</th></tr></thead><tbody>${res.map(r => `<tr><td>${esc(fmtDT(r.created_at))}</td><td>${esc(KIND[r.kind] || r.kind)}</td><td>${esc(r.ref)}</td><td class="num">${r.score} / ${r.max_score}</td><td class="num">${Math.round(r.score / r.max_score * 100)}%</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No results yet. Finish a package quiz or a test and it appears here.</p>';
const byG = {}; (prg || []).forEach(r => { const g = r.key.split('-')[0]; (byG[g] = byG[g] || []).push(r); });
$('[data-s=progress]').innerHTML = `<div class="grid">${AGA.GRADES.map(([g, n]) => { const L = (byG[g] || []).filter(r => !r.key.endsWith('check')); const ck = (byG[g] || []).find(r => r.key.endsWith('check')); return `<div class="card"><h4>${n}</h4><p>${L.length} of 13 packages done</p><div style="height:10px;border-radius:5px;background:var(--panel2);overflow:hidden"><div style="height:100%;width:${L.length / 13 * 100}%;background:var(--acc)"></div></div><p class="note">Grade Check: ${ck ? '★'.repeat(ck.stars) + '☆'.repeat(3 - ck.stars) : 'not taken'}</p><a href="app.html#course-${g}">Open ${n}</a></div>`; }).join('')}</div>`;

$('[data-s=profile]').innerHTML = `<div class="card w narrow" style="margin:0"><form class="form" id="pf" novalidate><div id="pfMsg" hidden></div>
<label for="pfName">Name on the leaderboard</label><input id="pfName" maxlength="30" value="${esc(p.display_name)}">
<label for="pfUser">Username</label><input id="pfUser" maxlength="20" value="${esc(p.username)}">
<label for="pfGuitar">My guitar</label><select id="pfGuitar"><option value="">Not set</option>${['electric', 'acoustic', 'classical'].map(g => `<option value="${g}" ${p.guitar === g ? 'selected' : ''}>${g[0].toUpperCase() + g.slice(1)}</option>`).join('')}</select>
<p class="note">Grade: <b>${esc(gradeName(p.grade))}</b> (set by your teacher)</p><button class="btn full">Save profile</button></form></div>`;
$('#pf').onsubmit = async e => { e.preventDefault(); const display_name = $('#pfName').value.trim().replace(/[<>]/g, ''), username = $('#pfUser').value.trim().toLowerCase();
  if (display_name.length < 2) return showMsg($('#pfMsg'), 'err', 'Name needs at least 2 characters.'); if (!/^[a-z0-9_]{3,20}$/.test(username)) return showMsg($('#pfMsg'), 'err', 'Username: 3 to 20 small letters, numbers or _.');
  const { error } = await sb.from('profiles').update({ display_name, username, guitar: $('#pfGuitar').value || null }).eq('id', p.id);
  error ? showMsg($('#pfMsg'), 'err', niceError(error)) : showMsg($('#pfMsg'), 'ok', 'Saved.'); };

$('[data-s=security]').innerHTML = `<div class="g2"><div class="card w"><h3>Change password</h3><form class="form" id="pw" novalidate><div id="pwMsg" hidden></div><label for="pw1">New password</label><input id="pw1" type="password" autocomplete="new-password" maxlength="128"><label for="pw2">Type it again</label><input id="pw2" type="password" autocomplete="new-password" maxlength="128"><button class="btn full">Change password</button></form></div>
<div class="card w"><h3>Change email</h3><form class="form" id="em" novalidate><div id="emMsg" hidden></div><p class="note">Current: ${esc(p.email)}</p><label for="em1">New email</label><input id="em1" type="email" maxlength="254"><button class="btn full">Send confirmation</button></form></div>
<div class="card w"><h3>Two-step login</h3><div id="mfa"></div></div>
<div class="card w"><h3>Log out everywhere</h3><p>Signs you out on every phone and computer.</p><button class="btn g" id="outAll">Log out of all devices</button><p class="note" style="margin-top:12px">To delete your account and data, ask ${esc(AGA.C.TEACHER_NAME || 'your teacher')}.</p></div></div>`;
$('#pw').onsubmit = async e => { e.preventDefault(); const a = $('#pw1').value; if (!(a.length >= 10 && /[a-z]/i.test(a) && /\d/.test(a))) return showMsg($('#pwMsg'), 'err', 'At least 10 characters, with letters and numbers.'); if (a !== $('#pw2').value) return showMsg($('#pwMsg'), 'err', 'Passwords do not match.');
  const { error } = await sb.auth.updateUser({ password: a }); error ? showMsg($('#pwMsg'), 'err', niceError(error)) : (showMsg($('#pwMsg'), 'ok', 'Password changed.'), e.target.reset()); };
$('#em').onsubmit = async e => { e.preventDefault(); const v = $('#em1').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return showMsg($('#emMsg'), 'err', 'Enter a valid email.');
  const { error } = await sb.auth.updateUser({ email: v }, { emailRedirectTo: new URL('account.html', location.href).href }); error ? showMsg($('#emMsg'), 'err', niceError(error)) : showMsg($('#emMsg'), 'ok', 'Check both your old and new inbox to confirm the change.'); };
$('#outAll').onclick = async () => { await sb.auth.signOut({ scope: 'global' }); location.replace('index.html'); };

async function mfaUI() {
  const box = $('#mfa'); const { data } = await sb.auth.mfa.listFactors(); const f = (data && data.totp || []).find(x => x.status === 'verified');
  const req = (await window.AGA.settings()).require_twostep !== false;
  if (f && req) { box.innerHTML = '<p class="msg ok">Two-step login is ON and required for every account. You will be asked for a code from your authenticator app when you log in. New phone? Ask your teacher to reset it.</p>'; return; }
  if (f) { box.innerHTML = '<p class="msg ok">Two-step login is ON. You will be asked for a code from your authenticator app when you log in.</p><button class="btn g" id="mfaOff">Turn off</button>'; $('#mfaOff').onclick = async () => { if (!confirm('Turn off two-step login?')) return; const { error } = await sb.auth.mfa.unenroll({ factorId: f.id }); error ? toast(niceError(error)) : (toast('Two-step login turned off'), mfaUI()); }; return; }
  box.innerHTML = `<p>Protect your account with a 6-digit code from an app such as Google Authenticator or Microsoft Authenticator.${p.role === 'admin' ? ' <b>Strongly recommended for the admin account.</b>' : ''}</p><button class="btn" id="mfaOn">Set up two-step login</button>`;
  $('#mfaOn').onclick = async () => {
    // remove half-finished factors first
    (data && data.all || []).filter(x => x.status !== 'verified').forEach(x => sb.auth.mfa.unenroll({ factorId: x.id }));
    const { data: en, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator ' + Date.now() }); if (error) return toast(niceError(error));
    box.innerHTML = `<p>1. Scan this QR code with your authenticator app.</p><img alt="QR code for your authenticator app" width="200" height="200" style="background:#fff;border-radius:12px;padding:8px"><p class="note">Can't scan? Enter this key: <code></code></p><form class="form" id="mfaV"><label for="mfaC">2. Type the 6-digit code it shows</label><input id="mfaC" inputmode="numeric" maxlength="6" autocomplete="one-time-code"><button class="btn full">Turn on</button></form>`;
    box.querySelector('img').src = en.totp.qr_code; box.querySelector('code').textContent = en.totp.secret;
    $('#mfaV').onsubmit = async e => { e.preventDefault(); const { error: er } = await sb.auth.mfa.challengeAndVerify({ factorId: en.id, code: $('#mfaC').value.trim() }); er ? toast('That code did not work. Try the newest code.') : (toast('Two-step login is on'), mfaUI()); };
  };
}

mfaUI();
})();
