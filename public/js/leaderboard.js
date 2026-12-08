/* Class leaderboard: weekly, monthly and all-time XP, with a top-3 podium and a grade filter so it stays fair. */
(async () => {
const { sb, $, $$, esc, gradeName, header, footer, announcement, requireUser } = window.AGA;
const p = await requireUser();
header('leaderboard', p); await announcement(); footer();
if (window.AGA_CHAT) AGA_CHAT.mount(p);
const G = window.GAMIFY; const main = $('#main'); const T = esc(AGA.C.TEACHER_NAME || 'your teacher');
let period = 'week', grade = '', cache = {}, legacy = false;
main.innerHTML = `<div class="lb-head"><div><h1>Leaderboard</h1><p class="lead" id="lbLead">Loading...</p></div>
  <div class="lb-ctl"><div class="seg" role="tablist" aria-label="Time period">${[['week', 'This week'], ['month', 'This month'], ['all', 'All time']].map(([k, n]) => `<button type="button" role="tab" data-p="${k}" class="${k === period ? 'on' : ''}">${n}</button>`).join('')}</div>
  <select id="lbG" aria-label="Grade"><option value="">All grades</option><option value="mine">My grade only</option>${AGA.GRADES.map(g => `<option value="${g[0]}">${g[1]}</option>`).join('')}</select></div></div>
 <div id="lbPod"></div><div id="lbList"><div class="skel" style="height:240px"></div></div>
 <details class="card w lb-how"><summary><b>How XP works</b> and why it is fair</summary><div class="lb-ways">
  <div><span>⭐</span><b>Class points</b><small>${T} gives these in class. 1 point = 10 XP.</small></div>
  <div><span>📝</span><b>Marks</b><small>Weekly marks and Final Test marks. 8/10 = 80 XP.</small></div>
  <div><span>🎮</span><b>Practice</b><small>Quizzes, games and tests: 5 to 15 XP each (max 150 a day), plus 1 XP per minute practising (max 60 a day).</small></div></div>
  <p class="note">The weekly board starts fresh every Monday, so anyone can win it, whatever their grade. Use "My grade only" to compare with players at your level.</p></details>`;
async function load() { if (cache[period]) return cache[period];
  const r = await sb.rpc('leaderboard_xp', { period });
  if (!r.error) return cache[period] = r.data || [];
  // the XP update has not been installed yet: fall back to the older points board
  legacy = true; const o = await sb.rpc('leaderboard'); if (o.error) throw o.error;
  return cache[period] = (o.data || []).map(x => ({ ...x, xp: x.total_points, award_xp: x.award_points, mark_xp: x.mark_points, practice_xp: 0, streak: 0 })); }
async function draw() { $$('.seg button').forEach(b => b.classList.toggle('on', b.dataset.p === period));
  let data; try { data = await load(); } catch (e) { $('#lbList').innerHTML = '<div class="msg err">Could not load the leaderboard. Please refresh.</div>'; return; }
  const g = grade === 'mine' ? p.grade : grade; const rows = data.filter(r => !g || r.grade === g).map((r, i, a) => ({ ...r, place: i && a[i - 1].xp === r.xp ? null : i + 1 }));
  let pl = 0; rows.forEach(r => { r.place = r.place || pl; pl = r.place; });
  const me = rows.find(r => r.is_me); const unit = legacy ? 'pts' : 'XP';
  $('#lbLead').innerHTML = !data.length ? 'The leaderboard is switched off right now.' : me ? `You are <b>#${me.place}</b> ${period === 'week' ? 'this week' : period === 'month' ? 'this month' : 'overall'} with <b>${me.xp.toLocaleString()} ${unit}</b>.${me.place > 1 ? ` ${(rows[me.place - 2].xp - me.xp + 1).toLocaleString()} ${unit} to move up!` : ' You are on top! 👑'}` : 'Everyone starts at 0. Every lesson counts!';
  if (!rows.length) { $('#lbPod').innerHTML = ''; $('#lbList').innerHTML = `<div class="empty"><div class="ic">🏁</div><b>No one here yet</b>${period === 'week' ? 'A new week has started. Be the first on the board!' : 'Try another grade or time period.'}</div>`; return; }
  const top = rows.slice(0, 3); const order = [top[1], top[0], top[2]];
  const ini = n => esc((n || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase());
  $('#lbPod').innerHTML = `<div class="pod">${order.map((r, i) => { const k = [2, 1, 3][i]; return r ? `<div class="pod-c p${k} ${r.is_me ? 'me' : ''}"><div class="pod-av${window.ART ? ' av-art' : ''}">${window.ART ? ART.avatar(r.display_name) : ini(r.display_name)}<span>${['', '🥇', '🥈', '🥉'][k]}</span></div><b>${esc(r.display_name)}</b><small>${esc(gradeName(r.grade))}${legacy ? '' : ' · Lv ' + G.levelOf(period === 'all' ? r.xp : r.xp).level}</small><div class="pod-xp">${r.xp.toLocaleString()} ${unit}</div><div class="pod-step">${k}</div></div>` : '<div class="pod-c empty-slot"></div>'; }).join('')}</div>`;
  const max = Math.max(1, rows[0].xp);
  $('#lbList').innerHTML = `<ol class="lb-list">${rows.map(r => `<li class="${r.is_me ? 'me' : ''}"><span class="lb-rank r${r.place}">${r.place}</span><span class="lb-av${window.ART ? ' av-art' : ''}">${window.ART ? ART.avatar(r.display_name) : ini(r.display_name)}</span><div class="lb-nm"><b>${esc(r.display_name)}${r.is_me ? ' <span class="tag o">You</span>' : ''}</b><small>${esc(gradeName(r.grade))}${r.streak ? ` · 🔥 ${r.streak}` : ''}</small><div class="pbar"><i style="width:${Math.max(2, r.xp / max * 100)}%"></i></div></div>
   <div class="lb-parts" title="Class points, marks and practice">${legacy ? '' : `<span>⭐ ${r.award_xp}</span><span>📝 ${r.mark_xp}</span><span>🎮 ${r.practice_xp}</span>`}</div><b class="lb-xp">${r.xp.toLocaleString()}<small> ${unit}</small></b></li>`).join('')}</ol>`; }
main.querySelector('.seg').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { period = b.dataset.p; draw(); } };
$('#lbG').onchange = e => { grade = e.target.value; draw(); };
draw();
})();
