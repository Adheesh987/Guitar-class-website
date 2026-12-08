/* Exam practice room: unseen tests in the style of Rockschool (RSL) and Trinity guitar exams.
   Sight reading / quick study, improvisation & interpretation, Trinity playback, ear tests and general musicianship questions.
   Every test is generated fresh, so students never run out of practice. */
window.EXAMPREP = (() => {
let H, GID, LV, SR = null, STOP = null;
const GN = ['debut', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'];
const GNAME = { debut: 'Debut', g1: 'Grade 1', g2: 'Grade 2', g3: 'Grade 3', g4: 'Grade 4', g5: 'Grade 5', g6: 'Grade 6', g7: 'Grade 7', g8: 'Grade 8' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PLAIN = () => LV <= 3;

/* ---------- keys and note pools (written pitch; guitar sounds an octave lower) ---------- */
const KEYS = {
  rhythm: { n: 'Rhythm on one note (open G string)', tonic: 'G4', pool: ['G4'], ch: ['G'] },
  C1: { n: 'C major', tonic: 'C5', pool: ['G4', 'A4', 'B4', 'C5', 'D5'], ch: ['C', 'F', 'G', 'Am'] },
  Am1: { n: 'A minor', tonic: 'A4', pool: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5'], ch: ['Am', 'Dm', 'E', 'C'] },
  C2: { n: 'C major', tonic: 'C5', pool: ['E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'], ch: ['C', 'F', 'G', 'Am'] },
  Am2: { n: 'A minor', tonic: 'A4', pool: ['E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'], ch: ['Am', 'Dm', 'E', 'C'] },
  G3: { n: 'G major', tonic: 'G4', pool: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'], ch: ['G', 'C', 'D', 'Em'] },
  Em3: { n: 'E minor', tonic: 'E4', pool: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'], ch: ['Em', 'Am', 'B7', 'G'] },
  D4: { n: 'D major', tonic: 'D4', pool: ['A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5'], ch: ['D', 'G', 'A', 'Bm'] },
  F5: { n: 'F major', tonic: 'F4', pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5'], ch: ['F', 'Bb', 'C', 'Dm'] },
  Bm5: { n: 'B minor', tonic: 'B3', pool: ['F#3', 'G3', 'A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4'], ch: ['Bm', 'Em', 'F#', 'D'] },
  A6: { n: 'A major', tonic: 'A3', pool: ['E3', 'F#3', 'G#3', 'A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G#4', 'A4', 'B4', 'C#5', 'D5', 'E5'], ch: ['A', 'D', 'E', 'F#m'] },
  E7: { n: 'E major', tonic: 'E4', pool: ['B3', 'C#4', 'D#4', 'E4', 'F#4', 'G#4', 'A4', 'B4', 'C#5', 'D#5', 'E5', 'F#5', 'G#5'], ch: ['E', 'A', 'B', 'C#m'] },
  Dm8: { n: 'D minor', tonic: 'D4', pool: ['A3', 'Bb3', 'C#4', 'D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C#5', 'D5', 'E5', 'F5'], ch: ['Dm', 'Gm', 'A', 'Bb'] },
};
const KEYSBY = [['rhythm'], ['C1', 'Am1'], ['C2', 'Am2'], ['G3', 'Em3', 'C2'], ['G3', 'Em3', 'D4'], ['D4', 'F5', 'Bm5', 'Em3'], ['A6', 'D4', 'Bm5', 'F5'], ['E7', 'A6', 'Dm8', 'Bm5'], ['E7', 'Dm8', 'A6', 'F5']];
const parseN = s => { const m = s.match(/^([A-G])(#|b)?(\d)$/); return { l: m[1], acc: m[2] === '#' ? '♯' : m[2] === 'b' ? '♭' : '', o: +m[3] }; };
const nameOf = s => { const p = parseN(s); return p.l + p.acc; };

/* ---------- rhythm cells: numbers are beats, 'r' = rest ---------- */
const CELLS4 = [
  [[1, 1, 1, 1], [2, 2], [2, 1, 1], [1, 1, 2], [4], [1, 2, 1], [1, 1, 1, 'r1'], [2, 'r2']],
  [[3, 1], ['r1', 1, 2], [1, 3]],
  [[.5, .5, 1, 2], [1, .5, .5, 1, 1], [.5, .5, .5, .5, 2], [1, 1, .5, .5, 1]],
  [[1.5, .5, 2], [1.5, .5, 1, 1], ['r.5', .5, 1, 2], [1, 'r1', .5, .5, 1]],
  [[.5, .5, .5, .5, .5, .5, 1], [1, 1.5, .5, 1], [.5, 1, .5, 2]],
  [[.25, .25, .5, 1, 2], [.25, .25, .25, .25, 1, 2], [1, .25, .25, .5, 2]]];
const CELLS3 = [[[1, 1, 1], [2, 1], [3], [1, 2]], [], [[1, .5, .5, 1], [.5, .5, 2]], [[1.5, .5, 1]], [[.5, .5, .5, .5, 1]], [[.25, .25, .5, 2]]];
const cellLvl = () => [0, 1, 2, 3, 4, 5, 5, 5, 5][LV];
const cellsFor = ts => { const C = ts === 3 ? CELLS3 : CELLS4; return C.slice(0, cellLvl() + 1).flat(); };
const SPEC = [{ bars: 4, bpm: 70 }, { bars: 4, bpm: 70 }, { bars: 4, bpm: 75 }, { bars: 4, bpm: 80 }, { bars: 8, bpm: 80 }, { bars: 8, bpm: 85 }, { bars: 8, bpm: 90 }, { bars: 8, bpm: 95 }, { bars: 8, bpm: 100 }];

/* ---------- melody generator ---------- */
function walk(pool, tonic, n, endTonic) { const t = Math.max(0, pool.indexOf(tonic)); let i = t; const out = [];
  for (let k = 0; k < n; k++) { if (k === 0) { out.push(pool[i]); continue; } if (endTonic && k === n - 1) { out.push(pool[t]); continue; }
    const step = rnd(LV <= 1 ? [-1, -1, 1, 1, 0] : LV <= 3 ? [-2, -1, -1, 1, 1, 2, 0] : [-3, -2, -1, -1, 1, 1, 2, 3]); i = Math.max(0, Math.min(pool.length - 1, i + step)); out.push(pool[i]); }
  return out; }
function makePiece() {
  const sp = SPEC[LV]; const ts = LV >= 4 && Math.random() < .3 ? 3 : 4; const kid = rnd(KEYSBY[LV]); const K = KEYS[kid]; const cells = cellsFor(ts);
  const bars = []; for (let b = 0; b < sp.bars; b++) { if (b === sp.bars - 1) bars.push(ts === 3 ? [3] : rnd([[4], [2, 2]])); else bars.push(rnd(cells)); }
  const nNotes = bars.flat().filter(x => typeof x === 'number').length; const mel = walk(K.pool, K.tonic, nNotes, true);
  const dyn = LV >= 4 ? rnd(['mf', 'f', 'mp']) : null; let mi = 0; // dynamics letters start at Grade 4
  const ev = bars.map((bar, b) => bar.map((c, j) => { const rest = typeof c === 'string'; const dur = rest ? +c.slice(1) : c; const e = { rest, dur };
    if (!rest) { e.n = mel[mi++]; if (LV >= 4 && dur === 1 && Math.random() < .15) e.stac = 1; }
    if (b === 0 && j === 0 && dyn) e.mark = dyn; if (LV >= 4 && b === Math.floor(sp.bars / 2) && j === 0) e.mark = dyn === 'f' ? 'p' : 'f';
    if (LV >= 6 && j === 0) e.chd = K.ch[[0, 1, 2, 0, 3, 1, 2, 0][b % 8]];
    return e; }));
  return { kid, K, ts, bpm: sp.bpm, bars: ev, qsp: LV >= 6 };
}
const toStaff = e => { if (e.rest) return { rest: 1, dur: e.dur, mark: e.mark }; const p = parseN(e.n); return { d: H.dia(p.l, p.o), acc: p.acc, dur: e.dur, lab: '', mark: e.mark, stac: e.stac, chd: e.chd }; };
const soundMidi = n => { const p = parseN(n); return H.writtenToMidi(H.dia(p.l, p.o), p.acc) - 12; };
function tabPos(m) { let best = null; for (let s = 6; s >= 1; s--) { const f = m - H.OPEN[s - 1]; if (f >= 0 && f <= (LV >= 6 ? 12 : 5) && (!best || f < best[1])) best = [s, f]; } return best; }

/* ---------- drawing ---------- */
function staffLines(piece, idp) { const per = 4; const out = []; for (let l = 0; l * per < piece.bars.length; l++) { const bs = piece.bars.slice(l * per, l * per + per); const notes = []; const map = [];
    bs.forEach((bar, bi) => { if (bi) notes.push({ bar: 1 }); bar.forEach(e => { map.push(notes.length); notes.push(toStaff(e)); }); });
    out.push({ svg: H.staffSVG(notes, { ts: l === 0 ? [piece.ts, 4] : null, sp: 40, end: (l + 1) * per >= piece.bars.length, id: idp + l + '_' }), map, line: l }); }
  return out; }
function pieceHTML(piece, idp, tab) { const lines = staffLines(piece, idp);
  let h = lines.map(L => `<div class="scroll"><div style="min-width:${Math.min(980, 160 + L.map.length * 40)}px">${L.svg}</div></div>`).join('');
  if (tab) { const toks = []; piece.bars.forEach((bar, b) => { if (b) toks.push('|'); bar.forEach(e => { if (e.rest) return; const p = tabPos(soundMidi(e.n)); if (p) toks.push(p[0] + ':' + p[1]); }); });
    h += `<details class="ep-tab"><summary>Show TAB helper (frets only, read the rhythm from the notes)</summary>${COURSE.block(['tab', toks.join(' ')])}</details>`; }
  return h; }
function flatEvents(piece) { const out = []; const per = 4; piece.bars.forEach((bar, b) => { const line = Math.floor(b / per); bar.forEach(e => out.push({ ...e, bar: b, line })); }); return out; }

/* ---------- audio scheduler with Stop ---------- */
function stopAll() { if (STOP) { STOP(); STOP = null; } }
function run(events, onEnd) { stopAll(); const a = H.ac(); const t0 = a.currentTime + .15; let i = 0, live = true; const timers = [];
  const iv = setInterval(() => { if (!live) return; const now = a.currentTime; while (i < events.length && t0 + events[i].t < now + .25) { const e = events[i++]; const at = t0 + e.t; try { e.f(at, at - now); } catch (x) {} if (e.ui) timers.push(setTimeout(() => live && e.ui(), Math.max(0, (at - now) * 1000))); }
    if (i >= events.length) { clearInterval(iv); timers.push(setTimeout(() => { if (live) { live = false; STOP = null; onEnd && onEnd(); } }, 600)); } }, 40);
  STOP = () => { live = false; clearInterval(iv); timers.forEach(clearTimeout); onEnd && onEnd(true); };
}
const clickEv = (t, acc) => ({ t, f: at => H.click(at, acc) });
const pluckEv = (t, m, dur, ui) => ({ t, f: (at, w) => H.pluck(m, w, .5, Math.min(1.6, dur)), ui });
const chordEv = (t, name, vol = .32) => ({ t, f: (at, w) => { const ch = H.CHORDS.find(c => c.n === name) || H.CHORDS.find(c => c.n === name.replace(/7$/, '')); if (ch) H.strum(H.chordFrets(ch), w, 'D', vol); } });

/* ---------- 1. sight reading / quick study ---------- */
function srView() { SR = makePiece(); const p = SR; const qsp = p.qsp;
  return `<div class="card w"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${qsp ? 'Quick study piece' : 'Sight reading'}: ${esc(p.K.n)}, ${p.ts}/4, ${p.bpm} BPM</h3><button class="btn sm g" type="button" data-ep="newsr">🔄 New piece</button></div>
  <p class="note">${qsp ? 'Like the Rockschool Grade 6 to 8 quick study piece: learn it in the practice time, then play it with the backing. Chord symbols are shown so you can add your own ideas in the last bars.' : PLAIN() ? 'You have never seen this music before! Look at it, count it, then play it with the backing.' : 'An unseen piece. Use the practice time to check the key, rhythm and dynamics, then play it with the backing.'}</p>
  <div id="srMusic" class="ep-music">${pieceHTML(p, 'sr', LV <= 5)}</div>
  <div class="ep-steps"><div><b>1. Look</b><span>Time signature, key, highest and lowest notes, tricky rhythms.</span></div><div><b>2. Practise</b><span>Use the practice timer. Clap or tap the rhythm first.</span></div><div><b>3. Play</b><span>One bar count-in, then play with the backing. Keep going even if you slip!</span></div></div>
  <div class="row ep-ctl"><button class="btn g" type="button" data-ep="prac">⏱ Practice time 90 s</button><button class="btn" type="button" data-ep="playsr">▶ Play with backing</button><button class="btn g" type="button" data-ep="hearsr">👂 Hear how it goes</button><label class="row" style="gap:6px">Speed <input type="range" min="40" max="160" value="${p.bpm}" id="srBpm" style="width:120px"><b id="srBpmV">${p.bpm}</b></label></div>
  <div id="srStat" class="ep-stat"></div>${COURSE.recHTML(0, 120)}</div>`; }
function srPlay(withMel) { const p = SR; const bpm = +H.$('#srBpm').value; const bt = 60 / bpm; const ev = []; const stat = H.$('#srStat');
  for (let i = 0; i < p.ts; i++) ev.push({ ...clickEv(i * bt, i === 0), ui: () => { stat.textContent = 'Count-in: ' + (i + 1); } });
  let t = p.ts * bt; const fe = flatEvents(p); const lines = staffLines(p, 'sr'); let k = 0; const perLine = {}; fe.forEach(e => { perLine[e.line] = (perLine[e.line] || 0); });
  const idxIn = []; let c = 0, cur = -1; fe.forEach(e => { if (e.line !== cur) { cur = e.line; c = 0; } idxIn.push(c++); });
  const nb = p.bars.length; for (let b = 0; b < nb; b++) { for (let i = 0; i < p.ts; i++) ev.push(clickEv(t + (b * p.ts + i) * bt, i === 0)); const chd = p.bars[b][0].chd || (LV >= 1 ? p.K.ch[[0, 1, 2, 0][b % 4]] : null); if (chd) ev.push(chordEv(t + b * p.ts * bt, chd, .22)); }
  fe.forEach((e, n) => { const id = `sr${e.line}_${lines[e.line].map[idxIn[n]]}`; const ui = () => { H.$$('#srMusic .ep-now').forEach(x => x.classList.remove('ep-now')); const el = document.getElementById(id); el && el.classList.add('ep-now'); stat.textContent = `Bar ${e.bar + 1} of ${nb}`; };
    if (!e.rest && withMel) ev.push(pluckEv(t, soundMidi(e.n), e.dur * bt, ui)); else ev.push({ t, f: () => {}, ui }); t += e.dur * bt; });
  ev.sort((a, b) => a.t - b.t); const btn = H.$(withMel ? '[data-ep="hearsr"]' : '[data-ep="playsr"]'); btn.textContent = '■ Stop';
  run(ev, () => { btn.textContent = withMel ? '👂 Hear how it goes' : '▶ Play with backing'; H.$$('#srMusic .ep-now').forEach(x => x.classList.remove('ep-now')); stat.textContent = withMel ? '' : 'Finished! Play it again, or record it for your teacher.'; }); }

/* ---------- 2. improvisation & interpretation ---------- */
const IMP = [
  [['A', 'Minor pentatonic', ['Am', 'G', 'Am', 'G']], ['E', 'Minor pentatonic', ['Em', 'D', 'Em', 'D']], ['C', 'Major pentatonic', ['C', 'F', 'G', 'C']]],
  [['A', 'Minor pentatonic', ['Am', 'Dm', 'Am', 'E']], ['G', 'Major pentatonic', ['G', 'C', 'D', 'G']], ['E', 'Minor pentatonic', ['Em', 'C', 'D', 'Em']]],
  [['A', 'Blues', ['A7', 'D7', 'A7', 'E7']], ['D', 'Dorian', ['Dm', 'G', 'Dm', 'G']], ['G', 'Major', ['G', 'Em', 'C', 'D']], ['E', 'Natural minor', ['Em', 'C', 'D', 'B7']]],
  [['A', 'Mixolydian', ['A', 'G', 'D', 'A']], ['B', 'Natural minor', ['Bm', 'G', 'A', 'F#']], ['E', 'Blues', ['E7', 'A7', 'E7', 'B7']], ['F', 'Major', ['F', 'Dm', 'Bb', 'C']]]];
const INTERP = ['Play with a swing feel (long-short)', 'Start soft and get louder', 'Use some slides between notes', 'Play short, bouncy notes', 'Leave space: play a little, then rest', 'Repeat a short idea and change its ending', 'Use a bend or vibrato on the long notes'];
let IM = null;
function imView() { const set = IMP[Math.min(3, Math.floor(LV / 2))]; const [r, sc, chs] = rnd(set); const bars = LV >= 4 ? chs.concat(chs) : chs; const bpm = [70, 75, 80, 85, 90, 95, 100, 105, 110][LV]; const tips = LV >= 2 ? shuffle(INTERP).slice(0, LV >= 5 ? 2 : 1) : [];
  IM = { r, sc, bars, bpm };
  return `<div class="card w"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Improvise over: ${bars.map(esc).join(' | ')}</h3><button class="btn sm g" type="button" data-ep="newim">🔄 New chart</button></div>
  <p class="note">${PLAIN() ? 'Make up your own tune over the backing. Use the notes from the scale below. There are no wrong answers, just keep in time!' : 'Create your own part over the chord chart. Show the style, keep in time and follow the instructions below.'}</p>
  <div class="ep-chart">${bars.map((c, i) => `<div><small>Bar ${i + 1}</small><b>${esc(c.replace('#', '♯').replace(/^([A-G])b/, '$1♭'))}</b></div>`).join('')}</div>
  ${tips.length ? `<div class="card" style="border-left:6px solid var(--acc);margin:10px 0"><b>${PLAIN() ? 'Try to:' : 'Interpretation:'}</b> ${tips.map(esc).join('. ')}.</div>` : ''}
  ${COURSE.block(['sc', r, sc, LV <= 2 ? 5 : 12])}
  <div class="row ep-ctl"><button class="btn" type="button" data-ep="playim">▶ Play backing (count-in, then 4 times round)</button><label class="row" style="gap:6px">Speed <input type="range" min="50" max="160" value="${bpm}" id="imBpm" style="width:120px"><b id="imBpmV">${bpm}</b></label></div><div id="imStat" class="ep-stat"></div>${COURSE.recHTML(0, 90)}</div>`; }
function imPlay() { const bpm = +H.$('#imBpm').value, bt = 60 / bpm; const ev = []; const st = H.$('#imStat');
  for (let i = 0; i < 4; i++) ev.push({ ...clickEv(i * bt, i === 0), ui: () => st.textContent = 'Count-in ' + (i + 1) });
  let t = 4 * bt; for (let round = 0; round < 4; round++) IM.bars.forEach((c, b) => { for (let i = 0; i < 4; i++) ev.push(clickEv(t + i * bt, i === 0)); ev.push({ ...chordEv(t, c, .3), ui: () => { st.innerHTML = `Time round <b>${round + 1}</b> of 4 · Bar ${b + 1}: <b>${esc(c)}</b>`; H.$$('.ep-chart > div').forEach((d, j) => d.classList.toggle('on', j === b)); } }); ev.push(chordEv(t + 2 * bt, c, .22)); t += 4 * bt; });
  const btn = H.$('[data-ep="playim"]'); btn.textContent = '■ Stop'; run(ev, () => { btn.textContent = '▶ Play backing (count-in, then 4 times round)'; st.textContent = ''; H.$$('.ep-chart > div').forEach(d => d.classList.remove('on')); }); }

/* ---------- 3. Trinity-style playback ---------- */
let PB = null;
function pbView() { const K = KEYS[rnd(KEYSBY[Math.max(1, LV)])]; const len = LV >= 3 ? 2 : 1; const phrases = []; const cells = cellsFor(4).filter(c => c.every(x => typeof x === 'number'));
  for (let i = 0; i < 4; i++) { const bars = []; for (let b = 0; b < len; b++) bars.push(LV === 0 ? rnd([[1, 1, 2], [2, 2], [1, 1, 1, 1]]) : rnd(cells)); const n = bars.flat().length; const mel = LV === 0 ? Array(n).fill('G4') : walk(K.pool, K.tonic, n, i === 3); let k = 0; phrases.push(bars.map(bar => bar.map(d => ({ dur: d, n: mel[k++] })))); }
  PB = { K, len, phrases, bpm: [70, 70, 75, 80, 85, 90, 95, 100, 105][LV] };
  const showP = { ts: 4, bars: phrases.flat(), K, bpm: PB.bpm };
  return `<div class="card w"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Playback: ${esc(K.n)}, ${len} bar phrase${len > 1 ? 's' : ''}</h3><button class="btn sm g" type="button" data-ep="newpb">🔄 New playback</button></div>
  <p class="note">Like the Trinity Rock & Pop playback test: you hear a short phrase, then you copy it straight away in the gap. There are 4 phrases. ${LV === 0 ? 'All on the open G string.' : `First note: <b>${esc(nameOf(phrases[0][0][0].n))}</b>.`}</p>
  <div class="ep-big" id="pbBig">Ready?</div>
  <div class="row ep-ctl"><button class="btn" type="button" data-ep="playpb">▶ Start playback</button><label class="row" style="gap:6px">Speed <input type="range" min="50" max="140" value="${PB.bpm}" id="pbBpm" style="width:120px"><b id="pbBpmV">${PB.bpm}</b></label></div>
  <details><summary>Show the music (Trinity lets you read it in some versions of this test)</summary><div class="ep-music">${pieceHTML(showP, 'pb', LV <= 3)}</div></details>${COURSE.recHTML(0, 90)}</div>`; }
function pbPlay() { const bpm = +H.$('#pbBpm').value, bt = 60 / bpm; const ev = []; const big = H.$('#pbBig'); for (let i = 0; i < 4; i++) ev.push({ ...clickEv(i * bt, i === 0), ui: () => big.textContent = 'Count-in ' + (i + 1) });
  let t = 4 * bt; const root = H.CHORDS.find(c => c.n === PB.K.ch[0]) ? PB.K.ch[0] : null;
  PB.phrases.forEach((ph, pi) => { ['listen', 'you'].forEach(mode => { for (let b = 0; b < PB.len; b++) { for (let i = 0; i < 4; i++) ev.push(clickEv(t + (b * 4 + i) * bt, i === 0)); if (root) ev.push(chordEv(t + b * 4 * bt, root, .16)); }
      ev.push({ t, f: () => {}, ui: () => { big.textContent = mode === 'listen' ? `👂 Listen (${pi + 1} of 4)` : '🎸 Your turn!'; big.classList.toggle('you', mode === 'you'); } });
      if (mode === 'listen') { let tt = t; ph.flat().forEach(e => { ev.push(pluckEv(tt, soundMidi(e.n), e.dur * bt)); tt += e.dur * bt; }); }
      t += PB.len * 4 * bt; }); });
  ev.sort((a, b) => a.t - b.t); const btn = H.$('[data-ep="playpb"]'); btn.textContent = '■ Stop'; run(ev, () => { btn.textContent = '▶ Start playback'; big.textContent = 'Done! How many did you copy?'; big.classList.remove('you'); }); }

/* ---------- 4. ear tests ---------- */
let EAR = null, EARSC = { ok: 0, n: 0 };
const earKinds = () => [LV <= 3 && ['rhy', '🥁 Rhythmic recall'], LV >= 1 && ['mel', '🎵 Melodic recall'], LV >= 2 && ['qual', '🎶 Major or minor?'], LV >= 4 && ['harm', '🎼 Harmonic recall']].filter(Boolean);
function rhythm2() { const cells = cellsFor(4).filter(c => c.every(x => typeof x === 'number')).filter(c => LV >= 2 || !c.includes(.5)); return [rnd(cells), rnd(cells)]; }
function earNew(kind) { kind = kind || (EAR && EAR.kind) || earKinds()[0][0];
  if (kind === 'rhy') { const ans = rhythm2(); const key = r => r.flat().join(','); const opts = [ans]; let g = 0; while (opts.length < 3 && g++ < 60) { const o = rhythm2(); if (!opts.some(x => key(x) === key(o))) opts.push(o); }
    EAR = { kind, ans: key(ans), opts: shuffle(opts).map(o => ({ k: key(o), html: pieceHTML({ ts: 4, bars: o.map(b => b.map(d => ({ dur: d, n: 'B4' }))) }, 'er' + Math.random().toString(36).slice(2, 6), false) })), play: () => { const bt = .75, ev = []; for (let i = 0; i < 4; i++) ev.push(clickEv(i * bt, i === 0)); let t = 4 * bt; ans.flat().forEach(d => { ev.push(pluckEv(t, 55, d * bt)); t += d * bt; }); return ev; }, q: 'Which rhythm did you hear? (1 bar count-in first)' }; }
  if (kind === 'mel') { const K = KEYS[rnd(KEYSBY[Math.max(1, Math.min(LV, 5))])]; const n = [3, 3, 3, 4, 5, 5, 6, 7, 8][LV]; const ans = walk(K.pool, K.tonic, n, false); const key = a => a.join(',');
    const opts = [ans]; let g = 0; while (opts.length < 3 && g++ < 80) { const o = ans.slice(); const i = 1 + Math.floor(Math.random() * (n - 1)); const j = Math.max(0, Math.min(K.pool.length - 1, K.pool.indexOf(o[i]) + rnd([-2, -1, 1, 2]))); o[i] = K.pool[j]; if (LV >= 4 && Math.random() < .5) { const i2 = 1 + Math.floor(Math.random() * (n - 1)); o[i2] = K.pool[Math.max(0, Math.min(K.pool.length - 1, K.pool.indexOf(o[i2]) + rnd([-1, 1])))]; } if (!opts.some(x => key(x) === key(o))) opts.push(o); }
    EAR = { kind, ans: key(ans), opts: shuffle(opts).map(o => ({ k: key(o), html: (() => { const notes = o.map(s => { const p = parseN(s); return { d: H.dia(p.l, p.o), acc: p.acc, dur: 1, lab: LV <= 3 ? nameOf(s) : '' }; }); return `<div class="scroll">${H.staffSVG(notes, { sp: 44, end: 1 })}</div>`; })() })),
      play: () => { const bt = .7, ev = []; ans.forEach((s, i) => ev.push(pluckEv(i * bt, soundMidi(s), bt))); return ev; }, q: `${n} notes in ${K.n}. The first note is <b>${esc(nameOf(ans[0]))}</b>. Which tune did you hear?${LV >= 3 ? ' Then try to play it back on your guitar.' : ''}` }; }
  if (kind === 'qual') { const roots = ['A', 'D', 'E', 'G', 'C']; const r = rnd(roots); const types = LV >= 5 ? [['', 'Major (happy)'], ['m', 'Minor (sad)'], ['7', 'Dominant 7th (bluesy)']] : [['', 'Major (happy)'], ['m', 'Minor (sad)']]; let [suf, lab] = rnd(types); let nm = r + suf; if (!H.CHORDS.find(c => c.n === nm)) { suf = ''; lab = types[0][1]; nm = r; }
    EAR = { kind, ans: lab, opts: types.map(t => ({ k: t[1], html: `<b style="font-size:20px">${t[1]}</b>` })), play: () => [chordEv(0, nm, .38), { t: 1.2, f: (at, w) => { const ch = H.CHORDS.find(c => c.n === nm); const fr = H.chordFrets(ch); fr.forEach((f, i) => { if (f >= 0) H.pluck(H.OPEN[5 - i] + f, w + (5 - i) * 0 + i * .22, .4, .9); }); } }], q: 'Listen to the chord (strummed, then picked one note at a time). Is it...' }; }
  if (kind === 'harm') { const K = rnd([['C', ['C', 'Dm', 'Em', 'F', 'G', 'Am']], ['G', ['G', 'Am', 'Bm', 'C', 'D', 'Em']], ['D', ['D', 'Em', 'F#m', 'G', 'A', 'Bm']], ['A', ['A', 'Bm', 'C#m', 'D', 'E', 'F#m']]]); const RN = ['I', 'ii', 'iii', 'IV', 'V', 'vi'];
    const PROG = LV >= 6 ? [[0, 3, 4, 0], [0, 5, 3, 4], [0, 4, 5, 3], [1, 4, 0, 0], [0, 5, 1, 4], [5, 3, 0, 4], [0, 2, 3, 4]] : [[0, 3, 4, 0], [0, 5, 3, 4], [0, 4, 5, 3], [0, 3, 0, 4], [5, 3, 0, 4]];
    const sel = shuffle(PROG).slice(0, 3); const ans = sel[0]; const key = p => p.join(','); const ok = p => p.every(i => H.CHORDS.find(c => c.n === K[1][i]));
    EAR = { kind, ans: key(ans), opts: shuffle(sel).map(p => ({ k: key(p), html: `<b>${p.map(i => RN[i]).join(' – ')}</b><br><span class="note">${p.map(i => K[1][i].replace('#', '♯')).join(' – ')}</span>` })),
      play: () => { const ev = []; const bt = .7; for (let i = 0; i < 4; i++) ev.push(clickEv(i * bt, i === 0)); ans.forEach((ci, b) => { ev.push(chordEv(4 * bt + b * 4 * bt, ok(ans) ? K[1][ci] : K[1][0], .34)); ev.push(chordEv(4 * bt + b * 4 * bt + 2 * bt, ok(ans) ? K[1][ci] : K[1][0], .24)); }); return ev; }, q: `A 4-chord sequence in ${K[0]} major. Which one did you hear?` }; }
  EAR.plays = 0; return earHTML(); }
function earHTML() { const E = EAR; return `<div class="row ep-kinds">${earKinds().map(k => `<button class="chip ${k[0] === E.kind ? 'on' : ''}" type="button" data-ek="${k[0]}">${k[1]}</button>`).join('')}<span class="tag o" id="earSc">Score ${EARSC.ok} / ${EARSC.n}</span></div>
  <p><b>${E.q}</b></p><div class="row ep-ctl"><button class="btn" type="button" data-ep="earplay">▶ Play the test</button><span class="note" id="earPl">Listen twice before you choose.</span><button class="btn sm g" type="button" data-ep="earnew">🔄 New test</button></div>
  <div class="ep-opts">${E.opts.map((o, i) => `<button class="ep-opt" type="button" data-ek2="${esc(o.k)}"><span class="tag">${'ABC'[i]}</span>${o.html}</button>`).join('')}</div><div id="earFb"></div>`; }

/* ---------- 5. general musicianship questions ---------- */
const DURN = { 4: ['whole note', '4 beats'], 3: ['dotted half note', '3 beats'], 2: ['half note', '2 beats'], 1.5: ['dotted quarter note', '1 and a half beats'], 1: ['quarter note', '1 beat'], .5: ['eighth note', 'half a beat'], .25: ['sixteenth note', 'a quarter of a beat'] };
const DYN = { p: ['Soft', 'piano'], mp: ['Medium soft', 'mezzo piano'], mf: ['Medium loud', 'mezzo forte'], f: ['Loud', 'forte'] };
const INST = {
  electric: [
    [0, 'What does the volume knob on an electric guitar do?', 'Makes the sound louder or quieter', 'Changes the strings|Tunes the guitar|Changes the key'],
    [0, 'Which part "hears" the strings on an electric guitar?', 'The pickups', 'The frets|The tuning pegs|The strap buttons'],
    [0, 'What do you plug an electric guitar into to hear it properly?', 'An amplifier (amp)', 'A capo|A metronome|A footstool'],
    [0, 'What does the tone knob do?', 'Makes the sound brighter or darker', 'Makes the music faster|Tunes the strings|Turns the amp on'],
    [0, 'What does the pickup selector switch do?', 'Chooses which pickup you hear', 'Changes the tuning|Changes the tempo|Mutes the strings'],
    [0, 'What are the metal strips across the neck called?', 'Frets', 'Pickups|Saddles|Pegs'],
    [1, 'Which pickup usually sounds brighter and sharper?', 'The bridge pickup', 'The neck pickup|They sound the same|Neither'],
    [1, 'What does a distortion or overdrive pedal do?', 'Makes the sound crunchy and gritty', 'Makes it quieter|Tunes the guitar|Adds a click track'],
    [1, 'What is a humbucker?', 'A two-coil pickup that cancels hum', 'A type of string|A drum beat|A tuning peg'],
    [1, 'What does the whammy (tremolo) bar do?', 'Bends the pitch of the notes up or down', 'Switches pickups|Mutes the strings|Turns on reverb'],
    [1, 'Which effect repeats your notes like an echo?', 'Delay', 'Distortion|Compressor|Wah'],
    [1, 'Which effect sounds like playing in a big hall?', 'Reverb', 'Fuzz|Wah|Octave'],
    [1, 'What does a wah pedal do?', 'Sweeps the tone from dark to bright as you rock it', 'Turns the volume off|Tunes the guitar|Adds a drum beat']],
  acoustic: [
    [0, 'What makes an acoustic guitar loud without an amp?', 'The hollow body and sound hole', 'Pickups|Batteries|The capo'],
    [0, 'What are acoustic guitar strings usually made of?', 'Steel (metal)', 'Nylon|Rubber|Wood'],
    [0, 'What does a capo do?', 'Clamps the strings to make everything sound higher', 'Tunes the guitar|Makes it quieter|Holds the pick'],
    [0, 'What is the round hole in the body called?', 'The sound hole', 'The bridge|The nut|The fret'],
    [0, 'What holds the strings at the bottom of an acoustic guitar?', 'The bridge (with bridge pins)', 'The nut|The headstock|The pickguard'],
    [0, 'What protects the wood from pick scratches?', 'The pickguard', 'The saddle|The truss rod|The nut'],
    [1, 'What is the truss rod for?', 'Adjusting how straight the neck is', 'Tuning the strings|Holding the capo|Making it louder'],
    [1, 'What is an electro-acoustic guitar?', 'An acoustic with a built-in pickup so you can plug it in', 'An electric with no strings|A classical with steel strings|A bass guitar'],
    [1, 'Where should you pick for a warmer, softer tone?', 'Nearer the neck', 'Right next to the bridge|On the headstock|Behind the nut'],
    [1, 'What is a cutaway?', 'A scooped body shape that helps you reach high frets', 'A broken string|A type of capo|A strum pattern'],
    [1, 'What does the saddle do?', 'Holds the strings up and passes their vibration to the body', 'Tunes the string|Adds an echo|Holds the pick'],
    [1, 'Why might you use a lighter pick when strumming?', 'For a softer, brighter strum that is easier to control', 'To play louder bass notes|To tune faster|It never matters']],
  classical: [
    [0, 'What are classical guitar strings made of?', 'Nylon', 'Steel|Copper|Rubber'],
    [0, 'Which leg does a classical guitarist usually rest the guitar on?', 'The left leg (with a footstool or support)', 'The right leg|Both legs|Neither'],
    [0, 'Which letters name the plucking fingers?', 'p i m a', '1 2 3 4|a b c d|T I M R'],
    [0, 'In p i m a, what does "p" stand for?', 'The thumb', 'The index finger|The little finger|Piano'],
    [0, 'Is a classical guitar neck wider or thinner than an electric neck?', 'Wider', 'Thinner|The same|It has no neck'],
    [0, 'Do classical guitarists usually use a pick?', 'No, they pluck with fingers and nails', 'Yes, always|Only for chords|Only on the bass strings'],
    [1, 'What is a rest stroke (apoyando)?', 'Plucking so the finger comes to rest on the next string', 'Plucking with the thumb only|Not plucking at all|Strumming fast'],
    [1, 'What is a free stroke (tirando)?', 'Plucking so the finger moves past without touching the next string', 'Hitting the body|Bending the string|Using a pick'],
    [1, 'What does "sul ponticello" ask you to do?', 'Play near the bridge for a bright, thin tone', 'Play near the neck|Play loudly|Stop playing'],
    [1, 'What does "sul tasto" ask you to do?', 'Play over the fingerboard for a soft, warm tone', 'Play near the bridge|Tap the body|Use a pick'],
    [1, 'What is rasgueado?', 'A flamenco strum made by flicking the fingers out', 'A slow scale|A type of string|A rest'],
    [1, 'Why do classical guitarists shape their nails?', 'To control the tone and make clean notes', 'To tune the guitar|To hold a pick|It is only for looks']]};
let GTYPE = (() => { try { return localStorage.getItem('gth-ep-type') || 'electric'; } catch (e) { return 'electric'; } })();
function gmqMake() { const p = SR || makePiece(); if (!SR) SR = p; const fe = flatEvents(p); const notes = fe.filter(e => !e.rest); const Q = [];
  const opt = (a, pool) => [a, ...shuffle(pool.filter(x => x !== a)).slice(0, 3)];
  Q.push([`How many beats are in each bar of this piece?`, String(p.ts), opt(String(p.ts), ['2', '3', '4', '6']).slice(1).join('|'), `The top number of the time signature is ${p.ts}.`]);
  const b = Math.floor(Math.random() * p.bars.length); const e0 = p.bars[b].find(e => !e.rest); if (e0) { const nm = nameOf(e0.n); Q.push([`What is the name of the first note in bar ${b + 1}?`, nm, shuffle(['C', 'D', 'E', 'F', 'G', 'A', 'B'].filter(x => x !== nm[0])).slice(0, 3).join('|'), `Count up or down from a line or space you know. It is ${nm}.`]); }
  const e1 = rnd(notes); const d1 = DURN[e1.dur]; if (d1) { Q.push([`In bar ${e1.bar + 1} there is a ${d1[0]}. How long does it last?`, d1[1], shuffle(Object.values(DURN).map(x => x[1]).filter(x => x !== d1[1])).slice(0, 3).join('|'), `A ${d1[0]} lasts ${d1[1]}.`]);
    Q.push([`What is the name of a note that lasts ${d1[1]}?`, d1[0], shuffle(Object.values(DURN).map(x => x[0]).filter(x => x !== d1[0])).slice(0, 3).join('|'), `${d1[1]} = ${d1[0]}.`]); }
  const r = fe.find(e => e.rest); if (r) Q.push([`What does the sign in bar ${r.bar + 1} that is not a note tell you to do?`, 'Stay silent (it is a rest)', 'Play louder|Slide to the next note|Repeat the bar', 'Rests are silences. Keep counting through them.']);
  const m = fe.find(e => e.mark); if (m) { const D = DYN[m.mark]; const a = PLAIN() ? D[0] : `${D[0]} (${D[1]})`; Q.push([`What does the "${m.mark}" at the start of bar ${m.bar + 1} mean?`, a, Object.entries(DYN).filter(([k]) => k !== m.mark).slice(0, 3).map(([k, v]) => PLAIN() ? v[0] : `${v[0]} (${v[1]})`).join('|'), `${m.mark} = ${a.toLowerCase()}.`]); }
  if (fe.some(e => e.stac)) Q.push(['What do the small dots above or below some notes mean?', 'Play those notes short and detached', 'Play them louder|Hold them longer|Slide into them', PLAIN() ? 'Dots mean short, bouncy notes.' : 'Staccato: short and detached.']);
  Q.push(['What does the thick double line at the very end mean?', 'The end of the piece', 'Repeat from the start|Play louder|Rest for 2 beats', 'A thin line then a thick line means finish.']);
  if (notes.length) { const hi = notes.reduce((a, e) => soundMidi(e.n) > soundMidi(a.n) ? e : a); Q.push(['What is the highest note in this piece?', nameOf(hi.n), shuffle([...new Set(notes.map(e => nameOf(e.n)))].filter(x => x !== nameOf(hi.n))).concat(['F', 'B', 'D']).filter((x, i, a) => a.indexOf(x) === i && x !== nameOf(hi.n)).slice(0, 3).join('|'), `Look for the note highest on the staff: ${nameOf(hi.n)}.`]); }
  if (LV >= 3 && p.kid !== 'rhythm') Q.push(['What key is this piece in?', p.K.n, shuffle(['C major', 'G major', 'D major', 'F major', 'A minor', 'E minor', 'B minor', 'A major', 'E major', 'D minor'].filter(x => x !== p.K.n)).slice(0, 3).join('|'), `Look at the sharps or flats and the last note: ${p.K.n}.`]);
  const pick = shuffle(Q).slice(0, 4); const I = INST[GTYPE].filter(q => q[0] <= (LV >= 4 ? 1 : 0)); const iq = rnd(I); pick.push([iq[1], iq[2], iq[3], 'This is the question about your instrument.']);
  return pick; }
function gmqHTML() { const qs = gmqMake(); GMQ = qs; return `<div class="row"><b>My guitar:</b>${['electric', 'acoustic', 'classical'].map(t => `<button class="chip ${t === GTYPE ? 'on' : ''}" type="button" data-gt="${t}">${{ electric: '⚡ Electric', acoustic: '🪕 Acoustic', classical: '🎻 Classical' }[t]}</button>`).join('')}<button class="btn sm g" type="button" data-ep="newgmq">🔄 New questions</button></div>
  <p class="note">In a Rockschool exam the examiner asks 5 questions about music you just played and about your instrument. Here the questions are about this piece:</p><div class="ep-music">${pieceHTML(SR, 'gq', false)}</div>
  ${qs.map((q, i) => `<div class="card" style="margin:10px 0" data-gq="${i}"><p><span class="tag o">Q${i + 1}</span> <b>${esc(q[0])}</b></p><div class="qopt">${shuffle([q[1], ...q[2].split('|')]).map(o => `<button type="button">${esc(o)}</button>`).join('')}</div><div class="qfb"></div></div>`).join('')}<div id="gmqSum" class="card w"><b>Answer all 5 to see your mark.</b></div>`; }
let GMQ = [];

/* ---------- page ---------- */
const TABS = () => [['sr', LV >= 6 ? '📄 Quick study piece' : '📄 Sight reading'], LV >= 1 && LV <= 5 && ['im', '🎨 Improvisation'], LV >= 6 && ['im', '🎨 Improvise a solo'], ['pb', '🔁 Playback (Trinity)'], ['ear', '👂 Ear tests'], ['gmq', '❓ Musicianship questions']].filter(Boolean);
function render(h, gid) { H = h; GID = gid; LV = GN.indexOf(gid); SR = null; EAR = null; EARSC = { ok: 0, n: 0 };
  return `<div class="row" style="justify-content:space-between"><a href="#course-${gid}" class="btn sm g" style="text-decoration:none">← All ${GNAME[gid]} lessons</a><a href="#course-${gid}-check" class="btn sm" style="text-decoration:none">⭐ ${GNAME[gid]} Final Test</a></div>
  <h2>🎓 ${GNAME[gid]} exam practice room</h2>
  <p class="lead">${PLAIN() ? 'In a guitar exam you play your songs, then do some surprise tests. Practise the surprise tests here! Every test is new each time.' : 'Practise the unseen and supporting tests from guitar exams. Every test is generated fresh, so you can keep practising.'}</p>
  <details class="card w ep-boards"><summary><b>What is in the exam?</b> (Rockschool and Trinity)</summary><div class="g2">
   <div><h4>Rockschool (RSL) grade exam</h4><ul><li>3 pieces (60%)</li><li>Technical exercises: scales, arpeggios, chords, riffs</li><li>Sight reading <b>or</b> improvisation & interpretation (Debut to Grade 5), quick study piece (Grades 6 to 8): 10%</li><li>2 ear tests: 10%</li><li>5 general musicianship questions: 5%</li><li>Pass mark 60%</li></ul></div>
   <div><h4>Trinity guitar exams</h4><ul><li><b>Rock & Pop:</b> 3 songs plus session skills, either playback or improvising</li><li><b>Acoustic and classical:</b> pieces (66 marks), technical work (14 marks) and supporting tests (20 marks): sight reading, aural, improvisation, musical knowledge</li></ul></div></div>
   <p class="note">Your teacher will tell you which board and which options you are taking. The pieces and technical work are in your lessons and the Final Test.</p></details>
  <div class="chips ep-tabs" role="tablist">${TABS().map((t, i) => `<button class="chip ${i ? '' : 'on'}" type="button" role="tab" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>
  <div id="epBody"></div>`; }
function show(tab) { stopAll(); const b = H.$('#epBody'); H.$$('.ep-tabs .chip').forEach(c => c.classList.toggle('on', c.dataset.tab === tab));
  if (tab === 'sr') b.innerHTML = srView(); if (tab === 'im') b.innerHTML = imView(); if (tab === 'pb') b.innerHTML = pbView(); if (tab === 'ear') b.innerHTML = `<div class="card w" id="earBox">${earNew()}</div>`; if (tab === 'gmq') b.innerHTML = `<div class="card w" id="gmqBox">${gmqHTML()}</div>`;
  b.dataset.tab = tab; COURSE.bindBlocks(b); const label = { sr: LV >= 6 ? 'Quick study' : 'Sight reading', im: 'Improvisation', pb: 'Playback' }[tab]; const rec = b.querySelector('.ft-task');
  if (rec && label) { const title = tab === 'sr' ? `${label} (${SR.K.n}, ${SR.ts}/4)` : tab === 'im' ? `${label} over ${IM.bars.slice(0, 4).join(' ')}` : `${label} (${PB.K.n})`; COURSE.bindRec(b, GID, [{ t: title, s: 120 }], 'Exam practice'); }
  ['sr', 'im', 'pb'].forEach(k => { const r = H.$('#' + k + 'Bpm'); if (r) r.oninput = () => H.$('#' + k + 'BpmV').textContent = r.value; }); }
let hcBound = false;
function init(h, gid, main) { H = h; if (!hcBound) { hcBound = true; window.addEventListener('hashchange', stopAll); } main.querySelector('.ep-tabs').onclick = e => { const c = e.target.closest('[data-tab]'); if (c) show(c.dataset.tab); }; show('sr');
  const pr = { t: null }; if (main._epH) main.removeEventListener('click', main._epH); main._epH = e => { if (!document.getElementById('epBody')) return; const b = e.target.closest('[data-ep],[data-ek],[data-ek2],[data-gt],[data-gq] .qopt button'); if (!b) return; const a = b.dataset.ep;
    if (a === 'newsr') { stopAll(); H.$('#epBody').innerHTML = ''; show('sr'); }
    else if (a === 'newim') show('im'); else if (a === 'newpb') show('pb'); else if (a === 'newgmq') { SR = null; show('gmq'); }
    else if (a === 'playsr' || a === 'hearsr') { if (b.textContent.startsWith('■')) return stopAll(); srPlay(a === 'hearsr'); }
    else if (a === 'playim') { if (b.textContent.startsWith('■')) return stopAll(); imPlay(); }
    else if (a === 'playpb') { if (b.textContent.startsWith('■')) return stopAll(); pbPlay(); }
    else if (a === 'prac') { if (pr.t) { clearInterval(pr.t); pr.t = null; b.textContent = '⏱ Practice time 90 s'; return; } let s = 90; b.textContent = `⏱ ${s} s left (tap to stop)`; pr.t = setInterval(() => { s--; if (s <= 0 || !document.body.contains(b)) { clearInterval(pr.t); pr.t = null; b.textContent = '⏱ Practice time 90 s'; if (s <= 0) { H.$('#srStat').textContent = "Time's up! Now press Play with backing."; H.click(H.ac().currentTime + .05, true); } return; } b.textContent = `⏱ ${s} s left (tap to stop)`; }, 1000); }
    else if (a === 'earplay') { EAR.plays++; H.$('#earPl').textContent = EAR.plays >= 2 ? 'Now choose your answer.' : 'Listen once more, then choose.'; b.disabled = true; run(EAR.play().sort((x, y) => x.t - y.t), () => { b.disabled = false; }); }
    else if (a === 'earnew') { H.$('#earBox').innerHTML = earNew(); }
    else if (b.dataset.ek) { H.$('#earBox').innerHTML = earNew(b.dataset.ek); }
    else if (b.dataset.ek2 != null) { if (EAR.done) return; EAR.done = 1; const ok = b.dataset.ek2 === EAR.ans; EARSC.n++; if (ok) EARSC.ok++; H.$$('.ep-opt').forEach(o => o.classList.add(o.dataset.ek2 === EAR.ans ? 'ok' : o === b ? 'no' : 'dim'));
      H.$('#earFb').innerHTML = `<p><b style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? '✔ Correct! Great listening.' : '✘ Not this time. The green one is right. Press Play again to hear it.'}</b> <button class="btn sm" type="button" data-ep="earnew">Next test →</button></p>`; H.$('#earSc').textContent = `Score ${EARSC.ok} / ${EARSC.n}`; window.GTH && GTH.result && GTH.result('test', `ear-${GID}-${EAR.kind}`, ok ? 1 : 0, 1, 0); }
    else if (b.dataset.gt) { GTYPE = b.dataset.gt; try { localStorage.setItem('gth-ep-type', GTYPE); } catch (x) {} show('gmq'); }
    else { const card = b.closest('[data-gq]'); if (!card || card.dataset.done) return; card.dataset.done = 1; const q = GMQ[+card.dataset.gq]; const ok = b.textContent === q[1]; card.dataset.ok = ok ? 1 : 0;
      card.querySelectorAll('.qopt button').forEach(x => x.classList.add(x.textContent === q[1] ? 'ok' : x === b ? 'no' : 'dim')); card.querySelector('.qfb').innerHTML = `<p><b style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? '✔ Correct!' : '✘ Not quite.'}</b> ${esc(q[3])}</p>`;
      const done = H.$$('[data-gq][data-done]'); if (done.length === GMQ.length) { const s = done.filter(c => c.dataset.ok === '1').length; H.$('#gmqSum').innerHTML = `<h3>${s} / 5</h3><p>${s === 5 ? 'Perfect! Examiner-ready.' : s >= 3 ? 'Good. Try a new set to get all 5.' : 'Keep practising: look carefully at the music before you answer.'}</p><button class="btn" type="button" data-ep="newgmq">New questions</button>`; window.GTH && GTH.result && GTH.result('test', `gmq-${GID}`, s, 5, 0); } } }; main.addEventListener('click', main._epH); }
return { render, init, stop: stopAll, _make: () => makePiece(), _setLv: (h, g) => { H = h; LV = GN.indexOf(g); } };
})();
