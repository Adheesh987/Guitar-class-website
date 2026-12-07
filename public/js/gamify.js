/* XP, levels, badges, streaks and challenges. Shared by My dashboard, the leaderboard and Admin.
   XP rules match the database functions (supabase/schema.sql v7) so every page shows the same number:
   class points x10, marks out of 10 x10, each finished quiz/game/test 5 to 15 XP (max 150 a day), 1 XP per practice minute (max 60 a day). */
window.GAMIFY = (() => {
const TZ = 'Asia/Singapore';
const day = d => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ });  // YYYY-MM-DD in Singapore time
const today = () => day(Date.now());
const addDays = (ymd, n) => { const t = new Date(ymd + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const weekStart = (ymd = today()) => { const t = new Date(ymd + 'T12:00:00Z'); const wd = (t.getUTCDay() + 6) % 7; return addDays(ymd, -wd); };
const monthStart = (ymd = today()) => ymd.slice(0, 8) + '01';

/* ---------- XP ---------- */
function xp(d, sinceYmd) { const ok = x => !sinceYmd || x >= sinceYmd;
  const award = (d.points || []).filter(r => ok(day(r.created_at))).reduce((a, r) => a + r.points * 10, 0);
  const mark = (d.scores || []).filter(r => ok(day(r.created_at || r.lesson_date))).reduce((a, r) => a + Math.round(r.score / r.max_score * 10) * 10, 0);
  const per = {}; (d.results || []).forEach(r => { const k = day(r.created_at); if (!ok(k)) return; per[k] = (per[k] || 0) + 5 + Math.round(10 * r.score / r.max_score); });
  const practice = Object.values(per).reduce((a, v) => a + Math.min(150, v), 0);
  const time = (d.practice || []).filter(r => ok(r.day)).reduce((a, r) => a + Math.min(60, r.minutes), 0);
  return { award, mark, practice, time, total: award + mark + practice + time }; }

/* ---------- levels ---------- */
const TITLES = ['Open String', 'First Chords', 'Strummer', 'Riff Maker', 'Groove Keeper', 'Fret Explorer', 'Stage Ready', 'Solo Star', 'Band Leader', 'Studio Pro', 'Session Ace', 'Guitar Hero', 'Virtuoso', 'Legend'];
const xpFor = L => 60 * (L - 1) * (L - 1);          // XP needed to reach level L
const levelOf = x => { x = Math.max(0, x); const L = 1 + Math.floor(Math.sqrt(x / 60)); const a = xpFor(L), b = xpFor(L + 1); return { level: L, title: TITLES[Math.min(L - 1, TITLES.length - 1)], from: a, to: b, pct: Math.round((x - a) / (b - a) * 100), left: b - x }; };

/* ---------- streak ---------- */
function activeDays(d) { const s = new Set(); (d.results || []).forEach(r => s.add(day(r.created_at))); (d.practice || []).forEach(r => r.minutes > 0 && s.add(r.day)); (d.recordings || []).forEach(r => s.add(day(r.created_at))); return s; }
function streak(d) { const s = activeDays(d); let k = today(); if (!s.has(k)) k = addDays(k, -1); let n = 0; while (s.has(k)) { n++; k = addDays(k, -1); } return n; }
function bestStreak(d) { const days = [...activeDays(d)].sort(); let best = 0, run = 0, prev = null; days.forEach(x => { run = prev && addDays(prev, 1) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; }); return best; }

/* ---------- badges: each test returns the date it was earned, or null ---------- */
const first = (arr, f) => { const a = (arr || []).filter(f).sort((x, y) => new Date(x.created_at) - new Date(y.created_at)); return a.length ? a[0].created_at : null; };
const nth = (arr, f, n) => { const a = (arr || []).filter(f).sort((x, y) => new Date(x.created_at) - new Date(y.created_at)); return a.length >= n ? a[n - 1].created_at : null; };
const BADGES = [
  ['first-step', '🎸', 'First step', 'Finish your first quiz, game or test', d => first(d.results, () => true)],
  ['package-1', '📦', 'Package opener', 'Finish a lesson package quiz', d => first(d.results, r => r.kind === 'package')],
  ['package-10', '📚', 'Bookworm', 'Finish 10 lesson package quizzes', d => nth(d.results, r => r.kind === 'package', 10)],
  ['perfect', '💯', 'Perfect score', 'Get full marks in a quiz or test', d => first(d.results, r => r.score === r.max_score && r.max_score >= 5)],
  ['gamer-10', '🎮', 'Game on', 'Play 10 games', d => nth(d.results, r => r.kind === 'game', 10)],
  ['gamer-50', '🕹️', 'Arcade champ', 'Play 50 games', d => nth(d.results, r => r.kind === 'game', 50)],
  ['ear', '👂', 'Golden ears', 'Get 5 ear tests right', d => nth(d.results, r => /^ear-/.test(r.ref) && r.score === r.max_score, 5)],
  ['examroom', '🎓', 'Exam ready', 'Get 5/5 in musicianship questions', d => first(d.results, r => /^gmq-/.test(r.ref) && r.score === 5)],
  ['final', '⭐', 'Final Test pass', 'Pass a Final Test (60% or more)', d => first(d.results, r => r.kind === 'grade_check' && r.score / r.max_score >= .6)],
  ['distinction', '🏆', 'Distinction', 'Get 87% or more in a Final Test', d => first(d.results, r => r.kind === 'grade_check' && r.score / r.max_score >= .87)],
  ['recorder', '🎙️', 'On the record', 'Save your first recording', d => first(d.recordings, () => true)],
  ['streak-3', '🔥', 'On fire', 'Practise 3 days in a row', d => bestStreak(d) >= 3 ? 'streak' : null],
  ['streak-7', '⚡', 'Unstoppable', 'Practise 7 days in a row', d => bestStreak(d) >= 7 ? 'streak' : null],
  ['streak-30', '🌟', 'Practice legend', 'Practise 30 days in a row', d => bestStreak(d) >= 30 ? 'streak' : null],
  ['hour', '⏱️', 'Hour of power', 'Practise 60 minutes in the app', d => (d.practice || []).reduce((a, r) => a + r.minutes, 0) >= 60 ? 'time' : null],
  ['teacher', '👏', "Teacher's pick", 'Get 10 class points from your teacher', d => { let s = 0; const a = (d.points || []).slice().sort((x, y) => new Date(x.created_at) - new Date(y.created_at)); for (const r of a) { s += r.points; if (s >= 10) return r.created_at; } return null; }],
  ['top-mark', '🥇', 'Top mark', 'Get 9 or 10 out of 10 for a weekly mark', d => first(d.scores, r => r.score / r.max_score >= .9)],
  ['song-1', '🎵', 'Song starter', 'Start learning a song', d => (d.songs || []).length ? 'song' : null],
  ['song-master', '🎤', 'Song master', 'Master 3 songs', d => (d.songs || []).filter(s => s.stars >= 3).length >= 3 ? 'song' : null],
  ['level-5', '🚀', 'Level 5', 'Reach level 5', d => levelOf(xp(d).total).level >= 5 ? 'level' : null],
  ['level-10', '👑', 'Level 10', 'Reach level 10', d => levelOf(xp(d).total).level >= 10 ? 'level' : null]];
function badges(d) { return BADGES.map(([id, icon, name, desc, f]) => { let w = null; try { w = f(d); } catch (e) {} const when = w && !/^[a-z]+$/.test(w) ? w : null; return { id, icon, name, desc, earned: !!w, when }; }); }

/* ---------- challenges: the same 3 for everyone each day and each week ---------- */
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = (pool, n, seed) => { const a = pool.slice(); let h = hash(seed); for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
const inRange = (d, from, f) => (d.results || []).filter(r => day(r.created_at) >= from && f(r));
const DAILY = [
  ['📦', 'Finish a lesson package quiz', (d, f) => [inRange(d, f, r => r.kind === 'package').length, 1]],
  ['🎮', 'Play 2 games', (d, f) => [inRange(d, f, r => r.kind === 'game').length, 2]],
  ['🎯', 'Score 80% or more in a quiz or test', (d, f) => [inRange(d, f, r => r.kind !== 'game' && r.score / r.max_score >= .8).length, 1]],
  ['⏱️', 'Practise for 15 minutes in the app', (d, f) => [(d.practice || []).filter(r => r.day >= f).reduce((a, r) => a + r.minutes, 0), 15]],
  ['👂', 'Do 2 ear tests in the exam practice room', (d, f) => [inRange(d, f, r => /^ear-/.test(r.ref)).length, 2]],
  ['🎙️', 'Record yourself playing', (d, f) => [(d.recordings || []).filter(r => day(r.created_at) >= f).length, 1]],
  ['⭐', 'Get 3 stars in any game', (d, f) => [inRange(d, f, r => r.kind === 'game' && r.score === r.max_score).length, 1]]];
const WEEKLY = [
  ['📚', 'Finish 3 lesson package quizzes', (d, f) => [inRange(d, f, r => r.kind === 'package').length, 3]],
  ['📅', 'Practise on 4 different days', (d, f) => [[...activeDays(d)].filter(x => x >= f).length, 4]],
  ['🕹️', 'Play 10 games', (d, f) => [inRange(d, f, r => r.kind === 'game').length, 10]],
  ['⏳', 'Practise 60 minutes in the app', (d, f) => [(d.practice || []).filter(r => r.day >= f).reduce((a, r) => a + r.minutes, 0), 60]],
  ['❓', 'Get 4/5 or better in musicianship questions', (d, f) => [inRange(d, f, r => /^gmq-/.test(r.ref) && r.score >= 4).length, 1]],
  ['🎤', 'Move a song up to "I can play it"', (d, f) => [(d.songs || []).filter(s => s.stars >= 2 && day(s.updated_at || 0) >= f).length, 1]]];
function challenges(d) { const t = today(), w = weekStart(t);
  const run = (set, from, seed) => pick(set, 3, seed).map(([icon, title, f]) => { const [have, need] = f(d, from); return { icon, title, have: Math.min(have, need), need, done: have >= need }; });
  return { daily: run(DAILY, t, 'd' + t), weekly: run(WEEKLY, w, 'w' + w) }; }

/* ---------- small SVG charts (no libraries) ---------- */
function ring(pct, label, sub, size = 132) { const r = 52, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct));
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${label} ${sub || ''}"><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--gold)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c * p / 100} ${c}" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="30" font-weight="600" fill="currentColor">${label}</text>${sub ? `<text x="60" y="80" text-anchor="middle" font-size="11" font-weight="600" fill="var(--mute)">${sub}</text>` : ''}</svg>`; }
function bars(items, opt = {}) { const W = 560, Hh = 150, max = Math.max(opt.min || 1, ...items.map(i => i.v)), bw = W / items.length;
  return `<svg viewBox="0 0 ${W} ${Hh + 26}" width="100%" role="img" aria-label="${opt.label || 'Chart'}">${[.5, 1].map(f => `<line x1="0" x2="${W}" y1="${Hh - Hh * f * .9}" y2="${Hh - Hh * f * .9}" stroke="var(--line)" stroke-dasharray="3 4"/>`).join('')}
  ${items.map((it, i) => { const h = it.v / max * Hh * .9; return `<g><title>${it.t}: ${it.v}${opt.unit || ''}</title><rect x="${i * bw + bw * .18}" y="${Hh - h}" width="${bw * .64}" height="${Math.max(h, it.v ? 3 : 0)}" rx="5" fill="${it.hl ? 'var(--gold)' : 'var(--navy)'}" opacity="${it.hl ? 1 : .82}"/>${it.v ? `<text x="${i * bw + bw / 2}" y="${Hh - h - 5}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--mute)">${it.v}</text>` : ''}<text x="${i * bw + bw / 2}" y="${Hh + 18}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--mute)">${it.l}</text></g>`; }).join('')}</svg>`; }
function line(points, opt = {}) { const W = 560, Hh = 150; if (points.length < 2) return '<div class="empty"><div class="ic">📈</div><b>Not enough results yet</b>Finish a few quizzes to see your trend.</div>';
  const x = i => 10 + i * (W - 20) / (points.length - 1), y = v => Hh - v / 100 * (Hh - 10);
  const d = points.map((p, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(p.v)).join(' ');
  return `<svg viewBox="0 0 ${W} ${Hh + 10}" width="100%" role="img" aria-label="${opt.label || 'Trend'}">${[60, 75, 87].map(v => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${W - 2}" y="${y(v) - 3}" text-anchor="end" font-size="9" fill="var(--mute)">${v}%</text>`).join('')}
  <path d="${d} L ${x(points.length - 1)} ${Hh} L ${x(0)} ${Hh} Z" fill="var(--gold)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--gold)" stroke-width="2.5" stroke-linejoin="round"/>${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="var(--navy)"><title>${p.t}: ${p.v}%</title></circle>`).join('')}</svg>`; }

/* ---------- practice timer (website hub only): counts active minutes and saves them every 5 minutes ---------- */
function startPracticeTimer(sb) { if (!sb || window.__gtPT) return; window.__gtPT = 1; let last = Date.now(), pending = 0, secs = 0;
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { last = Date.now(); }, { passive: true }));
  const flush = async n => { if (n < 1) return; pending -= n; try { const { error } = await sb.rpc('log_practice', { mins: n }); if (error) pending += 0; } catch (e) {} };
  setInterval(() => { if (document.hidden || Date.now() - last > 120000) return; secs += 15; if (secs >= 60) { secs -= 60; pending++; if (pending >= 5) flush(5); } }, 15000);
  addEventListener('pagehide', () => { if (pending >= 1) flush(Math.min(10, pending)); }); }

return { day, today, addDays, weekStart, monthStart, xp, levelOf, xpFor, streak, bestStreak, activeDays, badges, challenges, ring, bars, line, startPracticeTimer, TITLES };
})();
