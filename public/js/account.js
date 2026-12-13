/* My account: profile, password, email, two-step login, my points, results and progress. */
(async () => {
const { sb, $, $$, esc, fmtDate, fmtDT, gradeName, header, footer, announcement, requireUser, toast, showMsg, niceError, settings } = window.AGA;
const p = await requireUser();
header('account', p); await announcement(); footer();
if (window.AGA_CHAT) AGA_CHAT.mount(p);
const main = $('#main');
const G = window.GAMIFY; const S = await settings(); const T = AGA.C.TEACHER_NAME || 'your teacher';
main.innerHTML = `<div class="dash-skel"><div class="skel" style="height:150px"></div><div class="dash-tiles">${'<div class="skel" style="height:92px"></div>'.repeat(6)}</div></div>`;
const safe = q => q.then(r => r, () => ({ data: null }));
const [{ data: pts }, { data: res }, { data: prg }, { data: cls }, { data: recs }, { data: prac }, { data: slots }, { data: asg }, wk] = await Promise.all([
  safe(sb.from('points').select('points,category,reason,lesson_date,created_at').eq('student_id', p.id).order('created_at', { ascending: false })),
  safe(sb.from('results').select('kind,ref,score,max_score,created_at').eq('user_id', p.id).order('created_at', { ascending: false }).limit(1000)),
  safe(sb.from('progress').select('key,stars,updated_at').eq('user_id', p.id)),
  safe(sb.from('class_scores').select('title,category,score,max_score,comment,lesson_date,created_at').eq('student_id', p.id).order('lesson_date', { ascending: false }).limit(300)),
  safe(sb.from('recordings').select('title,created_at,teacher_note,updated_at').eq('user_id', p.id).order('created_at', { ascending: false }).limit(60)),
  safe(sb.from('practice_log').select('day,minutes').eq('user_id', p.id).order('day', { ascending: false }).limit(400)),
  safe(sb.from('lesson_slots').select('starts_at,minutes,note').eq('student_id', p.id).gte('starts_at', new Date(Date.now() - 3600e3).toISOString()).order('starts_at').limit(5)),
  safe(sb.from('assignments').select('id,title,kind,due_date,note,ref').eq('active', true).order('created_at', { ascending: false }).limit(50)),
  safe(sb.rpc('leaderboard_xp', { period: 'week' }))]);
const showScores = S.show_class_scores !== false;
const songs = (prg || []).filter(r => r.key.startsWith('song-')).map(r => ({ ...r, name: r.key.slice(5).replace(/-/g, ' ') }));
const D = { points: pts || [], results: res || [], scores: showScores ? (cls || []) : [], recordings: recs || [], practice: prac || [], songs };
const X = G.xp(D), XW = G.xp(D, G.weekStart()), L = G.levelOf(X.total), streak = G.streak(D), CH = G.challenges(D), B = G.badges(D);
const pkgDone = (prg || []).filter(r => /^(debut|g\d)-\d+$/.test(r.key));
const avg = res && res.length ? Math.round(res.slice(0, 30).reduce((a, r) => a + r.score / r.max_score, 0) / Math.min(30, res.length) * 100) : null;
const minsWeek = (prac || []).filter(r => r.day >= G.weekStart()).reduce((a, r) => a + r.minutes, 0);
const meW = (wk && wk.data || []).find(r => r.is_me);
const { data: doneA } = await safe(sb.from('results').select('ref').eq('user_id', p.id).eq('kind', 'assignment').limit(500)); const doneSet = new Set((doneA || []).map(r => r.ref));
const openTasks = (asg || []).filter(a => !doneSet.has('a:' + a.id));
const gNow = p.grade || 'debut'; const gPk = pkgDone.filter(r => r.key.startsWith(gNow + '-')).length; const gTotal = ((window.AGA_PKG || {})[gNow] || []).length || 13;
const initials = (p.display_name || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const days7 = [...Array(7)].map((_, i) => G.addDays(G.today(), i - 6));
const actByDay = {}; (res || []).forEach(r => { const k = G.day(r.created_at); actByDay[k] = (actByDay[k] || 0) + 1; });
const minByDay = Object.fromEntries((prac || []).map(r => [r.day, r.minutes]));
const wdName = ymd => new Date(ymd + 'T12:00:00Z').toLocaleDateString(undefined, { weekday: 'short' });
const trend = (res || []).filter(r => r.kind !== 'game').slice(0, 14).reverse().map(r => ({ v: Math.round(r.score / r.max_score * 100), t: r.ref }));
const { data: lnotes } = await safe(sb.from('lesson_notes').select('lesson_date,attendance,topics,did_well,improve,homework,next_goals').eq('student_id', p.id).order('lesson_date', { ascending: false }).limit(1));
const { data: hwk } = await safe(sb.from('homework').select('title,teacher_note,mark,marked_at').eq('user_id', p.id).not('marked_at', 'is', null).order('marked_at', { ascending: false }).limit(10));
const feedback = [...(hwk || []).filter(r => r.teacher_note).map(r => ({ when: r.marked_at, what: `📤 ${r.title} · ${+r.mark}/10`, text: r.teacher_note })), ...(showScores ? (cls || []).filter(r => r.comment && r.category !== 'Homework').map(r => ({ when: r.created_at, what: `${r.title} · ${+r.score}/${+r.max_score}`, text: r.comment })) : []),
  ...(recs || []).filter(r => r.teacher_note).map(r => ({ when: r.updated_at || r.created_at, what: '🎙️ ' + r.title, text: r.teacher_note })),
  ...(pts || []).filter(r => r.reason).map(r => ({ when: r.created_at, what: `${r.points > 0 ? '+' : ''}${r.points} ${r.category}`, text: r.reason }))].sort((a, b) => new Date(b.when) - new Date(a.when)).slice(0, 4);
const rewards = Array.isArray(S.rewards) ? S.rewards.filter(r => r && r.level && r.text).sort((a, b) => a.level - b.level) : [];
const earned = B.filter(b => b.earned).sort((a, b) => new Date(b.when || 0) - new Date(a.when || 0));
const chall = (c, i) => `<li class="ch ${c.done ? 'done' : ''}"><span class="ch-ic">${c.done ? '✅' : c.icon}</span><div><b>${esc(c.title)}</b><div class="pbar"><i style="width:${c.have / c.need * 100}%"></i></div></div><span class="ch-n">${c.have}/${c.need}</span></li>`;
const SONGST = ['', 'Learning', 'I can play it', 'Mastered'];

/* Learning path: what is done, what to do next, and what needs another go (1 star or less). Nothing is locked or marked done unless the quiz was finished. */
const pTitles = (window.AGA_PKG || {})[gNow] || []; const starOf = {}; (prg || []).forEach(r => { starOf[r.key] = r.stars; });
const nextPk = pTitles.findIndex((t, i) => starOf[gNow + '-' + (i + 1)] == null) + 1;
const pathHTML = pTitles.length ? `<ol class="lpath">${pTitles.map((t, i) => { const k = gNow + '-' + (i + 1), st = starOf[k]; const cls = st == null ? (i + 1 === nextPk ? 'next' : 'todo') : st <= 1 ? 'redo' : 'done';
  return `<li class="${cls}"><a href="app.html#course-${k}"><span class="lp-n">${st == null ? i + 1 : st <= 1 ? '↻' : '✓'}</span><span class="lp-t">${esc(t)}</span><span class="lp-s">${st == null ? (i + 1 === nextPk ? 'Up next' : '') : '★'.repeat(st) + '☆'.repeat(3 - st)}</span></a></li>`; }).join('')}
  <li class="${starOf[gNow + '-check'] != null ? 'done' : nextPk ? 'todo' : 'next'}"><a href="app.html#course-${gNow}-check"><span class="lp-n">🏁</span><span class="lp-t">Final Test</span><span class="lp-s">${starOf[gNow + '-check'] != null ? '★'.repeat(starOf[gNow + '-check']) + '☆'.repeat(3 - starOf[gNow + '-check']) : nextPk ? '' : 'Up next'}</span></a></li></ol>` : '';
const redo = pTitles.map((t, i) => [i + 1, t]).filter(([n]) => starOf[gNow + '-' + n] != null && starOf[gNow + '-' + n] <= 1);
/* Certificates: one per grade where the Final Test reached 60% or more. */
const certs = AGA.GRADES.map(([g, n]) => { const best = (res || []).filter(r => r.kind === 'grade_check' && r.ref === g + '-check').reduce((m, r) => Math.max(m, r.score / r.max_score), 0); return best >= .6 ? { g, n, pct: Math.round(best * 100) } : null; }).filter(Boolean);
const ln = (lnotes || [])[0];
main.innerHTML = `<section class="dash-hero card">
  <div class="dh-id"><div class="dh-av${window.ART ? ' av-art' : ''}">${window.ART ? ART.avatar(p.display_name, 'Your picture') : esc(initials)}</div><div><p class="muted" style="margin:0">Welcome back</p><h1 style="margin:0">${esc(p.display_name)}</h1>
   <div class="dh-tags"><span class="tag">${esc(gradeName(gNow))}</span>${p.guitar ? `<span class="tag g">${esc(p.guitar[0].toUpperCase() + p.guitar.slice(1))} guitar</span>` : ''}<span class="tag o">Level ${L.level} · ${esc(L.title)}</span></div></div></div>
  <div class="dh-lvl">${G.ring(L.pct, 'L' + L.level, L.left + ' XP to go', 120)}<div><b class="big">${X.total.toLocaleString()} XP</b><span class="muted">${XW.total} XP this week${meW ? ` · #${meW.rank} on the weekly board` : ''}</span><div class="row" style="gap:8px"><a class="btn sm" href="app.html">Continue learning →</a><a class="btn sm g dh-ghost" href="homework.html">📤 Send homework</a></div></div></div>
 </section>
 <div class="dash-tiles">
  <div class="stat"><span>🔥 Streak</span><b>${streak} day${streak === 1 ? '' : 's'}</b><small>${streak ? 'Keep it going today!' : 'Practise today to start one'}</small></div>
  <div class="stat"><span>⏱️ Practice this week</span><b>${minsWeek} min</b><small>Time spent in the app</small></div>
  <div class="stat"><span>📦 ${esc(gradeName(gNow))} lessons</span><b>${gPk} / ${gTotal}</b><small>${pkgDone.length} packages in total</small></div>
  <div class="stat"><span>🎯 Quiz average</span><b>${avg == null ? '–' : avg + '%'}</b><small>Last 30 quizzes and games</small></div>
  <div class="stat"><span>🏅 Badges</span><b>${earned.length} / ${B.length}</b><small>${earned[0] ? esc(earned[0].icon + ' ' + earned[0].name) : 'Earn your first one!'}</small></div>
  <div class="stat"><span>⭐ Class points</span><b>${(pts || []).reduce((a, r) => a + r.points, 0)}</b><small>From ${esc(T)}</small></div>
 </div>
 <div class="dash-grid"><div class="dash-main">
  <section class="card"><div class="sec-h"><h3>🎯 Today's challenges</h3><span class="muted">New ones every day</span></div><ul class="chs">${CH.daily.map(chall).join('')}</ul>
   <div class="sec-h" style="margin-top:14px"><h3>📅 This week's challenges</h3><span class="muted">Reset every Monday</span></div><ul class="chs">${CH.weekly.map(chall).join('')}</ul></section>
  <section class="card"><div class="sec-h"><h3>📊 My week</h3><span class="muted">Minutes practised each day</span></div>${G.bars(days7.map(d => ({ l: wdName(d), v: minByDay[d] || 0, t: d, hl: d === G.today() })), { label: 'Minutes practised each day', unit: ' min', min: 15 })}
   <p class="note">Activities finished this week: <b>${days7.reduce((a, d) => a + (actByDay[d] || 0), 0)}</b>. Practice time counts while you use the lessons, games and studio.</p></section>
  <section class="card"><div class="sec-h"><h3>📈 Quiz and test scores</h3><span class="muted">Last ${trend.length} (lines: pass 60%, merit 75%, distinction 87%)</span></div>${G.line(trend, { label: 'Quiz score trend' })}</section>
  ${pathHTML ? `<section class="card"><div class="sec-h"><h3>🧭 My learning path · ${esc(gradeName(gNow))}</h3><span class="muted">${gPk} of ${gTotal} done</span></div>${nextPk ? `<p class="note">Recommended next: <a href="app.html#course-${gNow}-${nextPk}"><b>${esc(pTitles[nextPk - 1])}</b></a></p>` : `<p class="note">All lesson packages done. Time for the <a href="app.html#course-${gNow}-check"><b>Final Test</b></a>!</p>`}${redo.length ? `<p class="note">Worth another go (1 star or less): ${redo.map(([n, t]) => `<a href="app.html#course-${gNow}-${n}">${esc(t)}</a>`).join(', ')}</p>` : ''}${pathHTML}</section>` : ''}
  <section class="card"><div class="sec-h"><h3>🗺️ Grade progress</h3><a href="app.html#course-${gNow}">Open ${esc(gradeName(gNow))}</a></div><div class="gprog">${AGA.GRADES.map(([g, n]) => { const c = pkgDone.filter(r => r.key.startsWith(g + '-')).length; const ck = (prg || []).find(r => r.key === g + '-check'); return `<a class="gp ${g === gNow ? 'now' : ''}" href="app.html#course-${g}"><span>${n}</span><div class="pbar"><i style="width:${Math.min(100, c / gTotal * 100)}%"></i></div><small>${c}/${gTotal}${ck ? ' · ' + '★'.repeat(ck.stars) : ''}</small></a>`; }).join('')}</div></section>
 </div><aside class="dash-side">
  ${window.APP && !APP.installed() ? `<section class="card app-cta"><span style="font-size:30px">📲</span><div style="flex:1;min-width:150px"><b>Get the app</b><div class="note">Put the academy on your phone's Home Screen.</div></div><a class="btn sm" href="install.html">How to install</a></section>` : ''}
  ${ln ? `<section class="card lnote"><div class="sec-h"><h3>📝 From my last lesson</h3><span class="muted">${esc(fmtDate(ln.lesson_date))}</span></div>${ln.attendance !== 'present' ? `<p class="note">${esc({ late: 'You were late to this lesson.', absent: 'You missed this lesson.', cancelled: 'This lesson was cancelled.' }[ln.attendance] || '')}</p>` : ''}${[['📚 We covered', ln.topics], ['🌟 You did well', ln.did_well], ['🎯 To improve', ln.improve], ['📋 Homework', ln.homework], ['➡️ Next lesson', ln.next_goals]].filter(x => x[1]).map(x => `<p><b>${x[0]}</b><br>${esc(x[1])}</p>`).join('')}</section>` : ''}
  <section class="card"><div class="sec-h"><h3>📅 Upcoming lessons</h3></div>${(slots || []).length ? `<ul class="lst">${slots.map(s => `<li><b>${esc(new Date(s.starts_at).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</b><span class="muted">${s.minutes} min${s.note ? ' · ' + esc(s.note) : ''}</span></li>`).join('')}</ul>` : `<div class="empty"><div class="ic">🗓️</div><b>Nothing booked yet</b>${esc(T)} will add your next lesson here.</div>`}</section>
  <section class="card"><div class="sec-h"><h3>📋 My tasks</h3>${openTasks.length ? `<span class="tag o">${openTasks.length} to do</span>` : ''}</div>${openTasks.length ? `<ul class="lst">${openTasks.slice(0, 5).map(a => `<li><a href="${a.ref && a.ref.upload ? 'homework.html?task=' + a.id : 'app.html'}"><b>${a.ref && a.ref.upload ? '📤 ' : ''}${esc(a.title)}</b></a><span class="muted">${esc(a.kind)}${a.due_date ? ' · due ' + esc(fmtDate(a.due_date)) : ''}</span></li>`).join('')}</ul>` : `<div class="empty"><div class="ic">✅</div><b>All caught up</b>No tasks waiting.</div>`}</section>
  <section class="card"><div class="sec-h"><h3>🎵 My songs</h3><a href="app.html#songs">Song library</a></div>${songs.length ? `<ul class="lst">${songs.sort((a, b) => a.stars - b.stars).slice(0, 6).map(s => `<li><b style="text-transform:capitalize">${esc(s.name)}</b><span class="sbadge s${s.stars}">${SONGST[s.stars] || ''}</span></li>`).join('')}</ul>` : `<div class="empty"><div class="ic">🎶</div><b>No songs yet</b>Open a song and tap "I'm learning this".</div>`}</section>
  <section class="card"><div class="sec-h"><h3>💬 Teacher feedback</h3></div>${feedback.length ? `<ul class="lst fb">${feedback.map(f => `<li><span class="muted">${esc(fmtDate(f.when))} · ${esc(f.what)}</span><p>${esc(f.text)}</p></li>`).join('')}</ul>` : `<div class="empty"><div class="ic">💬</div><b>No feedback yet</b>Comments from ${esc(T)} will show here.</div>`}</section>
  <section class="card"><div class="sec-h"><h3>🏅 Recent badges</h3><button class="linkbtn" data-goto="badges">See all</button></div>${earned.length ? `<div class="bdg-row">${earned.slice(0, 6).map(b => `<div class="bdg on" title="${esc(b.desc)}"><span>${b.icon}</span><small>${esc(b.name)}</small></div>`).join('')}</div>` : `<div class="empty"><div class="ic">🏅</div><b>No badges yet</b>Finish a quiz to earn your first.</div>`}</section>
  ${certs.length ? `<section class="card"><div class="sec-h"><h3>🎓 Certificates</h3></div><ul class="lst">${certs.map(c => `<li><b>${esc(c.n)} Final Test</b><button class="btn sm g" type="button" data-cert="${c.g}" data-pct="${c.pct}">Print certificate</button></li>`).join('')}</ul><p class="note">For passing the academy Final Test. Not an official exam certificate.</p></section>` : ''}
  <section class="card"><div class="sec-h"><h3>🎁 Rewards</h3></div>${rewards.length ? `<ul class="lst">${rewards.map(r => `<li class="${L.level >= r.level ? 'got' : ''}"><b>${L.level >= r.level ? '🔓' : '🔒'} Level ${+r.level}</b><span>${esc(r.text)}</span></li>`).join('')}</ul>` : `<div class="empty"><div class="ic">🎁</div><b>Rewards coming soon</b>${esc(T)} can add rewards you unlock by levelling up.</div>`}</section>
 </aside></div>
 <h2 style="margin-top:28px">Details</h2>
 <div class="tabs" role="tablist"><button class="on" data-t="badges">All badges</button><button data-t="xp">How XP works</button><button data-t="points">My points</button><button data-t="class">Class scores</button><button data-t="results">My results</button><button data-t="progress">My progress</button><button data-t="profile">Profile</button><button data-t="security">Password and security</button></div>
 <section data-s="badges"></section><section data-s="xp" hidden></section><section data-s="points" hidden></section><section data-s="class" hidden></section><section data-s="results" hidden></section><section data-s="progress" hidden></section><section data-s="profile" hidden></section><section data-s="security" hidden></section>`;
const openTab = t => { $$('.tabs button').forEach(x => x.classList.toggle('on', x.dataset.t === t)); $$('section[data-s]').forEach(s => s.hidden = s.dataset.s !== t); };
$('.tabs').onclick = e => { const b = e.target.closest('button'); if (b) openTab(b.dataset.t); };
main.addEventListener('click', e => { const c = e.target.closest('[data-cert]'); if (!c) return; const g = AGA.GRADES.find(x => x[0] === c.dataset.cert); const pct = +c.dataset.pct; const band = pct >= 87 ? 'with Distinction' : pct >= 75 ? 'with Merit' : '';
  const w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print your certificate.');
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Certificate</title><style>@page{size:A4 landscape;margin:0}body{margin:0;font-family:Georgia,serif;background:#fff}.c{box-sizing:border-box;width:297mm;height:210mm;padding:18mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:10mm solid #13203b;outline:2mm solid #c9a227;outline-offset:-14mm}h1{font-size:44px;margin:0 0 6mm;color:#13203b}.n{font-size:40px;color:#b8892b;margin:6mm 0;font-style:italic}p{font-size:20px;margin:2mm 0;color:#333}.s{margin-top:14mm;display:flex;gap:40mm;font-size:16px}.s div{border-top:1px solid #333;padding-top:2mm;min-width:60mm}</style></head><body><div class="c"><p>🎸 Adheesh Guitar Academy</p><h1>Certificate of Achievement</h1><p>This is to certify that</p><div class="n">${esc(p.display_name)}</div><p>has passed the academy <b>${esc(g ? g[1] : '')}</b> Final Test ${band} (${pct}%).</p><div class="s"><div>${esc(T)}</div><div>${esc(new Date().toLocaleDateString())}</div></div><p style="font-size:12px;margin-top:8mm;color:#777">Academy practice certificate, not an official exam board certificate.</p></div></body></html>`);
  w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (er) {} }, 400); });
main.addEventListener('click', e => { const g = e.target.closest('[data-goto]'); if (g) { openTab(g.dataset.goto); $('.tabs').scrollIntoView({ behavior: 'smooth' }); } });
$('[data-s=badges]').innerHTML = `<div class="bdg-grid">${B.map(b => `<div class="bdg ${b.earned ? 'on' : ''}"><span>${b.earned ? b.icon : '🔒'}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small>${b.earned && b.when ? `<small class="when">${esc(fmtDate(b.when))}</small>` : ''}</div>`).join('')}</div>`;
$('[data-s=xp]').innerHTML = `<div class="card w"><h3>How you earn XP</h3><ul><li>⭐ Each class point from ${esc(T)}: <b>10 XP</b> (you have ${X.award})</li><li>📝 Each mark out of 10 (weekly marks, Final Test): <b>10 XP per mark</b>, so 8/10 = 80 XP (you have ${X.mark})</li><li>🎮 Each finished quiz, game or test: <b>5 to 15 XP</b> depending on your score, up to 150 XP a day (you have ${X.practice})</li><li>⏱️ Each minute practising in the app: <b>1 XP</b>, up to 60 a day (you have ${X.time})</li></ul><p class="note">Your level goes up as your XP grows. The leaderboard uses exactly the same XP, so this number always matches.</p></div>`;
$('[data-s=points]').innerHTML = pts && pts.length ? `<div class="tbl"><table><thead><tr><th>Date</th><th>Category</th><th class="num">Points</th><th>Comment</th></tr></thead><tbody>${pts.map(r => `<tr><td>${esc(fmtDate(r.lesson_date))}</td><td>${esc(r.category)}</td><td class="num" style="color:${r.points > 0 ? 'var(--good)' : 'var(--bad)'};font-weight:800">${r.points > 0 ? '+' : ''}${r.points}</td><td class="wrap">${esc(r.reason)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No points yet. Your teacher awards points in class.</p>';

{ const box = $('[data-s=class]');
  if (S.show_class_scores === false) { box.innerHTML = '<p class="muted">Your teacher keeps class scores private for now.</p>'; }
  else box.innerHTML = cls && cls.length ? `<div class="tbl"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Score</th><th class="num">%</th><th>Comment</th></tr></thead><tbody>${cls.map(r => `<tr><td>${esc(fmtDate(r.lesson_date))}</td><td><b>${esc(r.title)}</b></td><td>${esc(r.category)}</td><td class="num">${+r.score} / ${+r.max_score}</td><td class="num">${Math.round(r.score / r.max_score * 100)}%</td><td class="wrap">${esc(r.comment)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No class scores yet. Your teacher adds these during lessons.</p>'; }
const KIND = { package: 'Lesson package', grade_check: 'Final Test', test: 'Test', practice: 'Practice', game: 'Game (stars)', assignment: 'Task' };
$('[data-s=results]').innerHTML = res && res.length ? `<div class="tbl"><table><thead><tr><th>When</th><th>Type</th><th>What</th><th class="num">Marks</th><th class="num">%</th></tr></thead><tbody>${res.map(r => `<tr><td>${esc(fmtDT(r.created_at))}</td><td>${esc(KIND[r.kind] || r.kind)}</td><td>${esc(r.ref)}</td><td class="num">${r.score} / ${r.max_score}</td><td class="num">${Math.round(r.score / r.max_score * 100)}%</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No results yet. Finish a package quiz or a test and it appears here.</p>';
const byG = {}; (prg || []).forEach(r => { const g = r.key.split('-')[0]; (byG[g] = byG[g] || []).push(r); });
$('[data-s=progress]').innerHTML = `<div class="grid">${AGA.GRADES.map(([g, n]) => { const L = (byG[g] || []).filter(r => !r.key.endsWith('check')); const ck = (byG[g] || []).find(r => r.key.endsWith('check')); return `<div class="card"><h4>${n}</h4><p>${L.length} of ${((window.AGA_PKG || {})[g] || []).length || 13} packages done</p><div style="height:10px;border-radius:5px;background:var(--panel2);overflow:hidden"><div style="height:100%;width:${L.length / 13 * 100}%;background:var(--acc)"></div></div><p class="note">Final Test: ${ck ? '★'.repeat(ck.stars) + '☆'.repeat(3 - ck.stars) : 'not taken'}</p><a href="app.html#course-${g}">Open ${n}</a></div>`; }).join('')}</div>`;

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
<div class="card w"><h3>🔔 Notifications</h3><p id="ntSt" class="muted">Checking…</p><div class="row" id="ntBtns"></div><p class="note" style="margin-top:10px">You get a pop-up for new tasks and homework, marks, points, class bookings and announcements. Turn on alerts to get them on this phone or computer even when the app is closed.</p></div>
<div class="card w"><h3>Two-step login</h3><div id="mfa"></div></div>
<div class="card w"><h3>Log out everywhere</h3><p>Signs you out on every phone and computer.</p><button class="btn g" id="outAll">Log out of all devices</button><p class="note" style="margin-top:12px">To delete your account and data, ask ${esc(AGA.C.TEACHER_NAME || 'your teacher')}.</p></div></div>`;
$('#pw').onsubmit = async e => { e.preventDefault(); const a = $('#pw1').value; if (!(a.length >= 10 && /[a-z]/i.test(a) && /\d/.test(a))) return showMsg($('#pwMsg'), 'err', 'At least 10 characters, with letters and numbers.'); if (a !== $('#pw2').value) return showMsg($('#pwMsg'), 'err', 'Passwords do not match.');
  const { error } = await sb.auth.updateUser({ password: a }); error ? showMsg($('#pwMsg'), 'err', niceError(error)) : (showMsg($('#pwMsg'), 'ok', 'Password changed.'), e.target.reset()); };
$('#em').onsubmit = async e => { e.preventDefault(); const v = $('#em1').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return showMsg($('#emMsg'), 'err', 'Enter a valid email.');
  const { error } = await sb.auth.updateUser({ email: v }, { emailRedirectTo: new URL('account.html', location.href).href }); error ? showMsg($('#emMsg'), 'err', niceError(error)) : showMsg($('#emMsg'), 'ok', 'Check both your old and new inbox to confirm the change.'); };
const ntDraw = async () => { if (!window.NOTIFY) return; const st = await NOTIFY.status(); const T = { on: '✅ Alerts are ON for this device.', off: 'Alerts are off for this device.', ios: '📲 On iPhone and iPad, add the app to your Home Screen first (Share, then Add to Home Screen). Then open it from there and turn alerts on.', denied: '⛔ Alerts are blocked. Allow notifications for this site in your browser or phone settings, then come back.', unsupported: 'This browser cannot show alerts outside the app. Try Chrome, Edge, Firefox or Safari.' };
  $('#ntSt').textContent = T[st]; $('#ntBtns').innerHTML = st === 'on' ? '<button class="btn" id="ntTest">Send me a test</button><button class="btn g" id="ntOff">Turn off</button>' : st === 'off' ? '<button class="btn" id="ntOn">Turn on alerts</button>' : st === 'ios' ? '<a class="btn" href="install.html">Show me how</a>' : '';
  const on = $('#ntOn'), off = $('#ntOff'), t = $('#ntTest'); if (on) on.onclick = async () => { await NOTIFY.enable(); ntDraw(); }; if (off) off.onclick = async () => { await NOTIFY.disable(); ntDraw(); }; if (t) t.onclick = () => NOTIFY.test(); };
ntDraw();
$('#outAll').onclick = async () => { await sb.auth.signOut({ scope: 'global' }); location.replace('index.html'); };

async function mfaUI() {
  const box = $('#mfa'); const { data } = await sb.auth.mfa.listFactors(); const f = (data && data.totp || []).find(x => x.status === 'verified');
  const req = (await window.AGA.settings()).require_twostep !== false;
  if (f && req) { box.innerHTML = '<p class="msg ok">Two-step login is ON and required for every account. You will be asked for a code from your authenticator app when you log in. New phone? Ask your teacher to reset it.</p>'; return; }
  if (f) { box.innerHTML = '<p class="msg ok">Two-step login is ON. You will be asked for a code from your authenticator app when you log in.</p><button class="btn g" id="mfaOff">Turn off</button>'; $('#mfaOff').onclick = async () => { if (!(await confirmBox('Turn off two-step login?'))) return; const { error } = await sb.auth.mfa.unenroll({ factorId: f.id }); error ? toast(niceError(error)) : (toast('Two-step login turned off'), mfaUI()); }; return; }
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
