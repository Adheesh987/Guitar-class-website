/* Chat helper: answers from built-in answers + the teacher's own answers. Optional free AI for anything else. */
window.AGA_CHAT = (() => {
const STOP = new Set('a an the is are am i im my me you your to of in on and or do does did how what whats why when where which can could should will would it its this that for with be at by from up as so if have has get got please pls plz tell explain mean means meaning about some any there their they we us our just really very'.split(' '));
const SYN = { practice: 'practise', practicing: 'practise', practising: 'practise', colour: 'color', favourite: 'favorite', tab: 'tab', tabs: 'tab', tablature: 'tab', plectrum: 'pick', pic: 'pick', measure: 'bar', measures: 'bar', bars: 'bar', quarter: 'crotchet', half: 'minim', whole: 'semibreve', eighth: 'quaver', sixteenth: 'semiquaver', note: 'note', notes: 'note', chords: 'chord', cord: 'chord', cords: 'chord', accord: 'chord', scales: 'scale', skale: 'scale', song: 'song', songs: 'song', tunes: 'song', exam: 'exam', exams: 'exam', test: 'exam', tests: 'exam', grading: 'grade', grades: 'grade', lvl: 'level', xp: 'xp', exp: 'xp', homework: 'homework', hw: 'homework', video: 'video', vid: 'video', vids: 'video', upload: 'upload', uploading: 'upload', submit: 'send', hurt: 'hurt', hurts: 'hurt', pain: 'hurt', painful: 'hurt', sore: 'hurt', ache: 'hurt', aching: 'hurt', password: 'password', pw: 'password', pwd: 'password', login: 'login', signin: 'login', logon: 'login', mic: 'microphone', mike: 'microphone', speed: 'tempo', bpm: 'bpm', faster: 'faster', quicker: 'faster', sound: 'sound', sounds: 'sound', buzzing: 'buzz', buzzes: 'buzz', buzzy: 'buzz', tuning: 'tune', tuned: 'tune', tunning: 'tune', toon: 'tune', strumming: 'strum', strums: 'strum', strummed: 'strum', amp: 'amp', amplifier: 'amp', guitars: 'guitar', guiter: 'guitar', gitar: 'guitar', guitr: 'guitar', guita: 'guitar', strings: 'string', fingers: 'finger', fret: 'fret', frets: 'fret', keys: 'key', rhythm: 'rhythm', rythm: 'rhythm', rhythem: 'rhythm', metronome: 'metronome', metronom: 'metronome', leaderbord: 'leaderboard', ranking: 'leaderboard', rank: 'leaderboard', streaks: 'streak', badges: 'badge', games: 'game', play: 'play', playing: 'play', played: 'play', learn: 'learn', learning: 'learn', teach: 'learn', start: 'start', begin: 'start', beginning: 'start', beginner: 'start', newbie: 'start', lesson: 'lesson', lessons: 'lesson', class: 'lesson', mute: 'mute', muting: 'mute', muted: 'mute', record: 'record', recording: 'record', recordings: 'record', recorder: 'record', nervous: 'nervous', scared: 'nervous', anxious: 'nervous', nerves: 'nervous', fix: 'fix', broken: 'broke', broke: 'broke', snapped: 'broke', snap: 'broke', u: 'you', ur: 'your', r: 'are', wat: 'what', wot: 'what', hw2: 'how', bend: 'bend', bending: 'bend', bends: 'bend', hammer: 'hammer', hammeron: 'hammer', pulloff: 'pull', sliding: 'slide', slides: 'slide', thx: 'thanks', ty: 'thanks', tq: 'thanks', thanx: 'thanks', '5th': 'fifth', '5ths': 'fifth', fifths: 'fifth', '3rd': 'third', '3rds': 'third', '7th': 'seventh', hii: 'hi', hey: 'hi', hello: 'hi', helo: 'hi' };
const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w;
const norm = w => { w = SYN[w] || w; return stem(w); };
const words = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9#/\s-]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(norm);
function ed1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; continue; } i++; j++; } } return d + (a.length - i) + (b.length - j) <= 1; }
let bank = [], aiOn = false, mounted = false, VOCAB = new Set();
function prep(it) { it._k = new Set(words(it.k + ' ' + it.q)); it._q = new Set(words(it.q)); it._k.forEach(w => VOCAB.add(w)); return it; }
/* Fix small typos: swap an unknown word for a known word one letter away. */
const fixW = w => { if (VOCAB.has(w) || w.length < 4) return w; for (const v of VOCAB) if (v.length > 3 && ed1(w, v)) return v; return w; };
function score(q, item) {
  const qw = [...new Set(words(q).map(fixW))]; if (!qw.length) return 0; let s = 0, hit = 0, qhit = 0;
  qw.forEach(w => { let v = 0;
    if (item._q.has(w)) { v = 1.6; qhit++; } else if (item._k.has(w)) v = 1.2;
    else if (w.length > 3 && [...item._k].some(k => k.length > 3 && (k.startsWith(w) || w.startsWith(k)))) v = .7;
    else if (w.length > 4 && [...item._k].some(k => k.length > 4 && ed1(w, k))) v = .8;
    if (v) hit++; s += v; });
  s = s / Math.sqrt(qw.length) + (hit === qw.length && qw.length > 1 ? .5 : 0) + .4 * qhit / (item._q.size || 1);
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
  panel.innerHTML = '<div class="cb-head"><span>Guitar helper</span><button aria-label="Close chat">×</button></div><div class="cb-log" aria-live="polite"></div><div class="cb-chips"></div><form class="cb-form"><input maxlength="300" placeholder="Ask a guitar question..." aria-label="Your question"><button class="btn sm">Send</button></form>';
  document.body.append(fab, panel);
  const log = panel.querySelector('.cb-log'), chips = panel.querySelector('.cb-chips'), input = panel.querySelector('input');
  const toggle = open => { panel.hidden = !open; fab.setAttribute('aria-expanded', open); if (open) input.focus(); };
  fab.onclick = () => toggle(panel.hidden); panel.querySelector('.cb-head button').onclick = () => toggle(false);
  const say = (text, who, extra) => { const m = document.createElement('div'); m.className = 'cb-m ' + (who === 'me' ? 'cb-me' : 'cb-bot'); m.textContent = text;
    const href = extra && extra.go ? (/^[a-z0-9-]+$/.test(extra.go) ? 'app.html#' + extra.go : /^[a-z]+\.html(#[a-z0-9-]+)?$/.test(extra.go) ? extra.go : '') : '';
    if (href) { const a = document.createElement('a'); a.href = href; a.className = 'btn sm'; a.style.cssText = 'display:inline-flex;margin-top:8px;text-decoration:none'; a.textContent = 'Open it'; m.appendChild(document.createElement('br')); m.appendChild(a); }
    if (extra && extra.src) { const s = document.createElement('div'); s.className = 'cb-src'; s.textContent = extra.src; m.appendChild(s); }
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
  const setChips = list => { chips.innerHTML = ''; list.slice(0, 4).forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); chips.appendChild(b); }); };
  let busy = false;
  async function ask(q) {
    q = String(q).trim().slice(0, 300); if (!q || busy) return; say(q, 'me'); input.value = '';
    const ch = chordAsk(q); if (ch && !best(q)[0].it._q.has(norm(ch.toLowerCase()))) { say('To see ' + ch + ': open Chords, tap the root note and the chord type at the top (or type ' + ch + ' in the Chord library search). You get the shape, finger numbers and the sound. Easy first chords are Em, Am, C, G, D, A and E.', 'bot', { go: 'app.html#chords' }); return; }
    const r = best(q); const top = r[0];
    if (top && top.s >= 1.1) { say(top.it.a, 'bot', { go: top.it.go, src: top.it.src === 'teacher' ? 'Answer from ' + (AGA.C.TEACHER_NAME || 'your teacher') : '' }); setChips(r.slice(1, 4).filter(x => x.s > .5).map(x => x.it.q)); return; }
    if (aiOn) {
      busy = true; const wait = say('Thinking...', 'bot');
      try { const { data, error } = await sb.functions.invoke('chat', { body: { question: q } }); wait.remove();
        if (error || !data || !data.answer) throw error || new Error('no answer');
        say(data.answer, 'bot', { src: 'AI helper: double-check with ' + (AGA.C.TEACHER_NAME || 'your teacher') + ' if unsure' }); }
      catch (e) { wait.remove(); say('The AI helper is resting right now. Try one of these, or ask ' + (AGA.C.TEACHER_NAME || 'your teacher') + ' in class.', 'bot'); setChips(r.slice(0, 4).map(x => x.it.q)); }
      busy = false; return;
    }
    say('I am not sure about that one. Did you mean one of these? You can also ask ' + (AGA.C.TEACHER_NAME || 'your teacher') + ' in class.', 'bot'); setChips(r.slice(0, 4).map(x => x.it.q));
  }
  panel.querySelector('form').onsubmit = e => { e.preventDefault(); ask(input.value); };
  say('Hi ' + p.display_name + '! I can help with guitar questions, theory and how this website works. What would you like to know?', 'bot');
  const STARTERS = ['How do I tune my guitar?', 'What chords should I learn first?', 'How do XP and levels work?', 'How do I send or upload my homework?', 'My fingers hurt. Is that normal?', 'How do I read TAB?', 'What is a key signature?', 'How long should I practise?', 'What is in a Rockschool exam?', 'Are there backing tracks?', 'How do I do a bend?', 'What does a time signature mean?'];
  setChips(STARTERS.sort(() => Math.random() - .5));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
}
return { mount, best, chordAsk, load: l => { bank = l.map(f => prep({ q: f[0], k: f[1], a: f[2], go: f[3] || '' })); } };
})();
