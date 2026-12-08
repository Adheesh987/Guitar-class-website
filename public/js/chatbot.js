/* Chat helper: answers from built-in answers + the teacher's own answers. Optional free AI for anything else. */
window.AGA_CHAT = (() => {
const STOP = new Set('a an the is are am i im my me you your to of in on and or do does did how what whats why when where which can could should will would it its this that for with be at by from up as so if have has get got please pls plz tell explain mean means meaning about some any there their they we us our just really very'.split(' '));
const SYN = { practice: 'practise', practicing: 'practise', practising: 'practise', colour: 'color', favourite: 'favorite', tab: 'tab', tabs: 'tab', tablature: 'tab', plectrum: 'pick', pic: 'pick', measure: 'bar', measures: 'bar', bars: 'bar', quarter: 'crotchet', half: 'minim', whole: 'semibreve', eighth: 'quaver', sixteenth: 'semiquaver', note: 'note', notes: 'note', chords: 'chord', cord: 'chord', cords: 'chord', accord: 'chord', scales: 'scale', skale: 'scale', song: 'song', songs: 'song', tunes: 'song', exam: 'exam', exams: 'exam', test: 'exam', tests: 'exam', grading: 'grade', grades: 'grade', lvl: 'level', xp: 'xp', exp: 'xp', homework: 'homework', hw: 'homework', video: 'video', vid: 'video', vids: 'video', upload: 'upload', uploading: 'upload', submit: 'send', hurt: 'hurt', hurts: 'hurt', pain: 'hurt', painful: 'hurt', sore: 'hurt', ache: 'hurt', aching: 'hurt', password: 'password', pw: 'password', pwd: 'password', login: 'login', signin: 'login', logon: 'login', mic: 'microphone', mike: 'microphone', speed: 'tempo', bpm: 'bpm', faster: 'faster', quicker: 'faster', sound: 'sound', sounds: 'sound', buzzing: 'buzz', buzzes: 'buzz', buzzy: 'buzz', tuning: 'tune', tuned: 'tune', tunning: 'tune', toon: 'tune', strumming: 'strum', strums: 'strum', strummed: 'strum', amp: 'amp', amplifier: 'amp', guitars: 'guitar', guiter: 'guitar', gitar: 'guitar', guitr: 'guitar', guita: 'guitar', strings: 'string', fingers: 'finger', fret: 'fret', frets: 'fret', keys: 'key', rhythm: 'rhythm', rythm: 'rhythm', rhythem: 'rhythm', metronome: 'metronome', metronom: 'metronome', leaderbord: 'leaderboard', ranking: 'leaderboard', rank: 'leaderboard', streaks: 'streak', badges: 'badge', games: 'game', play: 'play', playing: 'play', played: 'play', learn: 'learn', learning: 'learn', teach: 'learn', start: 'start', begin: 'start', beginning: 'start', beginner: 'start', newbie: 'start', lesson: 'lesson', lessons: 'lesson', class: 'lesson', mute: 'mute', muting: 'mute', muted: 'mute', record: 'record', recording: 'record', recordings: 'record', recorder: 'record', nervous: 'nervous', scared: 'nervous', anxious: 'nervous', nerves: 'nervous', fix: 'fix', broken: 'broke', broke: 'broke', snapped: 'broke', snap: 'broke', u: 'you', ur: 'your', r: 'are', wat: 'what', wot: 'what', hw2: 'how', bend: 'bend', bending: 'bend', bends: 'bend', hammer: 'hammer', hammeron: 'hammer', pulloff: 'pull', sliding: 'slide', slides: 'slide', thx: 'thanks', ty: 'thanks', tq: 'thanks', thanx: 'thanks', '5th': 'fifth', '5ths': 'fifth', fifths: 'fifth', '3rd': 'third', '3rds': 'third', '7th': 'seventh', hii: 'hi', hey: 'hi', hello: 'hi', helo: 'hi' };
const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w;
const norm = w => { w = SYN[w] || w; return stem(w); };
const words = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9#/\s-]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(norm);
function ed1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; continue; } i++; j++; } } return d + (a.length - i) + (b.length - j) <= 1; }

/* Personal questions ("what are my points?", "what have I not done?") answered from the student's own data. */
const GN = { debut: 'Debut', g1: 'Grade 1', g2: 'Grade 2', g3: 'Grade 3', g4: 'Grade 4', g5: 'Grade 5', g6: 'Grade 6', g7: 'Grade 7', g8: 'Grade 8' };
const ME = /\b(my|mine|me|have i|did i|do i (have|need|got)|am i|i have|i got|ive|i've|i'm|im|i am|should i|can i see|i (did|didn'?t|haven'?t|have not|need|still))\b/i;
function intent(raw) { const q = ' ' + raw.toLowerCase().replace(/[’]/g, "'") + ' ';
  const me = ME.test(q);
  if (/(did ?n'?t|did not|have ?n'?t|have not|not (yet )?(done|finish|complete|do)|\bleft\b(?! ?hand)|remaining|missing|still (need|have) to|unfinished|incomplete|skipped|(what|which).{0,25}\bnext\b|do next|to do\b|behind)/.test(q) && /\b(i|my|me|im|i'm)\b/.test(q) && !/hurt|pain|sore/.test(q)) return 'todo';
  if (!me) return '';
  if (/\bpoints?\b/.test(q)) return 'points';
  if (/\b(xp|exp|level|lvl|experience)\b/.test(q)) return 'xp';
  if (/streak/.test(q)) return 'streak';
  if (/\b(rank|ranking|position|place|leaderboard|top)\b/.test(q)) return 'rank';
  if (/\b(next|upcoming)\b.{0,15}\b(lesson|class)|\bwhen\b.{0,20}\b(lesson|class)\b|\blesson (time|day)/.test(q)) return 'slot';
  if (/\bgrade\b/.test(q) && /\b(what|which)\b/.test(q)) return 'grade';
  if (/homework/.test(q) && /(mark|marked|check|feedback|result|score|status|done|see)/.test(q)) return 'hw';
  if (/\btasks?\b|assign|due\b/.test(q)) return 'tasks';
  if (/\b(score|scores|result|results|marks?|how (did|am) i (do|doing))\b/.test(q)) return 'results';
  if (/\b(badge|badges|trophy|trophies|award)\b/.test(q)) return 'badges';
  return '';
}
async function personal(kind, p) {
  const { sb } = window.AGA; const g = p.grade || 'debut', gname = GN[g] || g;
  const one = async (pr) => { try { const r = await pr; return r.data; } catch (e) { return null; } };
  if (kind === 'todo') {
    const prog = await one(sb.from('progress').select('key').eq('user_id', p.id)) || []; const done = new Set(prog.map(r => r.key));
    const titles = (window.AGA_PKG || {})[g] || []; const left = titles.map((t, i) => [i + 1, t]).filter(([n]) => !done.has(g + '-' + n));
    const tasks = await one(sb.from('assignments').select('title,due_date').eq('active', true).limit(20)) || [];
    if (!titles.length) return { a: 'Open Learn, then Lessons, and pick ' + gname + ' to see what is left.', go: 'app.html#course' };
    let a = `In ${gname} you have finished ${titles.length - left.length} of ${titles.length} lesson packages.`;
    if (left.length) a += ` Still to do: ${left.slice(0, 5).map(([n, t]) => n + '. ' + t).join('; ')}${left.length > 5 ? ` and ${left.length - 5} more` : ''}.`;
    a += done.has(g + '-check') ? ' You have done the Final Test. 🎉' : left.length ? ' After those comes the Final Test.' : ' All packages done, so the Final Test is next!';
    if (tasks.length) a += ` You also have ${tasks.length} task${tasks.length > 1 ? 's' : ''} from your teacher (see My account).`;
    return { a, go: left.length ? `app.html#course-${g}-${left[0][0]}` : `app.html#course-${g}-check` };
  }
  if (kind === 'points') {
    const pts = await one(sb.from('points').select('points').eq('student_id', p.id)) || []; const tot = pts.reduce((t, r) => t + r.points, 0);
    return { a: pts.length ? `You have ${tot} class point${tot === 1 ? '' : 's'} from your teacher (worth ${tot * 10} XP). Earn more with practice, effort and good playing in class!` : 'You have no class points yet. Your teacher gives them for practice, effort and playing well in class. Each one is worth 10 XP.', go: 'account.html' };
  }
  const st = (await one(sb.rpc('student_stats', {})) || [])[0] || null;
  if (kind === 'xp') { if (!st) return { a: 'Your XP and level are at the top of My account.', go: 'account.html' };
    const x = +st.xp || 0, L = 1 + Math.floor(Math.sqrt(x / 60)), next = 60 * L * L;
    return { a: `You have ${x} XP, so you are level ${L}. ${next - x} XP to reach level ${L + 1}. This week you earned ${+st.xp_week || 0} XP.`, go: 'account.html' }; }
  if (kind === 'streak') { const k = st ? +st.streak || 0 : null;
    return { a: k === null ? 'Your streak is on My account.' : k ? `Your streak is ${k} day${k > 1 ? 's' : ''} in a row! 🔥 Do one small thing today to keep it going.` : 'No streak right now. Do a quiz, a game or some practice today to start one!', go: 'account.html' }; }
  if (kind === 'rank') { const lb = await one(sb.rpc('leaderboard_xp', { period: 'week' })) || []; const m = lb.find(r => r.is_me);
    return { a: m ? `This week you are number ${m.rank} on the leaderboard with ${m.xp} XP.` : 'You are not on this week\'s leaderboard yet. Finish a quiz or game to get on it!', go: 'leaderboard.html' }; }
  if (kind === 'slot') { const sl = await one(sb.from('lesson_slots').select('starts_at,minutes').eq('student_id', p.id).gte('starts_at', new Date().toISOString()).order('starts_at').limit(1)) || [];
    return { a: sl.length ? `Your next lesson is ${new Date(sl[0].starts_at).toLocaleString([], { weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} (${sl[0].minutes} minutes).` : 'No upcoming lesson is booked yet. Check with your teacher.', go: 'account.html' }; }
  if (kind === 'grade') return { a: `You are working on ${gname}.`, go: `app.html#course-${g}` };
  if (kind === 'hw') { const hw = await one(sb.from('homework').select('title,mark,marked_at').eq('user_id', p.id).order('created_at', { ascending: false }).limit(5)) || [];
    if (!hw.length) return { a: 'You have not sent any homework yet. Open Homework to send a video or recording.', go: 'homework.html' };
    const w = hw.filter(h => !h.marked_at).length, m = hw.find(h => h.marked_at);
    return { a: (w ? `${w} piece${w > 1 ? 's are' : ' is'} waiting for your teacher. ` : 'Everything you sent has been marked. ') + (m ? `Latest mark: "${m.title}" got ${m.mark}/10.` : ''), go: 'homework.html' }; }
  if (kind === 'tasks') { const t = await one(sb.from('assignments').select('title,due_date').eq('active', true).order('created_at', { ascending: false }).limit(5)) || [];
    return { a: t.length ? 'Your tasks: ' + t.map(x => x.title + (x.due_date ? ' (due ' + x.due_date + ')' : '')).join('; ') + '.' : 'No tasks from your teacher right now.', go: 'account.html' }; }
  if (kind === 'results') { const r = await one(sb.from('results').select('kind,ref,score,max_score').eq('user_id', p.id).order('created_at', { ascending: false }).limit(1)) || [];
    return { a: r.length ? `Your latest result: ${r[0].ref} scored ${r[0].score}/${r[0].max_score} (${Math.round(r[0].score / r[0].max_score * 100)}%). All your results are on My account.` : 'No results yet. Try a lesson quiz or a game!', go: 'account.html' }; }
  if (kind === 'badges') return { a: 'Your badges are on My account under All badges. Earned ones are in colour.', go: 'account.html' };
  return null;
}

let bank = [], aiOn = false, mounted = false, VOCAB = new Set();
function prep(it) { it._k = new Set(words(it.k + ' ' + it.q)); it._q = new Set(words(it.q)); it._k.forEach(w => VOCAB.add(w)); return it; }
/* Fix small typos: swap an unknown word for a known word one letter away. */
const fixW = w => { if (VOCAB.has(w) || w.length < 4) return w; for (const v of VOCAB) if (v.length > 3 && ed1(w, v)) return v; return w; };
const LOW = new Set(['use', 'used', 'using', 'who', 'why', 'when', 'where', 'learn', 'explain', 'we', 'need', 'make', 'know', 'want', 'good', 'way', 'help', 'something', 'thing', 'like', 'mean']);
function score(q, item) {
  const all = [...new Set(words(q).map(fixW))]; if (!all.length) return 0;
  let core = all.filter(w => !LOW.has(w)); const low = core.length ? all.filter(w => LOW.has(w)) : []; if (!core.length) core = all;
  let s = 0, hit = 0, qhit = 0;
  core.forEach(w => { let v = 0;
    if (item._q.has(w)) { v = 1.6; qhit++; } else if (item._k.has(w)) v = 1.2;
    else if (w.length > 3 && [...item._k].some(k => k.length > 3 && (k.startsWith(w) || w.startsWith(k)))) v = .7;
    if (v) hit++; s += v; });
  low.forEach(w => { if (item._k.has(w)) s += .25; });
  s = s / Math.sqrt(core.length) + (hit === core.length && core.length > 1 ? .5 : 0) + .4 * qhit / (item._q.size || 1);
  return s * (item.boost ? 1.15 : 1);
}
function best(q) { return bank.map(it => ({ it, s: score(q, it) })).sort((a, b) => b.s - a.s); }
/* Chord names like "how do I play F#m7?" go straight to the chord finder. */
function chordAsk(raw) { const m = raw.match(/\b(play|chord|finger|shape|how)\b/i) && raw.match(/(?:^|\s)([A-G](?:#|b|♯|♭)?(?:maj7|maj|min|m7|m|7|sus2|sus4|dim|aug|5|add9|6|9)?)(?:\s+chord)?\s*\??$/); return m ? m[1] : ''; }
async function mount(p) {
  if (mounted) return; mounted = true;
  const { sb, settings } = window.AGA;
  bank = (window.AGA_FAQ || []).map(f => prep({ q: f[0], k: f[1], a: f[2], go: f[3] || '', src: 'built-in' }));
  try { const { data } = await sb.from('faq').select('question,answer,keywords').limit(300); (data || []).forEach(f => bank.unshift(prep({ q: f.question, k: (f.keywords || '') + ' ' + f.question, a: f.answer, go: '', src: 'teacher', boost: 1 }))); } catch (e) {}
  try { const s = await settings(); aiOn = s.ai_enabled === true; } catch (e) {}

  const fab = document.createElement('button'); fab.className = 'cb-fab'; fab.textContent = 'Ask'; fab.setAttribute('aria-label', 'Open the chat helper'); fab.setAttribute('aria-expanded', 'false');
  const panel = document.createElement('section'); panel.className = 'cb-panel'; panel.hidden = true; panel.setAttribute('aria-label', 'Chat helper');
  panel.innerHTML = '<div class="cb-head"><span>🎸 Guitar Learning Assistant</span><span class="cb-hbtns"><button type="button" class="cb-reset" aria-label="Start a new chat" title="New chat">↺</button><button type="button" class="cb-x" aria-label="Close chat">×</button></span></div><div class="cb-log" aria-live="polite"></div><div class="cb-chips"></div><form class="cb-form"><input maxlength="300" placeholder="Ask, or say: test me, explain, practice plan..." aria-label="Your question" enterkeyhint="send"><button class="btn sm">Send</button></form>';
  document.body.append(fab, panel);
  const log = panel.querySelector('.cb-log'), chips = panel.querySelector('.cb-chips'), input = panel.querySelector('input');
  const toggle = open => { panel.hidden = !open; fab.setAttribute('aria-expanded', open); if (open && matchMedia('(pointer:fine)').matches) input.focus(); };
  fab.onclick = () => toggle(panel.hidden); panel.querySelector('.cb-x').onclick = () => toggle(false);
  const T = (AGA.C && AGA.C.TEACHER_NAME) || 'your teacher';
  const history = []; const state = { grade: p.grade || 'debut', last: null, pending: null };
  const linkFor = go => go ? (/^[a-z0-9-]+$/.test(go) ? 'app.html#' + go : /^[a-z]+\.html(#[a-z0-9-]+)?$/.test(go) ? go : '') : '';
  const addLink = (m, go) => { const href = linkFor(go); if (!href) return; const a = document.createElement('a'); a.href = href; a.className = 'btn sm cb-open'; a.textContent = 'Open it'; m.appendChild(a); };
  const push = (m, who, text) => { log.appendChild(m); log.scrollTop = log.scrollHeight; history.push({ role: who === 'me' ? 'user' : 'model', text: String(text).slice(0, 400) }); if (history.length > 12) history.shift(); return m; };
  const say = (text, who, extra) => { const m = document.createElement('div'); m.className = 'cb-m ' + (who === 'me' ? 'cb-me' : 'cb-bot'); m.textContent = text;
    if (extra && extra.go) addLink(m, extra.go);
    if (extra && extra.src) { const s = document.createElement('div'); s.className = 'cb-src'; s.textContent = extra.src; m.appendChild(s); }
    return push(m, who, text); };
  /* Tool answers are built from escaped text only (see chat-tools.js). */
  const sayHTML = (html, go) => { const m = document.createElement('div'); m.className = 'cb-m cb-bot cb-rich'; m.innerHTML = html; if (go) addLink(m, go); return push(m, 'bot', m.textContent); };
  let typingEl = null; const typing = on => { if (on && !typingEl) { typingEl = document.createElement('div'); typingEl.className = 'cb-m cb-bot cb-typing'; typingEl.innerHTML = '<span></span><span></span><span></span>'; typingEl.setAttribute('aria-label', 'Thinking'); log.appendChild(typingEl); log.scrollTop = log.scrollHeight; } else if (!on && typingEl) { typingEl.remove(); typingEl = null; } };
  const setChips = list => { chips.innerHTML = ''; list.slice(0, 4).forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); chips.appendChild(b); }); };
  const one = async pr => { try { const r = await pr; return r.data; } catch (e) { return null; } };
  /* "What should I work on?" uses only this student's own results; nothing is made up. */
  async function weak() {
    const res = await one(sb.from('results').select('kind,ref,score,max_score,created_at').eq('user_id', p.id).order('created_at', { ascending: false }).limit(60)) || [];
    const prog = await one(sb.from('progress').select('key,stars').eq('user_id', p.id)) || [];
    const low = {}; res.filter(r => r.max_score > 0).forEach(r => { const k = r.ref; (low[k] = low[k] || []).push(r.score / r.max_score); });
    const weakRefs = Object.entries(low).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length]).filter(x => x[1] < .7).sort((a, b) => a[1] - b[1]).slice(0, 4);
    const titles = window.AGA_PKG || {}; const lowStars = prog.filter(r => /^(debut|g\d)-\d+$/.test(r.key) && r.stars <= 1).map(r => { const [g, n] = r.key.split('-'); return [r.key, (titles[g] || [])[n - 1] || r.key]; }).slice(0, 4);
    if (!res.length && !prog.length) return { html: '<p>I do not have any of your results yet, so I cannot tell what to work on. Try a lesson package quiz or say "test my knowledge", then ask me again.</p>', go: 'app.html#course' };
    if (!weakRefs.length && !lowStars.length) return { html: '<p>Your recent scores all look strong (70% or more). 🌟 Try the next lesson package, or a harder quiz: say "test me on grade ' + ((state.grade === 'debut' ? 0 : +state.grade.slice(1)) + 1) + '".</p>', go: 'app.html#course' };
    const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    let h = '<p><b>Here is what your own results say:</b></p><ul>';
    weakRefs.forEach(([k, v]) => { h += `<li>${e(k)}: average ${Math.round(v * 100)}%</li>`; }); lowStars.forEach(([k, t]) => { h += `<li>Lesson package "${e(t)}": 1 star or less. Try its quiz again.</li>`; });
    return { html: h + '</ul><p>Pick one, re-read the lesson, then retry the quiz. I can also quiz you on it: say "test me on ..." with the topic.</p>', go: lowStars.length ? 'app.html#course-' + lowStars[0][0] : 'app.html#course', chips: ['Test my knowledge', 'Create a 20 minute practice routine', 'Explain a guitar technique'] };
  }
  const saveResult = async (title, s, t) => { try { await sb.from('results').insert({ kind: 'practice', ref: ('Chat quiz: ' + title).slice(0, 80), score: s, max_score: t }); } catch (e) {} };
  const ctx = { state, say, sayHTML, setChips, typing, weak, saveResult, p };
  let busy = false;
  async function ask(q) {
    q = String(q).trim().slice(0, 300); if (!q || busy) return; say(q, 'me'); input.value = '';
    if (state.pending) { state.pending(q); return; }
    const pk = intent(q); if (pk) { busy = true; typing(true); let r = null; try { r = await personal(pk, p); } catch (e) {} typing(false); busy = false; if (r) { say(r.a, 'bot', { go: r.go }); return; } }
    if (window.AGA_TOOLS) { busy = true; let done = false; try { done = await AGA_TOOLS.handle(q, ctx); } catch (e) { console.error(e); } busy = false; typing(false); if (done) return; }
    const ch = chordAsk(q); if (ch && window.AGA_TOOLS) { const m = /^([A-G](?:#|b|♯|♭)?)(.*)$/.exec(ch); const r = AGA_TOOLS.explainChord(m[1], m[2] === 'min' ? 'm' : m[2] === 'maj' ? '' : m[2], state.grade); if (r) { sayHTML(r.html, r.go); setChips(r.chips); return; } }
    const r = best(q); const top = r[0];
    if (top && top.s >= 1.1) { say(top.it.a, 'bot', { go: top.it.go, src: top.it.src === 'teacher' ? 'Answer from ' + T : '' }); setChips(r.slice(1, 4).filter(x => x.s > .5).map(x => x.it.q)); return; }
    if (aiOn) {
      busy = true; typing(true);
      let data = null, err = null;
      for (let tries = 0; tries < 2 && !data; tries++) { try { const res = await sb.functions.invoke('chat', { body: { question: q, history: history.slice(-7, -1) } }); if (res.error) throw res.error; if (res.data && typeof res.data.answer === 'string' && res.data.answer.trim()) data = res.data; else throw new Error('empty'); } catch (e) { err = e; if (String(e && (e.message || e)).match(/429|limit|off|log in|not active/i)) break; } }
      typing(false); busy = false;
      if (data) { say(data.answer.slice(0, 2000), 'bot', { src: 'AI helper: double-check with ' + T + ' if unsure' }); return; }
      say('The AI helper is not available right now. Here are some answers I do know, or ask ' + T + ' in class.', 'bot'); setChips(r.slice(0, 4).map(x => x.it.q)); return;
    }
    say('I am not sure about that one. Did you mean one of these? You can also say "explain ..." for a technique, scale or chord, or ask ' + T + ' in class.', 'bot'); setChips(r.slice(0, 4).map(x => x.it.q));
  }
  panel.querySelector('form').onsubmit = e => { e.preventDefault(); ask(input.value); };
  const STARTERS = ['Teach me a new chord', 'Explain music theory', 'Test my knowledge', 'Create a practice routine', 'Help me prepare for my exam', 'Explain a guitar technique', 'What have I not done yet?', 'What should I work on?'];
  const hello = () => { log.innerHTML = ''; history.length = 0; state.last = null; state.pending = null; state.grade = p.grade || 'debut';
    say('Hi ' + p.display_name + '! I am your guitar learning assistant. I can explain techniques, scales and chords, quiz you, make practice plans and help with this website. What would you like to do?', 'bot');
    setChips(STARTERS.slice(0, 4)); const more = document.createElement('div'); more.className = 'cb-more'; STARTERS.slice(4).forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); more.appendChild(b); }); log.lastChild.appendChild(more); };
  panel.querySelector('.cb-reset').onclick = () => { if (!busy) hello(); };
  hello();
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
}
return { mount, best, chordAsk, intent, load: l => { bank = l.map(f => prep({ q: f[0], k: f[1], a: f[2], go: f[3] || '' })); } };
})();
