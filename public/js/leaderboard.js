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
const me = data.find(r => r.is_me);
const top = data.slice(0, 3); const order = [top[1], top[0], top[2]];
main.innerHTML = `<h1>Class leaderboard</h1><p class="lead">Points are awarded by ${esc(AGA.C.TEACHER_NAME || 'your teacher')} for practice, effort and performance.${me ? ` You are <b>#${me.rank}</b> with <b>${me.total_points}</b> points.` : ''}</p>
<div class="podium">${order.map((r, i) => r ? `<div class="p${[2, 1, 3][i]}"><div class="medal">${[2, 1, 3][i]}</div><div class="nm">${esc(r.display_name)}</div><div class="pt">${r.total_points} pts</div></div>` : '<div style="visibility:hidden"></div>').join('')}</div>
<div class="row" style="margin-bottom:10px"><label>Show <select id="lbG"><option value="">Everyone</option>${AGA.GRADES.map(g => `<option value="${g[0]}">${g[1]}</option>`).join('')}</select></label></div>
<div class="tbl"><table><thead><tr><th class="num">Place</th><th>Name</th><th>Grade</th><th class="num">Points</th></tr></thead><tbody id="lbBody"></tbody></table></div>`;
const draw = () => { const g = $('#lbG').value; $('#lbBody').innerHTML = data.filter(r => !g || r.grade === g).map(r => `<tr class="${r.is_me ? 'me' : ''}"><td class="num"><span class="tag" style="background:${['', '#d4a017', '#9a9a9a', '#b8733a'][r.rank] || 'var(--wood2)'}">${r.rank}</span></td><td>${esc(r.display_name)}${r.is_me ? ' (you)' : ''}</td><td>${esc(gradeName(r.grade))}</td><td class="num"><b>${r.total_points}</b></td></tr>`).join(''); };
$('#lbG').onchange = draw; draw();
})();
