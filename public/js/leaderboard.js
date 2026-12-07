/* Class leaderboard (points awarded by the teacher). */
(async () => {
const { sb, $, esc, gradeName, header, footer, announcement, requireUser } = window.AGA;
const p = await requireUser();
header('leaderboard', p); await announcement(); footer();
if (window.AGA_CHAT) AGA_CHAT.mount(p);
const main = $('#main');
const { data, error } = await sb.rpc('leaderboard');
if (error) { main.innerHTML = '<div class="msg err">Could not load the leaderboard. Please refresh.</div>'; return; }
if (!data || !data.length) { main.innerHTML = '<h1>Leaderboard</h1><p class="lead">The leaderboard is switched off or nobody has points yet. Check back after your next lesson!</p>'; return; }
const me = data.find(r => r.is_me); const split = data[0] && data[0].mark_points != null;
const top = data.slice(0, 3); const order = [top[1], top[0], top[2]];
main.innerHTML = `<h1>Class leaderboard</h1><p class="lead">${me ? `You are <b>#${me.rank}</b> with <b>${me.total_points}</b> points.` : 'Everyone starts at 0. Every point counts!'}</p>
<div class="card w lb-how"><b>How you get points</b><div class="lb-ways"><div><span>⭐</span><b>Class points</b><small>${esc(AGA.C.TEACHER_NAME || 'Your teacher')} gives these for practice, effort and playing well.</small></div><div><span>📝</span><b>Marks</b><small>Every mark becomes points out of 10. Weekly mark 8/10 = 8 points. Final Test 9/10 = 9 points.</small></div><div><span>🏆</span><b>Total</b><small>Class points + mark points. This is your place on the board.</small></div></div><p class="note">Your own marks and comments are in <a href="account.html">My account</a>.</p></div>
<div class="podium">${order.map((r, i) => r ? `<div class="p${[2, 1, 3][i]}"><div class="medal">${[2, 1, 3][i]}</div><div class="nm">${esc(r.display_name)}</div><div class="pt">${r.total_points} pts</div></div>` : '<div style="visibility:hidden"></div>').join('')}</div>
<div class="row" style="margin-bottom:10px"><label>Show <select id="lbG"><option value="">Everyone</option>${AGA.GRADES.map(g => `<option value="${g[0]}">${g[1]}</option>`).join('')}</select></label></div>
<div class="tbl"><table><thead><tr><th class="num">Place</th><th>Name</th><th>Grade</th>${split ? '<th class="num">⭐ Class</th><th class="num">📝 Marks</th>' : ''}<th class="num">🏆 Total</th></tr></thead><tbody id="lbBody"></tbody></table></div>`;
const draw = () => { const g = $('#lbG').value; $('#lbBody').innerHTML = data.filter(r => !g || r.grade === g).map(r => `<tr class="${r.is_me ? 'me' : ''}"><td class="num"><span class="tag" style="background:${['', '#d4a017', '#9a9a9a', '#b8733a'][r.rank] || 'var(--wood2)'}">${r.rank}</span></td><td>${esc(r.display_name)}${r.is_me ? ' (you)' : ''}</td><td>${esc(gradeName(r.grade))}</td>${split ? `<td class="num">${r.award_points}</td><td class="num">${r.mark_points}</td>` : ''}<td class="num"><b>${r.total_points}</b></td></tr>`).join(''); };
$('#lbG').onchange = draw; draw();
})();
