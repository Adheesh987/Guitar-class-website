{
/* ========== helpers ========== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SH = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const FL = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const OPEN = [64,59,55,50,45,40]; // string 1..6 (high e to low E)
const SNAME = ['e','B','G','D','A','E'];
const SCOL = ['var(--s1)','var(--s2)','var(--s3)','var(--s4)','var(--s5)','var(--s6)'];
const SCOLHEX = ['#9b5de5','#3a86ff','#2bb673','#f4c20d','#ff8c1a','#e63946'];
const nn = (m, flat) => (flat ? FL : SH)[((m % 12) + 12) % 12];
const nno = m => nn(m) + (Math.floor(m / 12) - 1);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
let showNames = true;
try { const v = localStorage.getItem('gth-names'); if (v === '0') showNames = false; } catch (e) {}

/* ========== audio ========== */
let AC = null; const bufCache = {};
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state !== 'running' && AC.state !== 'closed') { try { AC.resume(); } catch (e) {} } return AC; }
/* Tablets pause audio when the app is hidden or the screen rotates; wake it again when we come back. */
document.addEventListener('visibilitychange', () => { if (!document.hidden && AC && AC.state !== 'running') { try { AC.resume(); } catch (e) {} } });
function ksBuffer(midi) {
  if (bufCache[midi]) return bufCache[midi];
  const a = ac(); const sr = a.sampleRate; const f = 440 * Math.pow(2, (midi - 69) / 12);
  const len = Math.floor(sr * 2.6); const buf = a.createBuffer(1, len, sr); const d = buf.getChannelData(0);
  const N = Math.max(2, Math.round(sr / f)); const ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let idx = 0; const decay = midi < 50 ? 0.996 : 0.994;
  for (let i = 0; i < len; i++) { const nx = (idx + 1) % N; const v = (ring[idx] + ring[nx]) * 0.5 * decay; d[i] = ring[idx]; ring[idx] = v; idx = nx; }
  // gentle low-pass smoothing
  for (let i = 1; i < len; i++) d[i] = d[i] * 0.6 + d[i - 1] * 0.4;
  return (bufCache[midi] = buf);
}
function pluck(midi, when = 0, vol = 0.5, dur = 2.4, dest) {
  const a = ac(); if (!a) return; const t = a.currentTime + when;
  const s = a.createBufferSource(); s.buffer = ksBuffer(midi);
  const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t + dur, 0.08);
  s.connect(g).connect(dest || a.destination); s.start(t); s.stop(t + dur + 0.6);
}
function tone(freq, when, dur, vol = 0.18, type = 'triangle', dest) {
  const a = ac(); if (!a) return; const t = a.currentTime + when;
  const o = a.createOscillator(); o.type = type; o.frequency.value = freq;
  const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.setValueAtTime(vol, t + Math.max(0.02, dur - 0.05)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(dest || a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function click(t, accent) {
  const a = ac(); if (!a) return; const o = a.createOscillator(); const g = a.createGain();
  o.frequency.value = accent ? 1600 : 1000; g.gain.setValueAtTime(accent ? 0.5 : 0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.03);
}
const mfreq = m => 440 * Math.pow(2, (m - 69) / 12);
function strum(frets, when = 0, dir = 'D', vol = 0.35, dest) {
  // frets: array low E to high e
  const notes = []; for (let i = 0; i < 6; i++) { const f = frets[i]; if (f >= 0) notes.push(OPEN[5 - i] + f); }
  const ord = dir === 'U' ? [...notes].reverse() : notes;
  ord.forEach((m, i) => pluck(m, when + i * 0.018, vol, 2.4, dest));
}
const parseFrets = s => [...s].map(c => c === 'x' ? -1 : parseInt(c, 36));
function chordFrets(ch) { return Array.isArray(ch.f) ? ch.f : parseFrets(ch.f); }

/* ========== fretboard ========== */
function fretX(f, x0, L) { return x0 + L * (1 - Math.pow(2, -f / 12)); }
function fretboard(opts = {}) {
  const F = opts.frets || 15, W = 1200, x0 = 70, top = 30, gap = 32, H = top * 2 + gap * 5;
  const L = (W - x0 - 20) / (1 - Math.pow(2, -F / 12));
  const midX = f => f === 0 ? x0 - 34 : (fretX(f - 1, x0, L) + fretX(f, x0, L)) / 2;
  let s = `<svg class="fb" viewBox="0 0 ${W} ${H + 22}" style="min-width:${opts.minw || 860}px" role="img" aria-label="Guitar fretboard">`;
  s += `<defs><linearGradient id="rw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#243150"/><stop offset="1" stop-color="#2e1a10"/></linearGradient></defs>`;
  s += `<rect x="${x0}" y="${top - 16}" width="${W - x0 - 18}" height="${gap * 5 + 32}" rx="6" fill="url(#rw)"/>`;
  [3, 5, 7, 9, 15, 17, 19, 21].filter(f => f <= F).forEach(f => s += `<circle cx="${midX(f)}" cy="${top + gap * 2.5}" r="8" fill="#e8d9c2" opacity=".55"/>`);
  if (F >= 12) s += `<circle cx="${midX(12)}" cy="${top + gap * 1.5}" r="8" fill="#e8d9c2" opacity=".55"/><circle cx="${midX(12)}" cy="${top + gap * 3.5}" r="8" fill="#e8d9c2" opacity=".55"/>`;
  s += `<rect x="${x0 - 7}" y="${top - 16}" width="9" height="${gap * 5 + 32}" fill="#efe6d6"/>`;
  for (let f = 1; f <= F; f++) { const x = fretX(f, x0, L); s += `<line x1="${x}" x2="${x}" y1="${top - 16}" y2="${top + gap * 5 + 16}" stroke="#cfc6b6" stroke-width="3"/>`; }
  for (let f = 1; f <= F; f++) s += `<text x="${midX(f)}" y="${H + 16}" text-anchor="middle" font-size="15" font-weight="700" fill="${opts.numCol || 'currentColor'}" opacity=".75">${f}</text>`;
  for (let i = 0; i < 6; i++) { const y = top + gap * i; s += `<line x1="${x0 - 50}" x2="${W - 18}" y1="${y}" y2="${y}" stroke="${SCOLHEX[i]}" stroke-width="${1.6 + i * 0.55}"/>`; s += `<text x="8" y="${y + 6}" font-size="18" font-weight="800" fill="${SCOLHEX[i]}">${SNAME[i]}</text>`; }
  for (let i = 0; i < 6; i++) for (let f = 0; f <= F; f++) {
    const y = top + gap * i, x = midX(f), m = OPEN[i] + f; const mk = opts.mark ? opts.mark(i, f, m) : null;
    const cw = f === 0 ? 40 : (fretX(f, x0, L) - fretX(f - 1, x0, L));
    s += `<g class="note-dot" data-s="${i}" data-f="${f}" data-m="${m}"><rect x="${x - cw / 2}" y="${y - gap / 2}" width="${cw}" height="${gap}" fill="transparent"/>`;
    if (mk) { s += `<circle cx="${x}" cy="${y}" r="13" fill="${mk.c || '#c9a227'}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${(mk.l || '').length > 2 ? 10 : 13}" font-weight="800" fill="#fff">${mk.l || ''}</text>`; }
    else if (opts.all) { const nat = !SH[m % 12].includes('♯'); s += `<circle cx="${x}" cy="${y}" r="11" fill="${nat ? '#fff8ec' : '#a58b72'}" opacity="${nat ? .92 : .55}"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="${nat ? 13 : 10}" font-weight="800" fill="#131b2e">${nat ? SH[m % 12] : SH[m % 12]}</text>`; }
    s += `</g>`;
  }
  return s + '</svg>';
}
function bindBoard(el, onTap) {
  el.addEventListener('click', e => { const g = e.target.closest('.note-dot'); if (!g) return; const m = +g.dataset.m; pluck(m, 0, 0.55); const c = g.querySelector('circle'); if (c) { c.classList.remove('pulse'); void c.getBBox(); c.classList.add('pulse'); } onTap && onTap(+g.dataset.s, +g.dataset.f, m); });
}

/* ========== chord diagram ========== */
function chordSVG(ch, big) {
  const fr = chordFrets(ch); const fi = ch.fi ? [...ch.fi] : [];
  const used = fr.filter(f => f > 0); const max = Math.max(...used, 1), min = Math.min(...used, 99);
  const base = max > 4 ? min : 1; const rows = 5; const sx = 18, sy = 22, ox = 22, oy = 30;
  let s = `<svg viewBox="0 0 ${ox * 2 + sx * 5 + 10} ${oy + sy * rows + 14}" width="${big ? 220 : 120}" role="img" aria-label="${esc(ch.n)} chord diagram">`;
  for (let i = 0; i < 6; i++) s += `<line x1="${ox + i * sx}" x2="${ox + i * sx}" y1="${oy}" y2="${oy + sy * rows}" stroke="currentColor" stroke-width="${1 + (5 - i) * .25}"/>`;
  for (let r = 0; r <= rows; r++) s += `<line x1="${ox}" x2="${ox + sx * 5}" y1="${oy + r * sy}" y2="${oy + r * sy}" stroke="currentColor" stroke-width="1.2"/>`;
  if (base === 1) s += `<rect x="${ox - 1}" y="${oy - 5}" width="${sx * 5 + 2}" height="5" fill="currentColor"/>`;
  else s += `<text x="${ox + sx * 5 + 6}" y="${oy + sy * .7}" font-size="11" font-weight="800" fill="currentColor">${base}fr</text>`;
  if (ch.b) { const r = ch.b - base; const strs = fr.map((f, i) => f >= ch.b ? i : -1).filter(i => i >= 0); const a = strs[0], b = strs[strs.length - 1]; s += `<rect x="${ox + a * sx - 7}" y="${oy + r * sy + sy / 2 - 7}" width="${(b - a) * sx + 14}" height="14" rx="7" fill="#c9a227"/>`; }
  fr.forEach((f, i) => {
    const x = ox + i * sx;
    if (f < 0) s += `<text x="${x}" y="${oy - 10}" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">×</text>`;
    else if (f === 0) s += `<circle cx="${x}" cy="${oy - 14}" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
    else { const r = f - base; const fn = fi[i]; if (!(ch.b && f === ch.b && fn === '1' && i !== fr.findIndex(v => v === ch.b))) { s += `<circle cx="${x}" cy="${oy + r * sy + sy / 2}" r="7.5" fill="#c9a227"/>`; if (fn && fn !== '0' && fn !== 'x') s += `<text x="${x}" y="${oy + r * sy + sy / 2 + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${fn}</text>`; } else if (i === fr.findIndex(v => v === ch.b)) {} }
  });
  if (ch.b) { const r = ch.b - base; const a = fr.findIndex(v => v === ch.b); s += `<text x="${ox + a * sx}" y="${oy + r * sy + sy / 2 + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">1</text>`; }
  return s + '</svg>';
}

/* ========== staff ========== */
const LET = ['C','D','E','F','G','A','B'], LSEMI = [0,2,4,5,7,9,11];
const dia = (l, o) => LET.indexOf(l) + o * 7; // diatonic index
function staffSVG(notes, o = {}) {
  // notes: [{d, acc, dur, hl, lab}] written pitch; E4 bottom line d=30
  const gap = 12, top = 46, w = o.w || Math.max(200, 90 + notes.length * 46), h = top + gap * 4 + 60;
  const yOf = d => top + gap * 4 - (d - 30) * gap / 2;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w * 1.6}px" role="img" aria-label="Staff notation">`;
  for (let i = 0; i < 5; i++) s += `<line x1="6" x2="${w - 6}" y1="${top + i * gap}" y2="${top + i * gap}" stroke="currentColor" stroke-width="1.2"/>`;
  s += `<text x="8" y="${top + gap * 3.1}" font-size="${gap * 4.1}" class="mus" fill="currentColor" style="font-family:'Noto Music'">\u{1D11E}</text>`;
  if (o.ts) s += `<text x="56" y="${top + gap * 1.8}" font-size="22" font-weight="800" font-family=Fraunces fill="currentColor">${o.ts[0]}</text><text x="56" y="${top + gap * 3.8}" font-size="22" font-weight="800" font-family=Fraunces fill="currentColor">${o.ts[1]}</text>`;
  let x = o.ts ? 96 : 78; let beat = 0;
  notes.forEach((n, i) => {
    if (n.bar) { s += `<line x1="${x - 14}" x2="${x - 14}" y1="${top}" y2="${top + gap * 4}" stroke="currentColor" stroke-width="1.3"/>`; return; }
    if (n.mark) s += `<text x="${x - 6}" y="${top - 14}" font-size="16" font-weight="800" font-style="italic" font-family="Georgia,serif" fill="currentColor">${esc(n.mark)}</text>`;
    if (n.chd) s += `<text x="${x - 8}" y="${top - 30}" font-size="14" font-weight="800" fill="var(--acc)">${esc(n.chd)}</text>`;
    if (n.rest) { const g = { 4: '\u{1D13B}', 3: '\u{1D13C}', 2: '\u{1D13C}', 1: '\u{1D13D}', .5: '\u{1D13E}', .25: '\u{1D13F}' }[n.dur || 1] || '\u{1D13D}'; const ry = (n.dur || 1) >= 4 ? top + gap * 1.05 : (n.dur || 1) >= 2 ? top + gap * 2 : top + gap * 2.9; s += `<text id="${o.id ? o.id + i : ''}" x="${x}" y="${ry}" text-anchor="middle" font-size="${(n.dur || 1) >= 2 ? 30 : 34}" class="mus" fill="${n.hl ? 'var(--acc)' : 'currentColor'}" style="font-family:'Noto Music'">${g}</text>`; if (n.dur === 3) s += `<circle cx="${x + 14}" cy="${top + gap * 1.6}" r="2.4" fill="currentColor"/>`; x += o.sp || 46; beat += n.dur || 1; return; }
    const y = yOf(n.d); const col = n.hl ? 'var(--acc)' : 'currentColor';
    // ledger lines
    for (let d = 28; d >= n.d; d -= 2) s += `<line x1="${x - 11}" x2="${x + 11}" y1="${yOf(d)}" y2="${yOf(d)}" stroke="currentColor" stroke-width="1.3"/>`;
    for (let d = 40; d <= n.d; d += 2) s += `<line x1="${x - 11}" x2="${x + 11}" y1="${yOf(d)}" y2="${yOf(d)}" stroke="currentColor" stroke-width="1.3"/>`;
    if (n.acc) s += `<text x="${x - 22}" y="${y + 6}" font-size="20" fill="${col}" text-anchor="middle">${n.acc}</text>`;
    const dur = n.dur || 1; const open = dur >= 2; const up = n.d < 34;
    s += `<ellipse id="${o.id ? o.id + i : ''}" cx="${x}" cy="${y}" rx="7" ry="5.2" transform="rotate(-20 ${x} ${y})" fill="${open ? 'none' : col}" stroke="${col}" stroke-width="2.2"/>`;
    if (dur < 4) { const sx = up ? x + 6.5 : x - 6.5, y2 = up ? y - 34 : y + 34; s += `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${y2}" stroke="${col}" stroke-width="1.6"/>`; if (dur === .5 || dur === .25) s += `<path d="M${sx} ${y2} q 10 ${up ? 8 : -8} 8 ${up ? 20 : -20}" fill="none" stroke="${col}" stroke-width="2"/>`; }
    if (dur === 1.5 || dur === 3) s += `<circle cx="${x + 13}" cy="${y - ((n.d % 2 === 0) ? 3 : 0)}" r="2.4" fill="${col}"/>`;
    if (n.stac) s += `<circle cx="${x}" cy="${up ? y + 12 : y - 12}" r="2.4" fill="${col}"/>`;
    if (n.lab) s += `<text x="${x}" y="${top + gap * 4 + 50}" text-anchor="middle" font-size="13" font-weight="800" fill="${col}">${esc(n.lab)}</text>`;
    x += o.sp || 46; beat += dur;
  });
  if (o.end) s += `<line x1="${x - 18}" x2="${x - 18}" y1="${top}" y2="${top + gap * 4}" stroke="currentColor" stroke-width="1.3"/><rect x="${x - 14}" y="${top}" width="5" height="${gap * 4}" fill="currentColor"/>`;
  return s + '</svg>';
}
const writtenToMidi = (d, acc) => { const l = d % 7, o = Math.floor(d / 7); return (o + 1) * 12 + LSEMI[l] + (acc === '♯' ? 1 : acc === '♭' ? -1 : 0); };

/* ========== spelling ========== */
const ROOTS = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
function spell(root, semi, deg) {
  // root like 'E♭'; deg = 1..7 (degree number)
  const rl = root[0]; const rAcc = root.includes('♯') ? 1 : root.includes('♭') ? -1 : 0;
  const rpc = (LSEMI[LET.indexOf(rl)] + rAcc + 12) % 12;
  const li = (LET.indexOf(rl) + deg - 1) % 7; const L = LET[li];
  let diff = ((rpc + semi) - LSEMI[li]) % 12; if (diff > 6) diff -= 12; if (diff < -6) diff += 12;
  return L + (diff === 1 ? '♯' : diff === 2 ? '\u{1D12A}' : diff === -1 ? '♭' : diff === -2 ? '\u{1D12B}' : '');
}
const DEGMAP = {0:[1,''],1:[2,'♭'],2:[2,''],3:[3,'♭'],4:[3,''],5:[4,''],6:[5,'♭'],7:[5,''],8:[6,'♭'],9:[6,''],10:[7,'♭'],11:[7,'']};
function degreesFor(semis) {
  if (semis.length === 7) return semis.map((s, i) => { const nat = [0,2,4,5,7,9,11][i]; const d = s - nat; return [i + 1, d === 1 ? '♯' : d === -1 ? '♭' : d === 2 ? '♯♯' : d === -2 ? '♭♭' : '']; });
  if (semis.length === 6 && semis.join() === '0,2,4,6,8,10') return [[1,''],[2,''],[3,''],[4,'♯'],[5,'♯'],[7,'♭']];
  return semis.map(s => DEGMAP[s]);
}
const rootPc = r => (LSEMI[LET.indexOf(r[0])] + (r.includes('♯') ? 1 : r.includes('♭') ? -1 : 0) + 12) % 12;

/* ========== chord formulas ========== */
const CTYPES = [
['Major','',[0,4,7],[1,3,5],'1 3 5','Happy, bright'],['Minor','m',[0,3,7],[1,3,5],'1 ♭3 5','Sad, serious'],
['Diminished','dim',[0,3,6],[1,3,5],'1 ♭3 ♭5','Tense, spooky'],['Augmented','aug',[0,4,8],[1,3,5],'1 3 ♯5','Dreamy, unsettled'],
['Power chord','5',[0,7],[1,5],'1 5','Neutral, heavy'],['Sus2','sus2',[0,2,7],[1,2,5],'1 2 5','Open, airy'],['Sus4','sus4',[0,5,7],[1,4,5],'1 4 5','Waiting to resolve'],
['Major 6','6',[0,4,7,9],[1,3,5,6],'1 3 5 6','Sweet, retro'],['Minor 6','m6',[0,3,7,9],[1,3,5,6],'1 ♭3 5 6','Dark, jazzy'],
['Dominant 7','7',[0,4,7,10],[1,3,5,7],'1 3 5 ♭7','Bluesy, wants to resolve'],['Major 7','maj7',[0,4,7,11],[1,3,5,7],'1 3 5 7','Dreamy, smooth'],
['Minor 7','m7',[0,3,7,10],[1,3,5,7],'1 ♭3 5 ♭7','Mellow, soulful'],['Half-diminished','m7♭5',[0,3,6,10],[1,3,5,7],'1 ♭3 ♭5 ♭7','Dark, jazzy'],
['Diminished 7','dim7',[0,3,6,9],[1,3,5,7],'1 ♭3 ♭5 ♭♭7','Suspense, horror film'],['Add9','add9',[0,4,7,14],[1,3,5,9],'1 3 5 9','Bright, shimmering'],
['Dominant 9','9',[0,4,7,10,14],[1,3,5,7,9],'1 3 5 ♭7 9','Funky'],['Major 9','maj9',[0,4,7,11,14],[1,3,5,7,9],'1 3 5 7 9','Lush'],['Minor 9','m9',[0,3,7,10,14],[1,3,5,7,9],'1 ♭3 5 ♭7 9','Smooth, R&B'],
['7♯9','7♯9',[0,4,7,10,15],[1,3,5,7,9],'1 3 5 ♭7 ♯9','Gritty "Hendrix chord"'],['7♭9','7♭9',[0,4,7,10,13],[1,3,5,7,9],'1 3 5 ♭7 ♭9','Tense, Spanish'],
['Dominant 11','11',[0,4,7,10,14,17],[1,3,5,7,9,11],'1 (3) 5 ♭7 9 11','Open, gospel'],['Dominant 13','13',[0,4,7,10,14,21],[1,3,5,7,9,13],'1 3 5 ♭7 9 13','Big band, funky']];
function chordNotes(root, t) {
  return t[2].map((s, i) => { const deg = ((t[3][i] - 1) % 7) + 1; return spell(root, s % 12, deg); });
}

/* ========== scheduling loop (metronome / strum) ========== */
let loop = null;
function stopLoop() { if (loop) { clearInterval(loop.id); loop.onstop && loop.onstop(); loop = null; } }
function startLoop(stepDur, nSteps, onStep, onstop) {
  stopLoop(); const a = ac(); if (!a) return; let next = a.currentTime + 0.08, step = 0;
  loop = { onstop, id: setInterval(() => { if (next < a.currentTime - 0.06) next = a.currentTime + 0.03; /* the device stalled: skip missed beats instead of firing them all at once */ while (next < a.currentTime + 0.12) { const t = next, st = step; onStep(st, t); const delay = Math.max(0, (t - a.currentTime) * 1000); setTimeout(() => loop && loop.vis && loop.vis(st), delay); next += stepDur(); step = (step + 1) % nSteps(); } }, 25) };
  return loop;
}


/* ========== drum machine for the metronome ========== */
// b = beats per bar, u = steps per beat. Steps: k kick, s snare, g ghost snare, h closed hat, o open hat, c clap, r rim, t tom
const GROOVES = [
  { id: 'click', n: '🔔 Click only (metronome)' },
  { id: 'rock', n: '🤘 Rock beat', b: 4, u: 4, k: [0, 8, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14], kid: 'The classic. Boom (kick) on 1 and 3, crack (snare) on 2 and 4.' },
  { id: 'pop', n: '🎤 Pop beat', b: 4, u: 4, k: [0, 6, 8], s: [4, 12], c: [12], h: [0, 2, 4, 6, 8, 10, 12, 14], kid: 'Bouncy radio beat. Great for strumming songs.' },
  { id: 'funk', n: '🕺 Funk groove', b: 4, u: 4, k: [0, 3, 6, 10], s: [4, 12], g: [7, 9, 15], h: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], kid: 'Busy and dancy. Lock in with 16th note strums.' },
  { id: 'hiphop', n: '🧢 Hip-hop', b: 4, u: 4, k: [0, 7, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14], o: [14], kid: 'Laid back and heavy. Nice for chord riffs.' },
  { id: 'disco', n: '🪩 Disco', b: 4, u: 4, k: [0, 4, 8, 12], s: [4, 12], h: [0, 4, 8, 12], o: [2, 6, 10, 14], kid: 'Kick on every beat, open hi-hat in between.' },
  { id: 'shuffle', n: '🎷 Blues shuffle', b: 4, u: 3, k: [0, 6], s: [3, 9], h: [0, 2, 3, 5, 6, 8, 9, 11], kid: 'Long-short swing feel. Perfect for 12-bar blues.' },
  { id: 'reggae', n: '🌴 Reggae one drop', b: 4, u: 4, k: [8], r: [8], h: [0, 2, 4, 6, 8, 10, 12, 14], kid: 'Kick and rim only on beat 3. Strum on the "&".' },
  { id: 'bossa', n: '🌊 Bossa nova', b: 4, u: 4, k: [0, 6, 8, 14], r: [0, 6, 12], h: [0, 2, 4, 6, 8, 10, 12, 14], kid: 'Soft Latin groove for jazzy chords.' },
  { id: 'metal', n: '🔥 Metal double kick', b: 4, u: 4, k: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], s: [4, 12], h: [0, 4, 8, 12], kid: 'Fast double kick. Try power chords and palm muting.' },
  { id: 'waltz', n: '💃 Waltz 3/4', b: 3, u: 2, k: [0], s: [2, 4], h: [0, 1, 2, 3, 4, 5], kid: '3 beats in a bar: BOOM chick chick.' },
  { id: 'six8', n: '🌙 6/8 slow ballad', b: 6, u: 1, k: [0], s: [3], h: [0, 1, 2, 3, 4, 5], kid: 'Count 6 in each bar. Feels like rocking a boat.' },
];
let DN = null; function drumNoise() { const a = ac(); if (!DN || DN.sampleRate !== a.sampleRate) { DN = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = DN.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return DN; }
function drumHit(kind, t, vol = 1) { const a = ac(); if (!a) return; const out = a.createGain(); out.gain.value = vol; out.connect(a.destination);
  const env = (node, peak, dec) => { const g = a.createGain(); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.001, t + dec); node.connect(g).connect(out); return g; };
  const noise = (type, f, peak, dec, q = 1) => { const n = a.createBufferSource(); n.buffer = drumNoise(); const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; n.connect(fl); env(fl, peak, dec); n.start(t); n.stop(t + dec + .02); };
  const osc = (f0, f1, peak, dec, type = 'sine') => { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dec * .8); env(o, peak, dec); o.start(t); o.stop(t + dec + .02); };
  if (kind === 'k') osc(150, 45, .9, .32);
  else if (kind === 's') { noise('highpass', 1500, .5, .17); osc(220, 160, .35, .1, 'triangle'); }
  else if (kind === 'g') noise('highpass', 1800, .12, .07);
  else if (kind === 'h') noise('highpass', 7500, .22, .045);
  else if (kind === 'o') noise('highpass', 6500, .2, .28);
  else if (kind === 'c') { [0, .012, .024].forEach(d => { const n = a.createBufferSource(); n.buffer = drumNoise(); const fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 1500; n.connect(fl); const g = a.createGain(); g.gain.setValueAtTime(.4, t + d); g.gain.exponentialRampToValueAtTime(.001, t + d + .09); fl.connect(g).connect(out); n.start(t + d); n.stop(t + d + .12); }); }
  else if (kind === 'r') { osc(1700, 1500, .25, .04, 'square'); noise('bandpass', 2500, .2, .04, 3); }
  else if (kind === 't1' || kind === 't2' || kind === 't3') osc({ t1: 260, t2: 190, t3: 130 }[kind], { t1: 180, t2: 130, t3: 90 }[kind], .7, .25);
}
/* ========== common UI ========== */
const kid = k => `<div class="kid">${k}</div>`;
const card = (t, d, k, extra = '') => `<div class="card"><h4>${t}</h4><p class="adult">${d}</p>${k ? kid(k) : ''}${extra}</div>`;
const gotoBtn = go => go ? `<a class="btn sm g" href="#${go}" style="text-decoration:none;display:inline-flex;align-items:center">Open ${esc(CH.find(c => c.id === go)?.name || go)}</a>` : '';

/* ========== CHAPTERS ========== */
const CH = [];
const add = (id, name, render) => CH.push({ id, name, render });

/* --- 1 Start: guitar types --- */
function guitarSVG(type) {
  const dark = '#1f130c';
  let body = '', extra = '', marks = [];
  const neckY = 160, nx1 = 430, nx2 = 800;
  if (type === 'electric') {
    body = `<g stroke="${dark}" stroke-width="10"><ellipse cx="210" cy="165" rx="150" ry="118"/><ellipse cx="350" cy="78" rx="70" ry="38" transform="rotate(-18 350 78)"/><ellipse cx="335" cy="245" rx="68" ry="36" transform="rotate(15 335 245)"/><rect x="230" y="90" width="170" height="150" rx="40"/></g>
    <g fill="url(#sb)"><ellipse cx="210" cy="165" rx="150" ry="118"/><ellipse cx="350" cy="78" rx="70" ry="38" transform="rotate(-18 350 78)"/><ellipse cx="335" cy="245" rx="68" ry="36" transform="rotate(15 335 245)"/><rect x="230" y="90" width="170" height="150" rx="40"/></g>`;
    extra = `<rect x="320" y="132" width="26" height="56" rx="6" fill="#eee"/><rect x="250" y="132" width="26" height="56" rx="6" fill="#eee"/><rect x="190" y="132" width="26" height="56" rx="6" fill="#eee"/>
    <rect x="130" y="128" width="30" height="64" rx="4" fill="#bbb"/><path d="M140 192 q-10 60 -60 80" stroke="#ccc" stroke-width="5" fill="none"/>
    <circle cx="150" cy="240" r="11" fill="#ddd"/><circle cx="185" cy="258" r="11" fill="#ddd"/><circle cx="220" cy="268" r="11" fill="#ddd"/><rect x="250" y="226" width="8" height="26" rx="3" fill="#ddd" transform="rotate(30 254 239)"/><circle cx="110" cy="250" r="9" fill="#333" stroke="#bbb" stroke-width="3"/>`;
    marks = [[333,120,'1','Neck pickup'],[203,120,'2','Bridge pickup'],[145,115,'3','Bridge / tremolo'],[78,270,'4','Whammy bar'],[185,290,'5','Volume and tone knobs'],[268,222,'6','Pickup selector'],[95,222,'7','Output jack']];
  } else {
    const big = type === 'acoustic';
    const r1 = big ? 135 : 118, r2 = big ? 102 : 92, c2 = big ? 360 : 345;
    body = `<g stroke="${dark}" stroke-width="10"><circle cx="205" cy="160" r="${r1}"/><circle cx="${c2}" cy="160" r="${r2}"/><rect x="200" y="${160 - r2 + 20}" width="${c2 - 200}" height="${(r2 - 20) * 2}"/></g>
    <g fill="${big ? 'url(#sb)' : 'url(#cedar)'}"><circle cx="205" cy="160" r="${r1}"/><circle cx="${c2}" cy="160" r="${r2}"/><rect x="200" y="${160 - r2 + 20}" width="${c2 - 200}" height="${(r2 - 20) * 2}"/></g>`;
    extra = `<circle cx="${c2 - 20}" cy="160" r="44" fill="#1a0f09"/><circle cx="${c2 - 20}" cy="160" r="52" fill="none" stroke="${big ? '#f5deb3' : '#2bb673'}" stroke-width="8" stroke-dasharray="${big ? '0' : '4 3'}"/>`;
    if (big) extra += `<path d="M${c2 - 72} 196 q 40 60 100 40 l 10 -30 q -50 0 -70 -40z" fill="#131b2e" opacity=".85"/><rect x="150" y="128" width="26" height="66" rx="8" fill="#131b2e"/><g fill="#f5f5f5">${[0,1,2,3,4,5].map(i => `<circle cx="157" cy="${136 + i * 10}" r="3"/>`).join('')}</g>`;
    else extra += `<rect x="140" y="122" width="40" height="76" rx="6" fill="#1b2540"/><rect x="146" y="128" width="12" height="64" fill="#e8d9c2"/>`;
    marks = big ? [[c2 - 20,160,'1','Soundhole'],[c2 - 20,96,'2','Rosette'],[c2 - 30,238,'3','Pickguard'],[163,110,'4','Bridge with bridge pins'],[260,70,'5','Soundboard (top)']] : [[c2 - 20,160,'1','Soundhole'],[c2 - 20,96,'2','Rosette (mosaic)'],[160,110,'3','Tie-block bridge'],[260,70,'4','Cedar or spruce top, fan braced inside'],[640,210,'5','Wide, flat neck (no dots on the face)']];
  }
  const neckW = type === 'classical' ? 66 : type === 'acoustic' ? 58 : 54;
  let s = `<svg viewBox="0 0 900 330" style="min-width:620px;width:100%" role="img" aria-label="${type} guitar diagram"><defs>
  <radialGradient id="sb" cx="40%" cy="50%" r="65%"><stop offset="0" stop-color="#f6b54a"/><stop offset=".55" stop-color="#d0611a"/><stop offset="1" stop-color="#3a160a"/></radialGradient>
  <radialGradient id="cedar" cx="45%" cy="50%" r="70%"><stop offset="0" stop-color="#e9b77a"/><stop offset="1" stop-color="#9c5a2a"/></radialGradient></defs>`;
  s += body + extra;
  s += `<rect x="${nx1 - 40}" y="${neckY - neckW / 2}" width="${nx2 - nx1 + 40}" height="${neckW}" fill="#1b2540" stroke="${dark}" stroke-width="3"/>`;
  for (let f = 0; f < 15; f++) { const x = nx2 - 8 - (nx2 - nx1) * (1 - Math.pow(2, -f / 12)) / (1 - Math.pow(2, -15 / 12)); s += `<line x1="${x}" x2="${x}" y1="${neckY - neckW / 2}" y2="${neckY + neckW / 2}" stroke="#cfc6b6" stroke-width="2.5"/>`; }
  if (type !== 'classical') [3,5,7,9].forEach(f => { const xa = nx2 - 8 - (nx2 - nx1) * (1 - Math.pow(2, -(f - .5) / 12)) / (1 - Math.pow(2, -15 / 12)); s += `<circle cx="${xa}" cy="${neckY}" r="5" fill="#e8d9c2"/>`; });
  // headstock
  if (type === 'classical') s += `<path d="M${nx2} ${neckY - 36} L890 ${neckY - 40} L890 ${neckY + 40} L${nx2} ${neckY + 36}Z" fill="#1b2540" stroke="${dark}" stroke-width="3"/><rect x="${nx2 + 18}" y="${neckY - 22}" width="60" height="10" rx="5" fill="#120a06"/><rect x="${nx2 + 18}" y="${neckY + 12}" width="60" height="10" rx="5" fill="#120a06"/>${[0,1,2].map(i => `<circle cx="${nx2 + 28 + i * 20}" cy="${neckY - 48}" r="7" fill="#ddd"/><circle cx="${nx2 + 28 + i * 20}" cy="${neckY + 48}" r="7" fill="#ddd"/>`).join('')}`;
  else if (type === 'electric') s += `<path d="M${nx2} ${neckY - 26} C 830 ${neckY - 60}, 880 ${neckY - 60}, 895 ${neckY - 40} L 895 ${neckY + 6} C 860 ${neckY + 10}, 830 ${neckY + 30}, ${nx2} ${neckY + 26}Z" fill="#d9b27a" stroke="${dark}" stroke-width="3"/>${[0,1,2,3,4,5].map(i => `<circle cx="${nx2 + 18 + i * 14}" cy="${neckY - 34}" r="5.5" fill="#ccc" stroke="#555"/>`).join('')}`;
  else s += `<path d="M${nx2} ${neckY - 30} L 885 ${neckY - 38} L 890 ${neckY + 38} L${nx2} ${neckY + 30}Z" fill="#131b2e" stroke="${dark}" stroke-width="3"/>${[0,1,2].map(i => `<circle cx="${nx2 + 24 + i * 26}" cy="${neckY - 46}" r="7" fill="#ccc"/><circle cx="${nx2 + 24 + i * 26}" cy="${neckY + 46}" r="7" fill="#ccc"/>`).join('')}`;
  s += `<rect x="${nx2 - 4}" y="${neckY - neckW / 2}" width="6" height="${neckW}" fill="#efe6d6"/>`;
  const bx = type === 'electric' ? 145 : 162;
  for (let i = 0; i < 6; i++) { const y = neckY - neckW / 2 + 6 + i * (neckW - 12) / 5; s += `<line x1="${bx}" x2="${nx2 + (type === 'electric' ? 30 : 60)}" y1="${y}" y2="${y}" stroke="${type === 'classical' && i < 3 ? '#f4efe6' : '#d9d9d9'}" stroke-width="${1 + i * .35}"/>`; }
  const common = [[nx2 + 60, 60, 'A', 'Headstock and tuners'], [nx2 - 2, neckY + neckW / 2 + 26, 'B', 'Nut'], [610, neckY - neckW / 2 - 24, 'C', 'Frets and fretboard'], [470, neckY + neckW / 2 + 26, 'D', 'Neck']];
  [...marks, ...common].forEach(([x, y, n]) => { s += `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="#c9a227" stroke-width="4"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="19" font-weight="800" fill="#131b2e">${n}</text>`; });
  s += '</svg>';
  const key = [...marks, ...common].map(([, , n, t]) => `<li><b>${n}</b> ${t}</li>`).join('');
  return { svg: s, key };
}
add('start', 'Start here', () => {
  const rowKeys = Object.keys(TYPES[0].rows);
  return `<h2>The three types of guitar</h2><p class="lead">Every guitar has six strings tuned E A D G B E, so chords and notes are the same on all three. What changes is the strings, the body and the sound.</p>
  <div class="chips" id="typeChips">${TYPES.map((t, i) => `<button class="chip ${i ? '' : 'on'}" data-i="${i}">${t.name}</button>`).join('')}</div>
  <div id="typeView" style="margin-top:14px"></div>
  <h3 class="sec">Side by side</h3>
  <div class="card w"><table class="stack"><thead><tr><th></th>${TYPES.map(t => `<th style="color:${t.col}">${t.name}</th>`).join('')}</tr></thead><tbody>${rowKeys.map(k => `<tr><td><b>${k.replace(/_/g, ' ')}</b></td>${TYPES.map(t => `<td>${t.rows[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <h3 class="sec">Parts every guitar shares</h3><div class="grid">${SHARED_PARTS.map(p => card(p[0], p[1], p[2])).join('')}</div>
  <h3 class="sec">First lessons: posture, hands and practice</h3><div class="grid">${BASICS.map(b => card(b.t, b.d, b.k)).join('')}</div>`;
}, );
function startInit() {
  const show = i => { const t = TYPES[i]; const g = guitarSVG(t.id);
    $('#typeView').innerHTML = `<div class="g2"><div class="card w"><div class="scroll">${g.svg}</div><ol style="columns:2 200px;padding-left:0;list-style:none;margin:10px 0 0">${g.key}</ol></div>
    <div><h3 style="color:${t.col}">${t.name}</h3>${kid(t.kid)}<div class="grid" style="grid-template-columns:1fr">${t.parts.map(p => `<div class="card"><h4>${p[0]}</h4><p class="adult">${p[1]}</p>${kid(p[2])}</div>`).join('')}</div><div class="card" style="margin-top:12px"><h4>Care tips</h4><p>${t.care}</p></div></div></div>`;
    $$('#typeChips .chip').forEach(c => c.classList.toggle('on', +c.dataset.i === i)); };
  $('#typeChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) show(+b.dataset.i); });
  show(0);
}

/* --- 2 Tuning and fretboard --- */
add('tuning', 'Tuning and fretboard', () => `<h2>Strings, tuning and the fretboard</h2>
<p class="lead">Standard tuning from thickest to thinnest: E A D G B E. Use the tuner with your microphone, or tap a string to hear its note and tune by ear.</p>
${window.TUNER ? '<p class="note">The tuner is also at the very top of every page.</p>' + TUNER.html() : ''}
<div class="card w"><h3>Reference notes</h3><div class="row" id="refTones">${[5,4,3,2,1,0].map(i => `<button class="btn" style="background:${SCOLHEX[i]};min-width:84px" data-i="${i}">${6 - (5 - i) - 0 === 0 ? '' : ''}${SNAME[i]} <small>(string ${i + 1})</small></button>`).join('')}</div>
<p class="note">Mnemonic low to high: <b>E</b>ddie <b>A</b>te <b>D</b>ynamite, <b>G</b>ood <b>B</b>ye <b>E</b>ddie. High to low: <b>E</b>very <b>B</b>oy <b>G</b>ets <b>D</b>inner <b>A</b>t <b>E</b>ight.</p></div>
<div class="g2" style="margin-top:16px">
${card('How tuning works','Turning a peg tighter makes the string higher (sharp). Looser makes it lower (flat). Always tune UP to the note: if you are sharp, go below and come back up so the string holds.','Tighter = higher, looser = lower. Always sneak up to the right note.')}
${card('Tuning by the 5th fret','Tune the low E first. Then: 5th fret of E = open A. 5th fret of A = open D. 5th fret of D = open G. <b>4th</b> fret of G = open B. 5th fret of B = open high e.','Press fret 5 and match the next string. Only the G string uses fret 4!')}
${card('Tuning with harmonics','Touch the 5th-fret harmonic on one string and the 7th-fret harmonic on the next (except G to B). Listen for the "wobble" (beating) to slow down and stop.','Make bell sounds on two strings. When the wobble stops, they match.')}
${card('Concert pitch','Standard tuning uses A = 440 Hz. The open A string is 110 Hz (two octaves lower).','The whole world agrees on how high an A note is, so bands can play together.')}
</div>
<h3 class="sec">Find the notes</h3>
<div class="card w"><p class="adult">Natural notes run A B C D E F G. There is a fret between every pair except <b>B to C</b> and <b>E to F</b>. Frets 12 and above repeat the open-string notes one octave higher.</p>${kid('Every note has a sharp neighbour, except B and E. They are best friends with C and F, no gap!')}
<div class="row"><span><b>Game:</b> find this note anywhere on the neck</span><span class="big" id="findNote" style="font-size:44px">E</span><button class="btn sm" id="findNew">New note</button><span id="findScore" class="tag o">Score 0</span></div>
<div class="fbwrap" id="findFB" style="margin-top:10px"></div><p id="findMsg" class="muted"></p></div>
<h3 class="sec">Alternate tunings</h3><div class="card w"><table class="stack"><thead><tr><th>Tuning</th><th>Notes (low to high)</th><th>Used for</th><th></th></tr></thead><tbody>${TUNINGS.map((t, i) => `<tr><td><b>${t[0]}</b></td><td>${t[1]}</td><td>${t[2]}</td><td><button class="btn sm g" data-tun="${i}">Hear</button></td></tr>`).join('')}</tbody></table></div>`);
function tuningInit() {
  if (window.TUNER) TUNER.init($('#main'), H);
  $('#refTones').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const m = OPEN[+b.dataset.i]; [0, .9, 1.8].forEach(t => pluck(m, t, .6)); });
  const tm = { 'E':4,'A':9,'D':2,'G':7,'B':11,'C':0,'F':5,'E♭':3,'A♭':8,'D♭':1,'G♭':6,'B♭':10,'F♯':6,'G♯':8 };
  $$('[data-tun]').forEach(b => b.onclick = () => { const notes = TUNINGS[+b.dataset.tun][1].split(' '); let prev = 34; notes.forEach((n, i) => { const pc = tm[n]; let m = prev + 1; while (m % 12 !== pc) m++; if (i === 0) { m = 40 + ((pc - 4 + 12) % 12); if (m > 42) m -= 12; if (n === 'B' && notes.length > 6) m = 35; } prev = m; pluck(m, i * .28, .5); }); });
  let target = 'E', score = 0; const nat = ['C','D','E','F','G','A','B'];
  const draw = (found = []) => { $('#findFB').innerHTML = fretboard({ frets: 12, minw: 760, mark: (s, f, m) => found.includes(s + ',' + f) ? { l: SH[m % 12], c: '#2bb673' } : null }); };
  let found = [];
  const newNote = () => { target = pick(nat.filter(n => n !== target)); $('#findNote').textContent = target; found = []; draw(); $('#findMsg').textContent = 'Tap every ' + target + ' you can find on frets 0 to 12.'; };
  bindBoard($('#findFB'), (s, f, m) => { if (SH[m % 12] === target) { if (!found.includes(s + ',' + f)) { found.push(s + ',' + f); score++; $('#findScore').textContent = 'Score ' + score; } draw(found); $('#findMsg').textContent = `Yes! That is ${target}. Found ${found.length}. There are ${countNote(target)} in total.`; } else { $('#findMsg').textContent = `That one is ${SH[m % 12]}. Keep looking for ${target}.`; } });
  $('#findNew').onclick = newNote; newNote();
}
const countNote = n => { let c = 0; for (let s = 0; s < 6; s++) for (let f = 0; f <= 12; f++) if (SH[(OPEN[s] + f) % 12] === n) c++; return c; };

/* --- 3 Reading music --- */
const ODE = [['E',5,1,1,0],['E',5,1,1,0],['F',5,1,1,1],['G',5,1,1,3],null,['G',5,1,1,3],['F',5,1,1,1],['E',5,1,1,0],['D',5,1,2,3],null,['C',5,1,2,1],['C',5,1,2,1],['D',5,1,2,3],['E',5,1,1,0],null,['E',5,1.5,1,0],['D',5,.5,2,3],['D',5,2,2,3]];
add('reading', 'Reading music', () => `<h2>Reading music: staff and TAB</h2>
<p class="lead">Guitarists use two kinds of writing. Standard notation shows pitch and rhythm exactly. TAB shows where to put your fingers. Most guitar books print both.</p>
<div class="g2">
<div class="card w"><h3>Notes on the staff</h3><p class="adult">Lines (bottom to top): E G B D F, "Every Good Boy Deserves Fruit". Spaces: F A C E. Guitar music is written one octave higher than it sounds so it fits on the treble staff.</p>${kid('Lines: Every Good Boy Deserves Fruit. Spaces spell FACE. Tap a note name to see where it lives.')}
<div id="rdStaff"></div><div class="chips" id="rdChips"></div><p id="rdInfo" class="muted" style="margin-top:8px"></p></div>
<div class="card w"><h3>Where is it on the guitar?</h3><div class="fbwrap" id="rdFB"></div><p class="note">Orange dots show every place to play the selected note.</p></div>
</div>
<h3 class="sec">Notation and TAB together</h3>
<div class="card w"><div class="row" style="justify-content:space-between"><h4>Ode to Joy (Beethoven), first line</h4><button class="btn" id="odePlay">Play and follow</button></div>
<div class="scroll"><div style="min-width:760px">${staffSVG(ODE.map(o => o ? { d: dia(o[0], o[1]), dur: o[2], lab: o[0] } : { bar: 1 }), { ts: ['4', '4'], id: 'ode', w: 900, sp: 50, end: 1 })}${tabSVG(ODE)}</div></div>
<p class="adult">Top: standard notation in 4/4. Bottom: TAB. The TAB numbers sit on strings 1 (top line) and 2. "0" means play the open string.</p>${kid('The same song written two ways. The top shows how high and how long. The bottom shows which fret.')}</div>
<h3 class="sec">How to read TAB</h3><div class="grid">
${card('Lines are strings','Six lines. The top line is the thinnest string (1st, high e), the bottom line is the thickest (6th, low E). It is like looking down at the guitar on your lap.','Top line = thin string. Bottom line = fat string.')}
${card('Numbers are frets','A number tells you which fret to press. 0 = open string. Numbers stacked vertically are played together (a chord).','The number is the fret. Stacked numbers = play together.')}
${card('Rhythm in TAB','Basic TAB often has no rhythm. Better TAB adds stems and beams under the numbers, or comes with standard notation above. Listen to the song as well.','TAB does not always show how long. Listen to the song too!')}
${card('Chord boxes','Vertical lines are strings (low E on the left), horizontal lines are frets. Numbers in dots are fingers. X = don\'t play, O = open.','A photo of the hand shape, standing up.')}
</div>`);
function tabSVG(seq) {
  const w = 900, top = 26, g = 14; let s = `<svg viewBox="0 0 ${w} ${top + g * 5 + 22}" width="100%" style="max-width:1440px" role="img" aria-label="TAB">`;
  for (let i = 0; i < 6; i++) s += `<line x1="6" x2="${w - 6}" y1="${top + i * g}" y2="${top + i * g}" stroke="currentColor" stroke-width="1"/>`;
  s += `<text x="14" y="${top + g * 1.4}" font-size="15" font-weight="800" fill="currentColor">T</text><text x="14" y="${top + g * 2.9}" font-size="15" font-weight="800" fill="currentColor">A</text><text x="14" y="${top + g * 4.4}" font-size="15" font-weight="800" fill="currentColor">B</text>`;
  let x = 96; seq.forEach((o, i) => { if (!o) { s += `<line x1="${x - 14}" x2="${x - 14}" y1="${top}" y2="${top + g * 5}" stroke="currentColor"/>`; return; } const y = top + (o[3] - 1) * g; s += `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="var(--panel2)"/><text id="tab${i}" x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">${o[4]}</text>`; x += 50; });
  return s + `<line x1="${x - 18}" x2="${x - 18}" y1="${top}" y2="${top + g * 5}" stroke="currentColor" stroke-width="1.3"/><rect x="${x - 14}" y="${top}" width="5" height="${g * 5}" fill="currentColor"/></svg>`;
}
function readingInit() {
  const notes = []; for (let d = dia('E', 3); d <= dia('C', 6); d++) notes.push(d);
  let sel = dia('G', 4);
  const draw = () => { const l = LET[sel % 7], o = Math.floor(sel / 7);
    $('#rdStaff').innerHTML = staffSVG([{ d: sel, dur: 4, hl: 1 }], { w: 220 });
    const wm = writtenToMidi(sel); const sm = wm - 12;
    const onLine = (sel - 30) % 2 === 0; const inStaff = sel >= 30 && sel <= 38;
    $('#rdInfo').innerHTML = `<b>${l}</b> (written ${l}${o}, sounds ${l}${o - 1}). ${inStaff ? (onLine ? 'On a line.' : 'In a space.') : (sel < 30 ? 'Below the staff on ledger lines.' : 'Above the staff on ledger lines.')}`;
    $('#rdFB').innerHTML = fretboard({ frets: 15, minw: 760, mark: (s, f, m) => m === sm ? { l, c: '#c9a227' } : null });
    $$('#rdChips .chip').forEach(c => c.classList.toggle('on', +c.dataset.d === sel)); pluck(sm, 0, .55); };
  $('#rdChips').innerHTML = notes.map(d => `<button class="chip" data-d="${d}">${LET[d % 7]}${Math.floor(d / 7)}</button>`).join('');
  $('#rdChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { sel = +b.dataset.d; draw(); } });
  bindBoard($('#rdFB'));
  draw();
  $('#odePlay').onclick = () => { const bpm = 100, b = 60 / bpm; let t = 0; const seq = ODE.map((o, i) => o ? [o, i] : null).filter(Boolean);
    seq.forEach(([o, i]) => { const m = writtenToMidi(dia(o[0], o[1])) - 12; pluck(m, t, .55, o[2] * b + .2); const tt = t; setTimeout(() => { $$('[id^=ode]').forEach(e => e.style.fill = e.getAttribute('fill') === 'none' ? 'none' : ''); const el = $('#ode' + i); if (el) { el.style.fill = 'var(--acc)'; el.style.stroke = 'var(--acc)'; } $$('[id^=tab]').forEach(e => e.style.fill = ''); const tb = $('#tab' + i); if (tb) tb.style.fill = 'var(--acc)'; }, tt * 1000); t += o[2] * b; });
    setTimeout(() => { $$('[id^=ode]').forEach(e => { e.style.fill = ''; e.style.stroke = ''; }); $$('[id^=tab]').forEach(e => e.style.fill = ''); }, t * 1000 + 600); };
}

/* --- 4 Symbols --- */
add('symbols', 'Symbols', () => { const cats = [...new Set(SYMBOLS.map(s => s.c))];
  return `<h2>Every symbol, explained</h2><p class="lead">${SYMBOLS.length} symbols from beginner to Grade 8, with a grown-up definition and kid words for each. Search or pick a group.</p>
  <div class="row"><input type="search" id="symQ" placeholder="Search symbols, e.g. bend, coda, staccato" style="flex:1 1 260px"><label class="row" style="gap:6px">Show signs up to<select id="symG"><option value="">Grade 8 (all)</option>${['Debut','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7'].map(g => `<option>${g}</option>`).join('')}</select></label></div>
  <p class="note" id="symNote" hidden>Debut to Grade 3 show plain words only. Italian terms and the loudness letters (p, mf, f...) start in Grade 4.</p>
  <div class="chips" id="symCats" style="margin:10px 0"><button class="chip on" data-c="">All</button>${cats.map(c => `<button class="chip" data-c="${esc(c)}">${c}</button>`).join('')}</div>
  <div id="symList"></div>`; });
function symbolsInit() {
  let cat = '';
  const GO = ['Debut', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'];
  const ITAL = /dynamic|piano|forte|mezzo|crescendo|decrescendo|diminuendo|tenuto|fermata|D\.C\.|D\.S\.|fine|simile|arpegg|gliss|vibrato|tremolo|rit|rall|accel|tempo|sforz|sfz|morendo|sul |pizz|armónico|rasgue|apoyando|tirando|staccato|legato/i;
  const mine = window.GTH && GTH.grade ? GO.indexOf({ debut: 'Debut', g1: 'Grade 1', g2: 'Grade 2', g3: 'Grade 3', g4: 'Grade 4', g5: 'Grade 5', g6: 'Grade 6', g7: 'Grade 7', g8: 'Grade 8' }[GTH.grade]) : -1; if (mine >= 0 && mine < 8) $('#symG').value = GO[mine];
  const draw = () => { const q = $('#symQ').value.toLowerCase().trim(), g = $('#symG').value; const lim = g ? GO.indexOf(g) : 9; const low = lim >= 0 && lim < 4; $('#symNote').hidden = !low;
    const nm = s => low && s.pn ? s.pn : s.n, ds = s => low && s.pd ? s.pd : s.d;
    const list = SYMBOLS.filter(s => (!cat || s.c === cat) && GO.indexOf(s.gr) <= lim && !(low && ITAL.test(s.n + ' ' + s.c)) && (!q || (s.n + ' ' + s.d + ' ' + s.k + ' ' + (s.pn || '')).toLowerCase().includes(q)));
    const groups = [...new Set(list.map(s => s.c))];
    $('#symList').innerHTML = list.length ? groups.map(c => `<h3 class="sec">${c}</h3><div class="grid">${list.filter(s => s.c === c).map(s => `<div class="card"><div class="symcard"><div class="symbox">${s.g}</div><div><h4>${nm(s)}</h4><span class="tag">${s.gr}</span><p class="adult">${ds(s)}</p>${kid(s.k)}</div></div></div>`).join('')}</div>`).join('') : '<p class="muted">No symbols match. Try another word.</p>'; };
  $('#symQ').oninput = draw; $('#symG').onchange = draw;
  $('#symCats').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.c; $$('#symCats .chip').forEach(c => c.classList.toggle('on', c === b)); draw(); });
  draw();
}

/* --- 5 Rhythm --- */
const STRUMS = [
['All downs (crotchets)','D-D-D-D-','Debut'],['Down-up quavers','DUDUDUDU','Grade 1'],['Campfire / "Old Faithful"','D-DU-UDU','Grade 1'],['Pop push','D-DU-U-U','Grade 2'],['Rock eighths','DDDDDDDD','Grade 1'],['Reggae / ska off-beat chop','-x-x-x-x','Grade 2'],['Funk 16ths feel','DxDUxUDU','Grade 4'],['Waltz 3/4','D-DUDU','Grade 1'],['6/8 ballad','D-UD-U','Grade 3']];
add('rhythm', 'Rhythm', () => `<h2>Rhythm</h2><p class="lead">Note lengths, time signatures and a metronome. Tap Hear on any note value.</p>
<div class="card w"><h3>Note values</h3><p class="note">Debut to Grade 3 use the US names (quarter note). The UK names (crotchet) are learnt from Grade 4. Tap "Hear" to hear one bar at 80 BPM.</p><div class="scroll" data-keep><table class="stack"><thead><tr><th>Name</th><th>UK name (Grade 4+)</th><th>Note</th><th>Rest</th><th>Beats in 4/4</th><th>Say it</th><th></th></tr></thead><tbody>
${RHYTHM.map((r, i) => `<tr><td><b>${r[1]}</b></td><td>${r[0]}</td><td class="mus sym">${r[2]}</td><td class="mus sym">${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td><td><button class="btn sm g" data-rv="${i}">Hear</button></td></tr>`).join('')}</tbody></table></div>
${kid('One whole note = 2 half notes = 4 quarter notes = 8 eighth notes = 16 sixteenth notes. Like a pizza cut into smaller and smaller slices!')}</div>
<div class="g2" style="margin-top:16px">
${card('Time signatures','Simple time (beat splits in 2): 2/4, 3/4, 4/4, 2/2. Compound time (beat splits in 3, dotted beat): 6/8 (2 beats), 9/8 (3), 12/8 (4). Irregular: 5/4, 7/8, 5/8.','Top number = how many beats. Simple time marches "1-and", compound gallops "1-and-a".')}
${card('Counting','Crotchets: "1 2 3 4". Quavers: "1 & 2 & 3 & 4 &". Semiquavers: "1 e & a 2 e & a". Triplets: "1 trip let 2 trip let". 6/8: "1 2 3 4 5 6" (beats on 1 and 4).','Always count out loud. Your mouth keeps your hands on time!')}
${card('Strumming rule of thumb','Keep the hand moving down-up like a pendulum all the time: down on the numbers, up on the "&". To leave a gap, just miss the strings on that swing.','Your hand never stops waving. Just miss the strings for gaps.')}
${card('Tempo markings','Largo (40 to 60 BPM), Adagio (66 to 76), Andante (76 to 108), Moderato (108 to 120), Allegro (120 to 156), Vivace (156 to 176), Presto (168 to 200), Prestissimo (200 and up). Ranges vary by source. The slider goes to 300 BPM. Type a number up to 1200 BPM in the box for fast subdivision and shred practice.','Italian speed words: slow Largo, walking Andante, fast Allegro, super fast Presto.')}
</div>
<h3 class="sec" id="rhythm-met">Metronome</h3>
<div class="card w"><div class="row" style="gap:16px;align-items:flex-start"><div style="flex:0 0 150px;min-width:0"><div class="big" id="mBpm" style="min-width:4.2ch">80</div><div class="muted" id="mName" style="min-height:2.6em;line-height:1.3">Andante</div></div>
<div style="flex:1 1 240px"><label for="mRange">Tempo (BPM)</label><input type="range" id="mRange" min="20" max="300" value="80" style="width:100%"><div class="row" style="margin-top:6px;gap:6px"><button class="btn sm g" data-mb="-10">-10</button><button class="btn sm g" data-mb="-1">-1</button><input type="number" id="mNum" min="20" max="1200" value="80" style="width:90px"><button class="btn sm g" data-mb="1">+1</button><button class="btn sm g" data-mb="10">+10</button></div></div>
<div><label for="mBeats">Beats per bar</label><br><select id="mBeats">${[2,3,4,5,6,7].map(n => `<option ${n === 4 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
<button class="btn" id="mGo">Start</button><button class="btn g" id="mTap">Tap tempo</button></div>
<div class="drumbox"><div class="row" style="gap:12px;align-items:flex-end"><div style="flex:1 1 220px"><label for="mGroove"><b>🥁 Drum beat to practise with</b></label><select id="mGroove">${GROOVES.map(g => `<option value="${g.id}">${g.n}</option>`).join('')}</select></div>
<label class="row" style="gap:6px"><input type="checkbox" id="mFill" checked> Drum fill every 4 bars</label><label class="row" style="gap:6px"><input type="checkbox" id="mClk"> Click on top</label><div><label for="mVol">Drum volume</label><input type="range" id="mVol" min="0" max="100" value="80"></div></div>
<div class="chips" id="mSpeed" style="margin-top:8px"><span class="note" style="align-self:center">Speed:</span>${[['🐢 Slow', 60], ['🚶 Walk', 80], ['🏃 Jog', 100], ['🚴 Fast', 120], ['🚀 Super fast', 150]].map(x => `<button class="chip" data-sp="${x[1]}">${x[0]} ${x[1]}</button>`).join('')}</div>
<p class="note" id="mKid">Pick a drum beat, then press Start. Use the tempo slider or the speed buttons to make it slower or faster.</p></div>
<div class="row" id="mDots" style="margin-top:12px"></div></div>
`);
function tempoName(b) { return b < 60 ? 'Largo' : b < 66 ? 'Larghetto' : b < 76 ? 'Adagio' : b < 108 ? 'Andante' : b < 120 ? 'Moderato' : b < 156 ? 'Allegro' : b < 176 ? 'Vivace' : b < 200 ? 'Presto' : b <= 240 ? 'Prestissimo' : 'Super fast (subdivision practice)'; }
function rhythmInit() {
  $$('[data-rv]').forEach(b => b.onclick = () => { const r = RHYTHM[+b.dataset.rv]; const bt = 60 / 80; let t = 0; for (let i = 0; i < 4; i++) click(ac().currentTime + i * bt + .05, i === 0); while (t < 4 - 1e-6) { tone(392, t + .05, r[4] * bt * .92); t += r[4]; } });
  let bpm = 80, taps = [];
  const upd = () => { $('#mBpm').textContent = bpm; $('#mName').textContent = (bpm < 70 ? 'Slow' : bpm < 100 ? 'Walking speed' : bpm < 130 ? 'Medium fast' : bpm < 180 ? 'Fast' : 'Super fast') + ' · ' + (bpm > 240 ? 'Drills' : tempoName(bpm)); $('#mRange').value = Math.min(300, bpm); $('#mNum').value = bpm; };
  const setB = v => { bpm = Math.max(20, Math.min(1200, Math.round(+v || 80))); upd(); };
  $$('[data-mb]').forEach(b => b.onclick = () => setB(bpm + +b.dataset.mb)); $('#mNum').onchange = e => setB(e.target.value);
  const dots = () => { const n = +$('#mBeats').value; $('#mDots').innerHTML = Array.from({ length: n }, (_, i) => `<span style="width:38px;height:38px;border-radius:50%;background:var(--panel);border:2px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font-weight:800" data-b="${i}">${i + 1}</span>`).join(''); };
  dots(); $('#mBeats').onchange = () => { dots(); if (loop && loop.kind === 'met') { stopLoop(); $('#mGo').click(); } };
  $('#mRange').oninput = e => { bpm = +e.target.value; upd(); };
  $('#mTap').onclick = () => { const n = performance.now(); taps = taps.filter(t => n - t < 2500); taps.push(n); if (taps.length > 1) { const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); bpm = Math.max(20, Math.min(1200, Math.round(60000 / avg))); upd(); } };
  const G = () => GROOVES.find(g => g.id === $('#mGroove').value) || GROOVES[0];
  $('#mGroove').onchange = () => { const g = G(); if (g.b) { $('#mBeats').value = g.b; } $('#mBeats').disabled = !!g.b; $('#mKid').textContent = g.kid || 'Plain click. Beat 1 is higher so you can hear where the bar starts.'; dots(); if (loop && loop.kind === 'met') { stopLoop(); $('#mGo').click(); } };
  $('#mSpeed').onclick = e => { const b = e.target.closest('[data-sp]'); if (b) setB(+b.dataset.sp); };
  $('#mGo').onclick = () => { if (loop && loop.kind === 'met') { stopLoop(); return; } const g = G();
    if (!g.b) { const n = () => +$('#mBeats').value;
      const l = startLoop(() => 60 / bpm, n, (st, t) => click(t, st === 0), () => { $('#mGo').textContent = 'Start'; $$('#mDots span').forEach(d => d.style.background = ''); });
      l.kind = 'met'; l.vis = st => $$('#mDots span').forEach((d, i) => { d.style.background = i === st ? (st === 0 ? '#c9a227' : 'var(--acc2)') : ''; }); $('#mGo').textContent = 'Stop'; return; }
    const steps = g.b * g.u; let bar = 0; const has = (k, i) => (g[k] || []).includes(i);
    const l = startLoop(() => 60 / bpm / g.u, () => steps, (st, t) => { if (st === 0) bar++; const v = +$('#mVol').value / 100; if (v <= 0 && !$('#mClk').checked) return;
      const fillZone = $('#mFill').checked && bar % 4 === 3 && st >= steps - g.u * (g.b >= 4 ? 1 : 1) && bpm <= 200;
      if ($('#mClk').checked && st % g.u === 0) click(t, st === 0);
      if (fillZone) { const j = st - (steps - g.u); const tt = ['t1', 't1', 't2', 't3', 't3', 't3'][Math.min(5, Math.floor(j * 4 / g.u))]; drumHit(tt, t, v); if (j === 0) drumHit('k', t, v); return; }
      if (st === 0 && bar % 4 === 0 && bar > 0 && $('#mFill').checked) drumHit('o', t, v * 1.2);
      ['k', 's', 'g', 'h', 'o', 'c', 'r'].forEach(k => has(k, st) && drumHit(k, t, v)); },
      () => { $('#mGo').textContent = 'Start'; $$('#mDots span').forEach(d => d.style.background = ''); });
    // bar counter must start at 0 on the first step
    bar = -1; l.kind = 'met'; l.vis = st => { if (st % g.u) return; const b = st / g.u; $$('#mDots span').forEach((d, i) => { d.style.background = i === b ? (b === 0 ? '#c9a227' : 'var(--acc2)') : ''; }); }; $('#mGo').textContent = 'Stop'; };
}

/* --- 6 Chords --- */
const SHAPES = {
 r6: { '': [0,2,2,1,0,0], m: [0,2,2,0,0,0], '7': [0,2,0,1,0,0], maj7: [0,'x',1,1,0,'x'], m7: [0,2,0,0,0,0], 'm7♭5': [0,'x',0,0,-1,'x'], dim7: [0,'x',-1,0,-1,'x'], sus4: [0,2,2,2,0,0], sus2: [0,2,2,-1,'x','x'], '5': [0,2,2,'x','x','x'], '6': [0,'x',-1,1,0,'x'], m6: [0,'x',-1,0,0,'x'], '9': [0,'x',0,1,0,2], dim: [0,'x','x',0,-1,'x'], aug: [0,'x',2,1,1,'x'] },
 r5: { '': ['x',0,2,2,2,0], m: ['x',0,2,2,1,0], '7': ['x',0,2,0,2,0], maj7: ['x',0,2,1,2,0], m7: ['x',0,2,0,1,0], 'm7♭5': ['x',0,1,0,1,'x'], dim7: ['x',0,1,-1,1,'x'], sus2: ['x',0,2,2,0,0], sus4: ['x',0,2,2,3,0], '5': ['x',0,2,2,'x','x'], '6': ['x',0,2,2,2,2], m6: ['x',0,'x',-1,1,0], dim: ['x',0,1,2,1,'x'], aug: ['x',0,-1,-2,-2,'x'], '9': ['x',0,-1,0,0,0], maj9: ['x',0,-1,1,0,'x'], m9: ['x',0,-2,0,0,'x'], '7♯9': ['x',0,-1,0,1,'x'], '7♭9': ['x',0,-1,0,-1,'x'], '11': ['x',0,0,0,0,'x'], '13': ['x',0,-1,0,0,2] }
};
function shapeChord(rootName, suf, which) {
  const tpl = SHAPES[which][suf]; if (!tpl) return null;
  const rp = rootPc(rootName); let r = (rp - (which === 'r6' ? 4 : 9) + 12) % 12;
  const offs = tpl.filter(v => v !== 'x'); const mn = Math.min(...offs);
  if (r + mn < 0) r += 12;
  const fr = tpl.map(v => v === 'x' ? -1 : r + v);
  const atR = fr.filter(f => f === r).length;
  return { n: rootName + suf, f: fr, b: r > 0 && atR >= 3 && ['', 'm', '7', 'm7', 'sus4', 'sus2', '6', '9', '13', '11'].includes(suf) ? r : 0, t: which === 'r6' ? 'Root on string 6' : 'Root on string 5' };
}
const LIBX = { 'D/F#': '2x0232', 'E/G#': '4x2100', 'A/E': '002220', 'A7sus4': 'x02030', 'E7sus4': '020200', 'C/G': '332010', 'G/B': 'x20003', 'Cadd9': 'x32030', 'D/A': 'x00232', 'Am/G': '3x2210', 'F#m7': '202220', 'Dsus2': 'xx0230' };
function getChord(name) {
  const lib = CHORDS.find(c => c.n === name); if (lib) return lib;
  if (LIBX[name]) return { n: name, f: LIBX[name] };
  const m = name.replace('#', '♯').match(/^([A-G])([♯♯b♭]?)(.*)$/); if (!m) return null;
  const root = m[1] + (m[2] === 'b' || m[2] === '♭' ? '♭' : m[2] ? '♯' : '');
  let suf = m[3].split('/')[0].replace('b5', '♭5').replace('#9', '♯9').replace('b9', '♭9');
  const lib2 = CHORDS.find(c => c.n === root + suf || c.n === (m[1] + (m[2] === 'b' || m[2] === '\u266D' ? 'b' : m[2] ? '#' : '') + suf)); if (lib2) return lib2;
  const a = shapeChord(root, suf, 'r6'), b = shapeChord(root, suf, 'r5');
  const pickA = a && (!b || Math.max(...a.f) <= Math.max(...b.f));
  const s = pickA ? a : b; return s ? { ...s, n: name } : null;
}
const CGROUPS = [['Triads', [0, 1, 2, 3]], ['Power', [4]], ['Sus and add', [5, 6, 14]], ['6ths', [7, 8]], ['7ths', [9, 10, 11, 12, 13]], ['Extended and altered', [15, 16, 17, 18, 19, 20, 21]]];
add('chords', 'Chords', () => { const types = [...new Set(CHORDS.map(c => c.t))];
  return `<h2>Chords</h2><p class="lead">Pick a root and a chord type. See the notes, the shapes and hear it.</p>
  <div class="card w"><div class="chips" id="cxRoot">${ROOTS.map((r, i) => `<button class="chip ${i ? '' : 'on'}" data-r="${r}">${r}</button>`).join('')}</div>
  ${CGROUPS.map(g => `<div class="row" style="margin-top:10px"><b style="min-width:150px">${g[0]}</b><div class="chips cxType">${g[1].map(i => `<button class="chip ${i ? '' : 'on'}" data-t="${i}">${CTYPES[i][0]}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="g2" style="margin-top:16px"><div class="card w"><div class="big" id="cxName"></div><div class="chips" id="cxNotes" style="margin:10px 0"></div><p id="cxInfo" class="muted"></p><div class="chordgrid" id="cxShapes"></div></div>
  <div class="card w"><h4>Every place on the neck</h4><div class="fbwrap" id="cxFB"></div><p class="note">Orange = root. Tap any dot to hear it.</p></div></div>
  <h3 class="sec">Chord library</h3>
  <div class="row"><input type="search" id="chQ" placeholder="Search, e.g. Am, sus, 7" style="flex:1 1 200px"><select id="chG"><option value="">All grades</option>${[0, 1, 2, 3, 4, 5, 6].map(g => `<option value="${g}">${g ? 'Grade ' + g : 'Debut'}</option>`).join('')}</select></div>
  <div class="chips" id="chTypes" style="margin-top:10px"><button class="chip on" data-t="">All</button>${types.map(t => `<button class="chip" data-t="${esc(t)}">${t}</button>`).join('')}</div>
  <div class="chordgrid" id="chGrid" style="margin-top:12px"></div>`; });
function chordsInit() {
  let root = 'C', ti = 0;
  const ROLEC = { 0: '#c9a227', 3: '#3a86ff', 4: '#3a86ff', 7: '#2bb673', 6: '#2bb673', 8: '#2bb673', 10: '#9b5de5', 11: '#9b5de5', 9: '#9b5de5' };
  const ROLEN = { 0: 'root', 1: '♭9', 2: '9', 3: '♭3', 4: '3', 5: '4 / 11', 6: '♭5', 7: '5', 8: '♯5', 9: '6 / 13', 10: '♭7', 11: '7' };
  const draw = () => { const ty = CTYPES[ti]; const notes = chordNotes(root, ty); const rp = rootPc(root); const pcs = ty[2].map(s => (rp + s) % 12);
    $('#cxName').textContent = root + ty[1];
    $('#cxNotes').innerHTML = notes.map((n, i) => `<span class="chip" style="cursor:default;border:2px solid ${ROLEC[ty[2][i] % 12] || '#777'}"><b>${n}</b>&nbsp;<small>${ROLEN[ty[2][i] % 12]}</small></span>`).join('');
    $('#cxInfo').innerHTML = `<b>Formula:</b> ${ty[4]} &nbsp; <b>Sound:</b> ${ty[5]}`;
    const shapes = []; const lib = CHORDS.find(c => c.n.replace('#', '♯') === root + ty[1] || c.n === (root.replace('♯', '#')) + ty[1]); if (lib) shapes.push({ ...lib, t: 'Open / common shape' });
    ['r6', 'r5'].forEach(w => { const s = shapeChord(root, ty[1], w); if (s) shapes.push(s); });
    $('#cxShapes').innerHTML = shapes.length ? shapes.map((s, i) => `<div class="chordcard" data-i="${i}" tabindex="0" role="button"><b>${root}${ty[1]}</b>${chordSVG(s)}<div class="note">${s.t}<br>Tap to hear</div></div>`).join('') : '<p class="note">Use the neck map to build your own voicing from these notes.</p>';
    $('#cxShapes').onclick = e => { const c = e.target.closest('.chordcard'); if (!c) return; const s = shapes[+c.dataset.i]; strum(chordFrets(s), 0, 'D', .4); strum(chordFrets(s), 1, 'D', .3); };
    $('#cxFB').innerHTML = fretboard({ frets: 15, minw: 760, mark: (s, f, m) => { const i = pcs.indexOf(m % 12); return i < 0 ? null : { l: notes[i], c: ROLEC[ty[2][i] % 12] || '#1b2540' }; } });
    $$('#cxRoot .chip').forEach(c => c.classList.toggle('on', c.dataset.r === root)); $$('.cxType .chip').forEach(c => c.classList.toggle('on', +c.dataset.t === ti)); };
  $('#cxRoot').onclick = e => { const b = e.target.closest('.chip'); if (b) { root = b.dataset.r; draw(); } };
  $$('.cxType').forEach(el => el.onclick = e => { const b = e.target.closest('.chip'); if (b) { ti = +b.dataset.t; draw(); const ty = CTYPES[ti]; const base = 48 + rootPc(root); ty[2].forEach((s, i) => pluck(base + s, i * .05, .35)); } });
  bindBoard($('#cxFB')); draw();
  let t = '';
  const lib = () => { const q = $('#chQ').value.toLowerCase().trim(), g = $('#chG').value; $('#chGrid').innerHTML = CHORDS.filter(c => (!t || c.t === t) && (g === '' || c.gr === +g) && (!q || (c.n + ' ' + c.t).toLowerCase().includes(q))).map(c => `<div class="chordcard" tabindex="0" role="button" data-n="${esc(c.n)}"><b>${c.n}</b><div>${chordSVG(c)}</div><div class="note">${c.t} · ${c.gr ? 'Grade ' + c.gr : 'Debut'}</div></div>`).join('') || '<p class="muted">No chords match.</p>'; };
  $('#chTypes').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; t = b.dataset.t; $$('#chTypes .chip').forEach(c => c.classList.toggle('on', c === b)); lib(); };
  $('#chQ').oninput = lib; $('#chG').onchange = lib;
  const play = e => { const c = e.target.closest('.chordcard'); if (!c) return; const ch = CHORDS.find(x => x.n === c.dataset.n); strum(chordFrets(ch), 0, 'D', .4); strum(chordFrets(ch), .9, 'D', .3); };
  $('#chGrid').addEventListener('click', play); $('#chGrid').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(e); } });
  lib();
}

/* --- 7 Scales --- */
const SCAT = [['Major and minor', ['Major (Ionian)', 'Natural minor (Aeolian)', 'Harmonic minor', 'Melodic minor']], ['Pentatonic and blues', ['Major pentatonic', 'Minor pentatonic', 'Blues scale']], ['Modes', ['Dorian mode', 'Phrygian mode', 'Lydian mode', 'Mixolydian mode', 'Locrian mode']], ['Symmetrical', ['Chromatic', 'Whole tone', 'Diminished (half-whole)']], ['Arpeggios', ['Arpeggio: major', 'Arpeggio: minor', 'Arpeggio: dominant 7th', 'Arpeggio: major 7th', 'Arpeggio: minor 7th']]];
add('scales', 'Scales', () => `<h2>Scales</h2><p class="lead">Pick a key and a scale, choose a shape, then press play. The notes light up as they sound, so you can play along.</p>
<div class="card w"><div class="chips" id="sxRoot">${ROOTS.map(r => `<button class="chip ${r === 'A' ? 'on' : ''}" data-r="${r}">${r}</button>`).join('')}</div>
${SCAT.map(g => `<div class="row" style="margin-top:10px"><b style="min-width:180px">${g[0]}</b><div class="chips sxType">${g[1].map(n => `<button class="chip ${n === 'Minor pentatonic' ? 'on' : ''}" data-n="${n}">${n.replace(' mode', '').replace('Arpeggio: ', '')}</button>`).join('')}</div></div>`).join('')}</div>
<div class="card w" style="margin-top:16px"><div class="row" style="justify-content:space-between"><div class="big" id="sxName" style="font-size:clamp(28px,5vw,46px)"></div><div class="sx-now" id="sxNow" aria-live="polite"></div></div>
<div class="chips" id="sxNotes" style="margin:10px 0"></div><div class="row" id="sxSteps"></div><p id="sxDesc" class="muted" style="margin-top:8px"></p>
<div class="row" style="margin-top:10px"><b style="min-width:110px">Shape system</b><div class="chips" id="sxSys"></div></div>
<div class="row" style="margin-top:8px"><b style="min-width:110px">Shape</b><div class="chips" id="sxPos"></div></div>
<div class="row" style="margin-top:8px"><b style="min-width:110px">Labels</b><div class="chips" id="sxLab"><button class="chip on" data-l="n">Note names</button><button class="chip" data-l="d">Degrees</button><button class="chip" data-l="f">Fingers</button></div></div>
<div class="sx-play"><button class="btn" id="sxPlay">▶ Play shape</button><button class="btn g" id="sxStop" disabled>■ Stop</button>
<label class="sx-bpm">Speed <input type="range" id="sxBpm" min="40" max="180" step="5" value="80"> <b id="sxBpmV">80</b> BPM</label>
<label class="check"><input type="checkbox" id="sxLoop"> Loop</label><label class="check"><input type="checkbox" id="sxClick"> Click</label></div>
<p class="note" id="sxTip" style="margin:6px 0 0"></p>
<div class="fbwrap" id="sxFB" style="margin-top:8px"></div></div>
<div class="card w" style="margin-top:16px"><h3 style="margin-top:0">All shapes for this scale</h3><p class="muted" style="margin:0 0 10px">Tap a shape to show it on the neck. Learn them one at a time, then join them up to cover the whole neck. Gold dots are the root.</p><div class="sx-gal" id="sxGal"></div></div>`);
function scalesInit() {
  let root = 'A', name = 'Minor pentatonic', lab = 'n', sys = 'box', shapeI = 0, playing = 0;
  const LOW = 5; // fretboard row of low E
  const pitchAt = (r, f) => OPEN[r] + f;
  const allowed = sc => sc.s.length === 7 ? ['box', '3nps', 'neck'] : ['box', 'neck'];
  function shapes(sc, rp) {
    const pcs = sc.s.map(s => (rp + s) % 12), n = sc.s.length;
    const rootF = (rp - 4 + 12) % 12; // root on low E
    const out = [];
    const isPent = n === 5, isBlues = sc.n === 'Blues scale';
    const pent = isBlues ? [0, 3, 5, 7, 10] : sc.s;
    const usePcs = isBlues ? pent.map(s => (rp + s) % 12) : pcs;
    const anchorsDeg = (sys === '3nps') ? [0, 1, 2, 3, 4, 5, 6] : (isPent || isBlues) ? [0, 1, 2, 3, 4] : n === 7 ? [0, 1, 2, 4, 5] : sc.s.map((_, i) => i).slice(0, 5);
    const steps = isBlues ? pent : sc.s;
    anchorsDeg.forEach(k => {
      let sf = (rootF + steps[k]) % 12; if (sf + 0 < rootF && k) sf += 12; if (sf > 14) sf -= 12;
      const start = OPEN[LOW] + sf; const notes = [];
      if (sys === '3nps' || isPent || isBlues) {
        const per = sys === '3nps' ? 3 : 2; let m = start;
        const seq = []; for (let x = m; seq.length < per * 6; x++) if (usePcs.includes(x % 12)) seq.push(x);
        seq.forEach((mm, i) => { const r = LOW - Math.floor(i / per); notes.push({ r, f: mm - OPEN[r], m: mm }); });
        if (isBlues) { const blue = (rp + 6) % 12; const lo = Math.min(...notes.map(x => x.f)), hi = Math.max(...notes.map(x => x.f));
          for (let r = LOW; r >= 0; r--) { const on = notes.filter(x => x.r === r && !x.blue); const nx = r > 0 ? notes.filter(x => x.r === r - 1 && !x.blue) : []; const a = on[0].m, b = nx.length ? nx[0].m : on[on.length - 1].m + 3;
            for (let mm = a + 1; mm < b; mm++) if (mm % 12 === blue && mm - OPEN[r] >= Math.max(0, lo - 1) && mm - OPEN[r] <= hi + 1 && !notes.some(x => x.m === mm)) notes.push({ r, f: mm - OPEN[r], m: mm, blue: 1 }); } }
      } else {
        let last = -1; for (let r = LOW; r >= 0; r--) for (let f = Math.max(0, sf); f <= sf + 4; f++) { const mm = pitchAt(r, f); if (pcs.includes(mm % 12) && mm > last) { notes.push({ r, f, m: mm }); last = mm; } }
      }
      if (notes.some(x => x.f < 0)) return;
      notes.sort((a, b) => a.m - b.m);
      // fingers
      for (let r = 0; r <= LOW; r++) { const on = notes.filter(x => x.r === r).sort((a, b) => a.f - b.f); if (!on.length) continue;
        if (sys === 'box' && !isPent && !isBlues) on.forEach(x => x.fi = x.f === 0 ? 0 : Math.min(4, Math.max(1, x.f - sf + 1)));
        else { const f0 = on[0].f, span = on[on.length - 1].f - f0; on.forEach((x, i) => x.fi = x.f === 0 ? 0 : i === 0 ? 1 : i === on.length - 1 ? (span >= 3 ? 4 : 1 + span) : Math.min(3, 1 + (x.f - f0))); } }
      out.push({ k, sf, notes, deg: k });
    });
    return out;
  }
  let cur = [];
  const st = () => { const sc = SCALES.find(s => s.n === name); return { sc, rp: rootPc(root) }; };
  function galSVG(sh, pcs0) {
    const lo = Math.max(0, Math.min(...sh.notes.map(x => x.f))), hi = Math.max(...sh.notes.map(x => x.f)); const rows = Math.max(4, hi - lo + 1);
    const sx = 16, sy = 20, ox = 18, oy = 22; let s = `<svg viewBox="0 0 ${ox * 2 + sx * 5 + 16} ${oy + sy * rows + 10}" width="130" aria-hidden="true">`;
    for (let i = 0; i < 6; i++) s += `<line x1="${ox + i * sx}" x2="${ox + i * sx}" y1="${oy}" y2="${oy + sy * rows}" stroke="currentColor" stroke-width="${1 + (5 - i) * .2}"/>`;
    for (let r = 0; r <= rows; r++) s += `<line x1="${ox}" x2="${ox + sx * 5}" y1="${oy + r * sy}" y2="${oy + r * sy}" stroke="currentColor" stroke-width="1"/>`;
    s += `<text x="${ox + sx * 5 + 5}" y="${oy + sy * .7}" font-size="11" font-weight="800" fill="currentColor">${lo || 'open'}${lo ? 'fr' : ''}</text>`;
    sh.notes.forEach(x => { const cx = ox + (LOW - x.r) * sx, cy = x.f === 0 ? oy - 9 : oy + (x.f - Math.max(lo, 1) + (lo === 0 ? 0 : 0)) * sy + sy / 2; const isR = x.m % 12 === pcs0;
      s += x.f === 0 ? `<circle cx="${cx}" cy="${cy}" r="5" fill="${isR ? '#c9a227' : 'none'}" stroke="${isR ? '#c9a227' : 'currentColor'}" stroke-width="1.8"/>` : `<circle cx="${cx}" cy="${cy}" r="6.5" fill="${isR ? '#c9a227' : x.blue ? '#3a86ff' : '#1b2540'}"/>`; });
    return s + '</svg>';
  }
  const draw = () => { stop(); const { sc, rp } = st(); const dg = degreesFor(sc.s);
    if (!allowed(sc).includes(sys)) sys = 'box';
    const names = sc.s.length === 12 ? sc.s.map(s => nn(rp + s)) : sc.s.map((s, i) => spell(root, s, dg[i][0])); const pcs = sc.s.map(s => (rp + s) % 12);
    $('#sxName').textContent = root + ' ' + name.replace(' mode', '').replace('Arpeggio: ', '') + (name.startsWith('Arpeggio') ? ' arpeggio' : '');
    $('#sxNotes').innerHTML = names.map((n, i) => `<button class="chip" data-i="${i}" style="${i ? '' : 'background:#c9a227;color:#fff;border-color:#c9a227'}"><b>${n}</b>&nbsp;<small>${dg[i][1]}${dg[i][0]}</small></button>`).join('');
    $('#sxSteps').innerHTML = sc.s.length > 8 ? '' : '<b>Steps:</b> ' + [...sc.s, 12].slice(1).map((s, i) => { const d = s - sc.s[i]; return `<span class="tag ${d === 1 ? 'o' : ''}">${d === 1 ? 'S' : d === 2 ? 'T' : d === 3 ? 'T+S' : d + ' st'}</span>`; }).join('');
    $('#sxDesc').textContent = sc.k;
    const SYS = { box: sc.s.length === 5 || sc.n === 'Blues scale' ? '5 box shapes' : sc.s.length === 7 ? 'CAGED (5 positions)' : 'Positions', '3nps': '3 notes per string (7 shapes)', neck: 'Whole neck' };
    $('#sxSys').innerHTML = allowed(sc).map(k => `<button class="chip ${sys === k ? 'on' : ''}" data-y="${k}">${SYS[k]}</button>`).join('');
    cur = shapes(sc, rp); const savedSys = sys; if (sys === 'neck') { sys = 'box'; cur = shapes(sc, rp); sys = savedSys; }
    if (shapeI >= cur.length) shapeI = 0;
    $('#sxPos').innerHTML = sys === 'neck' ? '<span class="muted">All notes in the key. Press play to hear shape 1.</span>' : cur.map((s, i) => `<button class="chip ${i === shapeI ? 'on' : ''}" data-p="${i}">Shape ${i + 1} <small>fret ${s.sf}</small></button>`).join('');
    const sh = cur[shapeI]; const inShape = new Map(sh ? sh.notes.map(x => [x.r + ':' + x.f, x]) : []);
    const maxF = Math.min(22, Math.max(15, ...cur.map(s => Math.max(...s.notes.map(x => x.f)))));
    const label = (i, x) => lab === 'd' ? dg[i][1] + dg[i][0] : lab === 'f' && x ? (x.fi === 0 ? 'O' : String(x.fi)) : names[i];
    $('#sxFB').innerHTML = fretboard({ frets: maxF, minw: 760 + (maxF - 15) * 40, mark: (s, f, m) => { const i = pcs.indexOf(m % 12); if (i < 0) return null;
      if (sys === 'neck') return { l: lab === 'f' ? names[i] : label(i), c: i === 0 ? '#c9a227' : '#1b2540' };
      const x = inShape.get(s + ':' + f); if (!x) return null; return { l: label(i, x), c: i === 0 ? '#c9a227' : x.blue ? '#3a86ff' : '#1b2540' }; } });
    $('#sxTip').textContent = sys === 'neck' ? 'Tip: pick a shape system above to see one hand position at a time.' : sh ? `Shape ${shapeI + 1} starts at fret ${sh.sf} on the low E string. ${sys === '3nps' ? 'Three notes on every string, great for speed.' : sc.n === 'Blues scale' ? 'Blue dots are the "blue note" (♭5).' : 'Keep one finger per fret and stay in this area of the neck.'}` : '';
    $('#sxGal').innerHTML = sys === 'neck' ? '<p class="muted">Pick "' + SYS.box + '"' + (allowed(sc).includes('3nps') ? ' or "3 notes per string"' : '') + ' to see the shapes.</p>' : cur.map((s, i) => `<button class="sx-shape ${i === shapeI ? 'on' : ''}" data-p="${i}">${galSVG(s, rp)}<b>Shape ${i + 1}</b><small>Fret ${s.sf}</small></button>`).join('');
    $$('#sxRoot .chip').forEach(c => c.classList.toggle('on', c.dataset.r === root)); $$('.sxType .chip').forEach(c => c.classList.toggle('on', c.dataset.n === name)); $$('#sxLab .chip').forEach(c => c.classList.toggle('on', c.dataset.l === lab)); };
  let timers = [];
  function stop() { playing++; timers.forEach(clearTimeout); timers = []; $$('#sxFB .lit').forEach(e => e.classList.remove('lit')); $$('#sxNotes .chip.lit').forEach(e => e.classList.remove('lit')); const b = $('#sxStop'); if (b) { b.disabled = true; $('#sxPlay').disabled = false; $('#sxNow').textContent = ''; } }
  function play() { stop(); const tok = playing; const { sc, rp } = st(); const sh = cur[shapeI]; if (!sh) return; const a = ac(); if (a && a.state === 'suspended') a.resume();
    const dg = degreesFor(sc.s); const pcs = sc.s.map(s => (rp + s) % 12); const names = sc.s.length === 12 ? sc.s.map(s => nn(rp + s)) : sc.s.map((s, i) => spell(root, s, dg[i][0]));
    const up = sh.notes, seq = [...up, ...up.slice(0, -1).reverse()]; const bpm = +$('#sxBpm').value, beat = 60 / bpm / 2; // eighth notes
    $('#sxPlay').disabled = true; $('#sxStop').disabled = false;
    seq.forEach((x, i) => { const t = i * beat; pluck(x.m, t + .05, .55, Math.min(1.2, beat * 2));
      if ($('#sxClick').checked && i % 2 === 0) { const aa = ac(); if (aa) click(aa.currentTime + t + .05, i % 8 === 0); }
      timers.push(setTimeout(() => { if (tok !== playing || !document.body.contains($('#sxFB'))) return; $$('#sxFB .lit').forEach(e => e.classList.remove('lit'));
        const g = $(`#sxFB .note-dot[data-s="${x.r}"][data-f="${x.f}"] circle`); if (g) g.classList.add('lit');
        const ii = pcs.indexOf(x.m % 12); $$('#sxNotes .chip').forEach((c, j) => c.classList.toggle('lit', j === ii));
        $('#sxNow').innerHTML = `<b>${names[ii]}</b> <small>string ${6 - (LOW - x.r)}${x.r === LOW ? '' : ''}, fret ${x.f}</small>`; }, (t + .05) * 1000)); });
    timers.push(setTimeout(() => { if (tok !== playing) return; if ($('#sxLoop') && $('#sxLoop').checked && document.body.contains($('#sxFB'))) play(); else stop(); }, (seq.length * beat + .4) * 1000)); }
  $('#sxRoot').onclick = e => { const b = e.target.closest('.chip'); if (b) { root = b.dataset.r; shapeI = 0; draw(); } };
  $$('.sxType').forEach(el => el.onclick = e => { const b = e.target.closest('.chip'); if (b) { name = b.dataset.n; shapeI = 0; draw(); } });
  $('#sxSys').onclick = e => { const b = e.target.closest('.chip'); if (b) { sys = b.dataset.y; shapeI = 0; draw(); } };
  $('#sxPos').onclick = e => { const b = e.target.closest('.chip'); if (b) { shapeI = +b.dataset.p; draw(); } };
  $('#sxGal').onclick = e => { const b = e.target.closest('.sx-shape'); if (b) { shapeI = +b.dataset.p; if (sys === 'neck') sys = 'box'; draw(); $('#sxFB').scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
  $('#sxLab').onclick = e => { const b = e.target.closest('.chip'); if (b) { lab = b.dataset.l; draw(); } };
  $('#sxNotes').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const { sc, rp } = st(); pluck(48 + rp + sc.s[+b.dataset.i], 0, .5); };
  $('#sxBpm').oninput = e => { $('#sxBpmV').textContent = e.target.value; };
  $('#sxPlay').onclick = play; $('#sxStop').onclick = stop;
  bindBoard($('#sxFB')); draw();
}

/* --- 8 Theory tools --- */
const COF = [['C','Am',0],['G','Em',1],['D','Bm',2],['A','F♯m',3],['E','C♯m',4],['B','G♯m',5],['F♯','D♯m',6],['D♭','B♭m',-5],['A♭','Fm',-4],['E♭','Cm',-3],['B♭','Gm',-2],['F','Dm',-1]];
const SHO = ['F','C','G','D','A','E','B'], FLO = ['B','E','A','D','G','C','F'];
add('theory-tools', 'Theory tools', () => `<h2>Interactive theory tools</h2><p class="lead">The circle of fifths, keys, intervals, chords in a key and cadences, all with sound. Perfect for whiteboard moments in class.</p>
<div class="g2"><div class="card w"><h3>Circle of fifths</h3><div id="cofSvg" style="max-width:440px;margin:auto"></div></div>
<div class="card w" id="cofInfo"></div></div>
<h3 class="sec">Chords in a key</h3>
<div class="card w"><div class="row"><select id="dkRoot">${ROOTS.map(r => `<option>${r}</option>`).join('')}</select><select id="dkMode"><option value="maj">Major</option><option value="min">Natural minor</option><option value="hmin">Harmonic minor</option></select></div>
<div class="chordgrid" id="dkGrid" style="margin-top:12px"></div>
<div class="row" style="margin-top:12px"><b>Play a progression:</b>${[['I IV V I','0,3,4,0'],['I V vi IV (pop)','0,4,5,3'],['vi IV I V','5,3,0,4'],['ii V I (jazz)','1,4,0'],['I vi IV V (50s)','0,5,3,4'],['12-bar blues','0,0,0,0,3,3,0,0,4,3,0,4']].map(p => `<button class="btn sm g" data-prog="${p[1]}">${p[0]}</button>`).join('')}</div>
${kid('Every key has 7 chord friends. Roman numerals tell you which one: big letters are happy (major), small letters are sad (minor).')}</div>
<h3 class="sec">Cadences: musical punctuation</h3>
<div class="grid" id="cadGrid">${[['Perfect cadence','V to I','4,0','Sounds finished, like a full stop.','THE END!'],['Plagal cadence','IV to I','3,0','The "Amen" ending at the end of hymns.','A-men.'],['Imperfect cadence','I (or ii, IV) to V','0,4','Sounds unfinished, like a comma or a question.','Hmm... to be continued?'],['Interrupted cadence','V to vi','4,5','A surprise: you expect home but land on the minor chord.','Surprise! Not home yet.']].map(c => `<div class="card"><h4>${c[0]}</h4><p><b>${c[1]}</b></p><p class="adult">${c[3]}</p>${kid(c[4])}<button class="btn sm" data-cad="${c[2]}">Hear in C</button></div>`).join('')}</div>
<h3 class="sec">Interval explorer</h3>
<div class="card w"><div class="row"><select id="ivRoot">${ROOTS.map(r => `<option>${r}</option>`).join('')}</select><select id="ivSel">${INTERVALS.map((v, i) => `<option value="${i}" ${i === 7 ? 'selected' : ''}>${v[0]} (${i} semitones)</option>`).join('')}</select><button class="btn" id="ivPlay">Play</button></div>
<div class="big" id="ivBig" style="margin-top:10px"></div><p id="ivInfo"></p>
<div class="scroll"><table class="stack"><thead><tr><th>Semitones</th><th>Interval</th><th>Short</th><th>Remember it by</th></tr></thead><tbody>${INTERVALS.map((v, i) => `<tr><td>${i}</td><td><b>${v[0]}</b></td><td>${v[1]}</td><td>${v[2]}</td></tr>`).join('')}</tbody></table></div>
${kid('An interval is the distance between two notes. Count frets on one string to find it: 7 frets = perfect 5th, the power chord!')}</div>`);
function triadPlay(rootM, q, when, vol = .35) { const iv = q === 'm' ? [0, 3, 7] : q === 'dim' ? [0, 3, 6] : q === 'aug' ? [0, 4, 8] : [0, 4, 7]; pluck(rootM - 12, when, vol); iv.forEach((s, i) => pluck(rootM + s, when + .03 * (i + 1), vol * .9)); }
function keyChords(r, mode) { const sc = mode === 'maj' ? [0,2,4,5,7,9,11] : mode === 'min' ? [0,2,3,5,7,8,10] : [0,2,3,5,7,8,11]; const rp = rootPc(r);
  const deg = degreesFor(sc); const names = sc.map((s, i) => spell(r, s, deg[i][0]));
  const roms = ['I','II','III','IV','V','VI','VII'];
  return sc.map((s, i) => { const third = (sc[(i + 2) % 7] - s + 12) % 12, fifth = (sc[(i + 4) % 7] - s + 12) % 12; const q = third === 4 ? (fifth === 8 ? 'aug' : '') : (fifth === 6 ? 'dim' : 'm');
    const rn = (q === 'm' || q === 'dim') ? roms[i].toLowerCase() : roms[i]; return { name: names[i] + (q === 'dim' ? '°' : q === 'aug' ? '+' : q), rn: rn + (q === 'dim' ? '°' : q === 'aug' ? '+' : ''), q, m: 48 + ((rp + s) % 12) + (((rp + s) % 12) > 7 ? -12 : 0) + 0, notes: [names[i], names[(i + 2) % 7], names[(i + 4) % 7]] }; }); }
function theoryInit() {
  // circle
  let sel = 0;
  const drawCof = () => { const R1 = 200, R2 = 140, R3 = 88, c = 220; let s = `<svg viewBox="0 0 440 440" width="100%" role="img" aria-label="Circle of fifths">`;
    COF.forEach((k, i) => { const a0 = (i - .5) / 12 * Math.PI * 2 - Math.PI / 2, a1 = (i + .5) / 12 * Math.PI * 2 - Math.PI / 2; const p = (r, a) => `${c + r * Math.cos(a)} ${c + r * Math.sin(a)}`;
      const on = i === sel; s += `<g data-k="${i}" style="cursor:pointer"><path d="M${p(R1, a0)} A${R1} ${R1} 0 0 1 ${p(R1, a1)} L${p(R2, a1)} A${R2} ${R2} 0 0 0 ${p(R2, a0)}Z" fill="${on ? '#c9a227' : 'var(--panel)'}" stroke="var(--line)" stroke-width="2"/>
      <path d="M${p(R2, a0)} A${R2} ${R2} 0 0 1 ${p(R2, a1)} L${p(R3, a1)} A${R3} ${R3} 0 0 0 ${p(R3, a0)}Z" fill="${on ? '#ffb27a' : 'var(--panel2)'}" stroke="var(--line)" stroke-width="2"/>
      <text x="${c + 170 * Math.cos((a0 + a1) / 2)}" y="${c + 170 * Math.sin((a0 + a1) / 2) + 8}" text-anchor="middle" font-size="24" font-weight="800" font-family=Fraunces fill="${on ? '#fff' : 'currentColor'}">${k[0]}</text>
      <text x="${c + 114 * Math.cos((a0 + a1) / 2)}" y="${c + 114 * Math.sin((a0 + a1) / 2) + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">${k[1]}</text></g>`; });
    s += `<text x="${c}" y="${c - 6}" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">Tap a key</text><text x="${c}" y="${c + 14}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">outer major, inner minor</text></svg>`;
    $('#cofSvg').innerHTML = s;
    const k = COF[sel]; const n = k[2]; const acc = n > 0 ? SHO.slice(0, n).map(x => x + '♯') : n < 0 ? FLO.slice(0, -n).map(x => x + '♭') : [];
    const kc = keyChords(k[0], 'maj');
    $('#cofInfo').innerHTML = `<h3>${k[0]} major and ${k[1].replace('m', '')} minor</h3><p class="big" style="font-size:40px">${n === 0 ? 'No sharps or flats' : Math.abs(n) + (n > 0 ? ' sharp' : ' flat') + (Math.abs(n) > 1 ? 's' : '')}</p>
    <p><b>Key signature:</b> ${acc.join(' ') || 'none'}</p><p><b>Scale:</b> ${degreesFor([0,2,4,5,7,9,11]).map((d, i) => spell(k[0], [0,2,4,5,7,9,11][i], d[0])).join(' ')}</p>
    <p><b>Relative minor:</b> ${k[1]} (same key signature)</p><p><b>Primary chords:</b> I = ${kc[0].name}, IV = ${kc[3].name}, V = ${kc[4].name}</p>
    <p><b>Neighbours:</b> ${COF[(sel + 11) % 12][0]} (one ${n <= 0 ? 'more flat' : 'less sharp'}) and ${COF[(sel + 1) % 12][0]} (one ${n >= 0 ? 'more sharp' : 'less flat'})</p>
    ${kid('Going clockwise adds a sharp. Going anticlockwise adds a flat. Neighbours on the circle sound great together.')}
    <p class="adult note">Order of sharps: F C G D A E B ("Father Charles Goes Down And Ends Battle"). Order of flats: B E A D G C F ("Battle Ends And Down Goes Charles\' Father"). Last sharp + 1 semitone = major key; the second-last flat names the major key.</p>
    <button class="btn" id="cofPlay">Hear the scale</button>`;
    $('#cofPlay').onclick = () => { const b = 48 + rootPc(k[0]); [0,2,4,5,7,9,11,12].forEach((s, i) => pluck(b + s, i * .25, .5, .5)); };
  };
  $('#cofSvg').addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (!g) return; sel = +g.dataset.k; drawCof(); triadPlay(48 + rootPc(COF[sel][0]), '', 0); });
  drawCof();
  // key chords
  const dk = () => { const ks = keyChords($('#dkRoot').value, $('#dkMode').value); $('#dkGrid').innerHTML = ks.map((c, i) => `<div class="chordcard" data-i="${i}" tabindex="0" role="button"><div class="muted" style="font-weight:800">${c.rn}</div><b>${c.name}</b><div class="note">${c.notes.join(' ')}</div></div>`).join(''); return ks; };
  let ks = dk(); $('#dkRoot').onchange = () => ks = dk(); $('#dkMode').onchange = () => ks = dk();
  $('#dkGrid').addEventListener('click', e => { const c = e.target.closest('.chordcard'); if (!c) return; const k = ks[+c.dataset.i]; triadPlay(k.m, k.q, 0); });
  $$('[data-prog]').forEach(b => b.onclick = () => { b.dataset.prog.split(',').forEach((i, n) => { const k = ks[+i]; triadPlay(k.m, k.q, n * .85, .32); }); });
  const cK = keyChords('C', 'maj');
  $$('[data-cad]').forEach(b => b.onclick = () => { b.dataset.cad.split(',').forEach((i, n) => { const k = cK[+i]; triadPlay(k.m, k.q, n * 1.0, .35); }); });
  // intervals
  const iv = () => { const r = $('#ivRoot').value, i = +$('#ivSel').value; const v = INTERVALS[i]; const degN = [1,2,2,3,3,4,4,5,6,6,7,7,8][i]; const n2 = spell(r, i % 12, ((degN - 1) % 7) + 1);
    $('#ivBig').textContent = `${r} to ${n2}`; $('#ivInfo').innerHTML = `<b>${v[0]}</b> (${v[1]}), ${i} semitone${i === 1 ? '' : 's'} = ${i} fret${i === 1 ? '' : 's'} up one string. ${v[2]}.`; };
  $('#ivRoot').onchange = iv; $('#ivSel').onchange = iv; iv();
  $('#ivPlay').onclick = () => { const b = 52 + rootPc($('#ivRoot').value); const i = +$('#ivSel').value; pluck(b, 0, .5); pluck(b + i, .6, .5); pluck(b, 1.4, .4); pluck(b + i, 1.4, .4); };
}

/* --- 9 Grades --- */
add('grades', 'Grade overview', () => `<h2>Theory and skills by grade</h2><p class="lead">For full weekly lessons, open the <a href="#course">Lesson packages</a>. Pick a grade to see the theory to teach, with kid-friendly explanations and links to the matching interactive tools. Each grade builds on the ones before it.</p>
<div class="chips" id="grChips">${GRADES.map((g, i) => `<button class="chip ${i ? '' : 'on'}" data-i="${i}">${g.name}</button>`).join('')}</div><div id="grView" style="margin-top:14px"></div>`);
function gradesInit() {
  const show = i => { const g = GRADES[i]; $$('#grChips .chip').forEach(c => c.classList.toggle('on', +c.dataset.i === i));
    $('#grView').innerHTML = `<div class="gradehead"><span class="pill">${g.name}</span><h3 style="margin:0">${g.kid}</h3></div>
    <div class="grid" style="margin-top:12px">${[['Chords', g.skills.chords], ['Scales and arpeggios', g.skills.scales], ['Techniques', g.skills.tech], ['Rhythm', g.skills.rhythm]].map(x => `<div class="card w"><h4>${x[0]}</h4><p>${x[1]}</p></div>`).join('')}</div>
    <h3 class="sec">Theory topics</h3>${g.theory.map((t, n) => `<details ${n < 2 ? 'open' : ''}><summary>${t.t}</summary><p class="adult">${t.d}</p>${kid(t.k)}${gotoBtn(t.go)}</details>`).join('')}
    <div class="card" style="margin-top:14px"><h4>Teaching tip</h4><p>${g.tip}</p></div>
    <div class="row" style="margin-top:14px">${i > 0 ? `<button class="btn g" data-gi="${i - 1}">← ${GRADES[i - 1].name}</button>` : ''}${i < GRADES.length - 1 ? `<button class="btn" data-gi="${i + 1}">${GRADES[i + 1].name} →</button>` : ''}</div>`;
    $$('[data-gi]').forEach(b => b.onclick = () => { show(+b.dataset.gi); $('#grChips').scrollIntoView({ behavior: 'smooth' }); });
    try { localStorage.setItem('gth-grade', i); } catch (e) {} };
  $('#grChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) show(+b.dataset.i); });
  let g0 = 0; try { g0 = +(localStorage.getItem('gth-grade') || 0); } catch (e) {} show(g0 < GRADES.length ? g0 : 0);
}

/* --- 10 Techniques --- */
/* --- Technique finder --- */
const TQ = [
['Down-stroke strumming','EAC','debut',10,'S:Em:D-D-D-D-','Strum down from the wrist on every beat.'],
['Down-up strumming','EAC','g1',2,'S:G:DUDUDUDU','Down on the beat, up on the "and".'],
['Alternate picking','EA','g1',9,'6:1 6:2 6:3 6:4 5:1 5:2 5:3 5:4','Strict down-up picking for single notes.'],
['Hammer-on','EAC','g1',8,'3:5h7 2:5h8','Pick, then slam a finger down for the next note.'],
['Pull-off','EAC','g1',8,'2:8p5 3:7p5','Flick a finger off to sound the lower note.'],
['Power chords','EA','g2',5,'6:0+5:2+4:2 6:3+5:5+4:5 6:5+5:7+4:7 6:3+5:5+4:5','Root and 5th: the rock chord.'],
['Palm muting','E','g2',6,'6:0m 6:0m 6:0m 6:0m 6:3m 6:0m 6:5m 6:3m','Side of the hand on the strings at the bridge.'],
['Muted strums (chops)','EA','g2',6,'S:Am:DxDUxUDU','Relax the fretting hand for a percussive "chk".'],
['String bends','EA','g2',7,'2:8b10 3:7b9','Push the string to raise the pitch.'],
['Vibrato','EAC','g2',7,'1:7~ 2:8~','A gentle wobble that makes notes sing.'],
['Slides','EAC','g2',8,'3:5/7 2:5/8 3:9/7','Keep pressing and glide to the new fret.'],
['Bottleneck slide','EA','g2',8,'3:0/5~ 2:0/5~','A glass or metal tube glides over the strings.'],
['Double stops','EA','g2',9,'2:5+1:5 2:5+1:5 2:8+1:8 2:5+1:5','Two notes at once, Chuck Berry style.'],
['Fingerpicking (p i m a)','EAC','g2',11,'5:3 3:0 2:1 1:0 2:1 3:0','Thumb on the bass, fingers on the top strings.'],
['Barre chords','EA','g3',6,'S:F:D-DU-UDU','One finger across all strings: a moving capo.'],
['Travis picking','AC','g3',8,'5:3 2:1 4:2 3:0 5:3 2:1 4:2 3:0','Steady alternating thumb with melody on top.'],
['Natural harmonics','EAC','g3',9,'6:0< 5:0< 4:0< 3:0< 2:7< 1:7<','Touch lightly over the fret wire for a bell tone.'],
['Rest and free strokes','C','g3',12,'1:0 1:1 1:3 1:5 1:3 1:1','Rest stroke for melody, free stroke for arpeggios.'],
['Pre-bend and release','EA','g4',9,'2:8r10 3:7r9','Bend first, pick, then let it fall.'],
['Whammy bar dive','E','g4',9,'3:9w 2:10w','Push the bar to dive the pitch.'],
['Legato','EAC','g4',10,'1:5h7 1:8 1:7p5 2:8p5','Smooth runs with very few picked notes.'],
['Hybrid picking','EA','g4',10,'5:3+3:0 2:1 6:3+3:0 1:3','Pick and fingers working together.'],
['Ghost notes','EA','g4',11,'4:2 4:2g 4:2 4:2g 4:5 4:2g','Very quiet notes that add groove.'],
['Pizzicato','C','g4',11,'6:0m 5:2m 4:2m 5:2m 6:0m','Muffled plucked sound with the hand at the bridge.'],
['Trills and mordents','EAC','g5',5,'2:1h3 2:3p1 2:1h3 2:3p1 2:1','Fast hammer-ons and pull-offs as decoration.'],
['Tapping','E','g5',8,'1:12 1:5 1:8 1:12 1:5 1:8 1:12 1:5 1:8','Tap notes with the picking hand.'],
['Pinch harmonics','E','g5',9,'3:7q~ 3:9q~','Thumb grazes the string for a squeal.'],
['Rakes','E','g5',9,'4:9g 3:9g 2:10b12~','Drag the pick over muted strings into a note.'],
['Tremolo picking','EA','g5',9,'1:7 1:7 1:7 1:7 1:7 1:7 1:7 1:7 1:5 1:5 1:5 1:5 1:5 1:5 1:5 1:5','Very fast alternate picking on one note.'],
['Economy picking','EA','g5',10,'6:5 6:7 6:8 5:5 5:7 5:8 4:5 4:7','Sweep to the next string when moving the same way.'],
['Artificial harmonics','AC','g6',9,'3:2< 2:3< 1:2< 2:3<','Fret a note, touch 12 frets higher, pluck.'],
['Rasgueado','C','g6',10,'S:Am:DDDD','Flamenco finger flicks in a rolling strum.'],
['Classical tremolo','C','g6',11,'6:0 1:0 1:0 1:0 4:2 1:0 1:0 1:0 5:2 1:0 1:0 1:0','p a m i: a melody that seems to sustain.'],
['Sweep picking','E','g6',12,'3:9 2:10 1:8 2:10 3:9','One smooth pick motion across the strings.'],
['Pedal point','EAC','g7',4,'6:0+2:5 6:0+2:7 6:0+2:8 6:0+2:7','One held note while others move.'],
['Campanella','AC','g7',11,'3:0 2:3 1:0 2:0 1:2 1:3','Scale notes ringing over each other like bells.'],
['String skipping','E','g7',12,'6:5 6:8 4:7 4:5 3:5 3:9 1:5 1:8','Jump strings for wide, modern intervals.'],
['Chord melody','EAC','g8',9,'5:3+3:4+2:5 5:3+3:4+2:3 4:3+3:2+2:1','Melody on top of chords in one part.'],
];
const TQLV = g => g === 'debut' || g === 'g1' || g === 'g2' ? 1 : ['g3', 'g4', 'g5'].includes(g) ? 2 : 3;
const TQSPEED = { 'Tremolo picking': .09, 'Classical tremolo': .1, 'Sweep picking': .12, Rasgueado: .07, Tapping: .13 };
function playTech(spec, name) {
  const a = ac(); if (!a) return; let t = a.currentTime + .05; const sp = TQSPEED[name] || .38;
  if (spec.startsWith('S:')) { const [, ch, pat] = spec.split(':'); const fr = chordFrets(getChord(ch)); [...pat].forEach((c, i) => { const w = t - a.currentTime + i * (name === 'Rasgueado' ? .07 : .22); if (c === 'D') strum(fr, w, 'D', .35); else if (c === 'U') strum(fr.map((f, k) => k < 2 ? -1 : f), w, 'U', .25); else if (c === 'x') [0, 1, 2].forEach(k => tone(200 + k * 50, w + k * .006, .03, .08, 'square')); }); return; }
  spec.split(' ').forEach(ev => { ev.split('+').forEach(p => { const m = p.match(/^(\d):(\d+)(?:([bhprw\/])(\d+)?)?([~<qmg]*)$/); if (!m) return; const s = +m[1] - 1, f = +m[2], op = m[3], to = m[4] ? +m[4] : null, fl = m[5] || ''; const base = OPEN[s] + f;
      if (fl.includes('<')) { tone(mfreq(base + 12), t - a.currentTime, 1.6, .16, 'sine'); return; }
      const src = a.createBufferSource(); src.buffer = ksBuffer(base); const g = a.createGain(); const vol = fl.includes('g') ? .12 : .5; const dur = fl.includes('m') ? .15 : 1.6;
      g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t + dur, .05); src.connect(g).connect(a.destination); const pr = src.playbackRate; const r = n => Math.pow(2, n / 12);
      if (op === 'b' && to != null) { pr.setValueAtTime(1, t + .12); pr.linearRampToValueAtTime(r(to - f), t + .35); }
      if (op === 'r' && to != null) { pr.setValueAtTime(r(to - f), t); pr.setValueAtTime(r(to - f), t + .35); pr.linearRampToValueAtTime(1, t + .6); }
      if (op === '/' && to != null) { pr.setValueAtTime(1, t + .15); pr.linearRampToValueAtTime(r(to - f), t + .3); }
      if (op === 'w') { pr.setValueAtTime(1, t + .2); pr.linearRampToValueAtTime(r(-5), t + .8); pr.linearRampToValueAtTime(1, t + 1.2); }
      if ((op === 'h' || op === 'p') && to != null) { pr.setValueAtTime(1, t); pr.setValueAtTime(r(to - f), t + sp * .9); g.gain.setValueAtTime(vol * .7, t + sp * .9); }
      if (fl.includes('~')) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.5; lg.gain.value = .012; l.connect(lg).connect(pr); l.start(t + .3); l.stop(t + dur + .5); }
      if (fl.includes('q')) tone(mfreq(base + 24), t - a.currentTime, 1.2, .09, 'sawtooth');
      src.start(t); src.stop(t + dur + .6); });
    const mm = ev.match(/[hp\/]/); t += mm ? sp * 2 : sp; });
}
add('techniques', 'Techniques', () => `<h2>Technique finder</h2><p class="lead">Every playing technique in one place. Tap Hear for a demo, then open the lesson that teaches it.</p>
<div class="card w"><div class="row"><input type="search" id="tfQ" placeholder="Search, e.g. bend, harmonic, tapping" style="flex:1 1 240px"></div>
<div class="row" style="margin-top:10px"><b style="min-width:80px">Guitar</b><div class="chips" id="tfG"><button class="chip on" data-v="">All</button><button class="chip" data-v="E">Electric</button><button class="chip" data-v="A">Acoustic</button><button class="chip" data-v="C">Classical</button></div></div>
<div class="row" style="margin-top:8px"><b style="min-width:80px">Level</b><div class="chips" id="tfL"><button class="chip on" data-v="0">All</button><button class="chip" data-v="1">Easy</button><button class="chip" data-v="2">Medium</button><button class="chip" data-v="3">Hard</button></div></div></div>
<div class="grid" id="tfList" style="margin-top:14px"></div>`);
function techInit() {
  let g = '', l = 0; const GN = { E: 'Electric', A: 'Acoustic', C: 'Classical' }; const LVN = ['', 'Easy', 'Medium', 'Hard']; const LVC = ['', 'var(--good)', '#3a86ff', 'var(--bad)'];
  const draw = () => { const q = $('#tfQ').value.toLowerCase().trim(); $('#tfList').innerHTML = TQ.map((t, i) => [t, i]).filter(([t]) => (!g || t[1].includes(g)) && (!l || TQLV(t[2]) === l) && (!q || (t[0] + ' ' + t[5]).toLowerCase().includes(q))).map(([t, i]) => { const L = window.LESSONS && LESSONS[t[2]] && LESSONS[t[2]][t[3] - 1]; const gname = t[2] === 'debut' ? 'Debut' : 'Grade ' + t[2].slice(1);
      return `<div class="card"><div class="row" style="justify-content:space-between"><h4 style="margin:0">${t[0]}</h4><span class="tag" style="background:${LVC[TQLV(t[2])]}">${LVN[TQLV(t[2])]}</span></div><div class="chips" style="margin:6px 0">${t[1].split('').map(x => `<span class="tag">${GN[x]}</span>`).join('')}</div><div class="kid">${t[5]}</div><div class="row"><button class="btn sm" data-tq="${i}">▶ Hear</button><a class="btn sm g" href="#course-${t[2]}-${t[3]}" style="text-decoration:none;display:inline-flex;align-items:center">${gname} week ${t[3]}${L ? ': ' + esc(L.t) : ''}</a></div></div>`; }).join('') || '<p class="muted">No techniques match.</p>'; };
  const chips = (id, set) => $(id).onclick = e => { const b = e.target.closest('.chip'); if (!b) return; set(b.dataset.v); $$(id + ' .chip').forEach(c => c.classList.toggle('on', c === b)); draw(); };
  chips('#tfG', v => g = v); chips('#tfL', v => l = +v); $('#tfQ').oninput = draw;
  $('#tfList').onclick = e => { const b = e.target.closest('[data-tq]'); if (b) { const t = TQ[+b.dataset.tq]; playTech(t[4], t[0]); } };
  draw();
}

/* --- 11 Production --- */
const EQB = [['Sub bass',20,60,'Felt more than heard. Kick drum boom. Cut on guitars.','Rumble you feel in your tummy.'],['Bass',60,250,'Fullness. Low E is 82 Hz. Too much = muddy.','The warm, fat part.'],['Low mids',250,500,'Body and warmth; too much sounds boxy.','The "boxy" part.'],['Mids',500,2000,'Where guitars live. Character and punch.','Where the guitar voice lives.'],['Upper mids',2000,4000,'Bite, pick attack, clarity. Ears are most sensitive here.','The crunchy, bitey part.'],['Presence',4000,6000,'Definition and edge.','Makes it stand out.'],['Brilliance / air',6000,20000,'Sparkle, string noise, cymbals.','Sparkle and shine.']];
add('production', 'Music production', () => `<h2>Music production for guitarists</h2><p class="lead">From plugging in to sharing a finished song: gear, recording each type of guitar, MIDI, mixing, mastering and songwriting.</p>
${PROD.map((sec, si) => `<details ${si === 0 ? 'open' : ''}><summary>${sec.h}</summary>${kid(sec.kid)}<div class="grid">${sec.items.map(it => card(it.t, it.d, it.k)).join('')}</div></details>`).join('')}
<h3 class="sec">EQ map: where sounds live</h3>
<div class="card w"><div id="eqMap" class="scroll"></div><p class="note">Tap a band to hear a test tone at its centre. Guitar fundamentals run from about 82 Hz (low E) to about 1.3 kHz (high frets), with harmonics well above.</p><p id="eqInfo"></p></div>
<div class="g2" style="margin-top:16px">
<div class="card w"><h3>Compressor playground</h3><label>Threshold: <b id="cTh">-20</b> dB<input type="range" id="cThR" min="-40" max="0" value="-20"></label><label>Ratio: <b id="cRa">4</b>:1<input type="range" id="cRaR" min="1" max="20" value="4"></label><div class="fig" style="min-height:260px"><svg id="cSvg"></svg></div><p id="cTxt"></p>${kid('Above the line (threshold), loud sounds get squashed. A bigger ratio squashes harder.')}</div>
<div class="card w"><h3>Delay time calculator</h3><label>Song tempo (BPM) <input type="number" id="dBpm" value="120" min="20" max="1200" style="width:110px"></label><table style="margin-top:10px"><tbody id="dTbl"></tbody></table>${kid('Set your echo to match the song speed so the repeats land on the beat.')}</div>
</div>
<h3 class="sec">Your first recording, step by step</h3>
<div class="card w"><ol>${['Tune the guitar and set the DAW tempo (BPM) and click.','Create a track: audio track for guitar or mic, instrument track for MIDI.','Set the input level: play your loudest part and aim for peaks around -12 dBFS.','Arm the track, use a count-in and record. Do a few takes.','Comp the best take, fix timing if needed, and record more layers (double tracks, bass, drums).','Mix: levels, panning, EQ, compression, then reverb and delay.','Master: gentle EQ and a limiter, check loudness, then export a WAV and an MP3.'].map(x => `<li style="margin:6px 0">${x}</li>`).join('')}</ol>${kid('Tune, set the speed, check the loudness, record, pick your best try, mix it, make it shine, and save it!')}</div>`);
function prodInit() {
  const lx = f => Math.log10(f / 20) / Math.log10(1000);
  const drawEQ = () => { const W = 900, H = 120; const cols = ['#1e2d52','#8a4b26','#b85a1d','#c9a227','#f39b3c','#f4c20d','#9b5de5']; let s = `<svg viewBox="0 0 ${W} ${H + 40}" style="min-width:640px;width:100%">`;
    EQB.forEach((b, i) => { const x1 = lx(b[1]) * W, x2 = lx(b[2]) * W; s += `<g data-eq="${i}" style="cursor:pointer"><rect x="${x1}" y="10" width="${x2 - x1 - 2}" height="${H - 20}" fill="${cols[i]}" rx="6"/><text x="${(x1 + x2) / 2}" y="${H / 2 + 5}" text-anchor="middle" font-size="${x2 - x1 > 110 ? 15 : 12}" font-weight="800" fill="#fff">${b[0]}</text></g>`; });
    [20,50,100,200,500,1000,2000,5000,10000,20000].forEach(f => s += `<text x="${Math.min(W - 20, Math.max(12, lx(f) * W))}" y="${H + 14}" text-anchor="middle" font-size="12" fill="currentColor">${f >= 1000 ? f / 1000 + 'k' : f}</text>`);
    s += `<line x1="${lx(82) * W}" x2="${lx(1319) * W}" y1="${H + 28}" y2="${H + 28}" stroke="var(--acc)" stroke-width="6" stroke-linecap="round"/><text x="${lx(82) * W}" y="${H + 38}" font-size="0">.</text></svg>`;
    $('#eqMap').innerHTML = s + '<p class="note">Orange line under the chart: the guitar\'s fundamental range.</p>'; };
  drawEQ();
  $('#eqMap').addEventListener('click', e => { const g = e.target.closest('[data-eq]'); if (!g) return; const b = EQB[+g.dataset.eq]; const f = Math.sqrt(b[1] * b[2]); tone(f, 0, 1.2, .2, 'sine'); $('#eqInfo').innerHTML = `<b>${b[0]} (${b[1]} Hz to ${b[2] >= 1000 ? b[2] / 1000 + ' kHz' : b[2] + ' Hz'})</b>: ${b[3]} ` + kid(b[4]); });
  const cs = $('#cSvg'); const drawC = () => { const th = +$('#cThR').value, ra = +$('#cRaR').value; $('#cTh').textContent = th; $('#cRa').textContent = ra;
    const W = cs.clientWidth || 300, H = cs.clientHeight || 260, p = 30; const X = d => p + (d + 48) / 48 * (W - p - 10), Y = d => H - p - (d + 48) / 48 * (H - p - 10);
    const out = d => d <= th ? d : th + (d - th) / ra;
    let s = `<rect x="${p}" y="10" width="${W - p - 10}" height="${H - p - 10}" fill="none" stroke="var(--line)"/><line x1="${X(-48)}" y1="${Y(-48)}" x2="${X(0)}" y2="${Y(0)}" stroke="var(--mute)" stroke-dasharray="4 4"/>`;
    s += `<line x1="${X(th)}" x2="${X(th)}" y1="10" y2="${H - p}" stroke="var(--acc)" stroke-dasharray="3 3"/><text x="${X(th) + 4}" y="24" font-size="12" fill="var(--acc)" font-weight="800">threshold</text>`;
    s += `<polyline points="${X(-48)},${Y(-48)} ${X(th)},${Y(th)} ${X(0)},${Y(out(0))}" fill="none" stroke="var(--acc)" stroke-width="4"/>`;
    s += `<text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="12" fill="currentColor">input level (dB)</text><text x="12" y="${H / 2}" font-size="12" fill="currentColor" transform="rotate(-90 12 ${H / 2})" text-anchor="middle">output (dB)</text>`;
    cs.innerHTML = s; const over = 0 - th; $('#cTxt').innerHTML = `A peak at 0 dB is ${over} dB over the threshold. At ${ra}:1 it comes out ${(over / ra).toFixed(1)} dB over, so it is turned down by <b>${(over - over / ra).toFixed(1)} dB</b>. Use make-up gain to bring the overall level back up.`; };
  const cro = new ResizeObserver(() => { if (!cs.isConnected) { cro.disconnect(); return; } drawC(); }); cro.observe(cs); $('#cThR').oninput = drawC; $('#cRaR').oninput = drawC; drawC();
  const dl = () => { const b = +$('#dBpm').value || 120; const q = 60000 / b; $('#dTbl').innerHTML = [['Whole note', q * 4], ['Half note', q * 2], ['Quarter note (1 beat)', q], ['Dotted eighth (U2 / The Edge style)', q * .75], ['Eighth note', q / 2], ['Quarter-note triplet', q * 2 / 3], ['Eighth-note triplet', q / 3], ['Sixteenth note', q / 4]].map(r => `<tr><td>${r[0]}</td><td style="text-align:right;white-space:nowrap"><b>${Math.round(r[1])} ms</b></td></tr>`).join(''); };
  $('#dBpm').oninput = dl; dl();
}

/* --- 12 Glossary --- */
function allTerms() {
  const a = [];
  TERMS.forEach(t => a.push({ n: t[0], c: t[1], d: t[2], k: t[3] }));
  GLOSS.forEach(t => a.push({ n: t[0], c: t[1], d: t[2], k: t[3] }));
  SYMBOLS.forEach(s => a.push({ n: s.n, c: 'Symbol', d: s.d, k: s.k }));
  GRADES.forEach(g => g.theory.forEach(t => a.push({ n: t.t, c: g.name, d: t.d, k: t.k })));
  PROD.forEach(p => p.items.forEach(t => a.push({ n: t.t, c: 'Production', d: t.d, k: t.k })));
  TYPES.forEach(ty => ty.parts.forEach(p => a.push({ n: p[0], c: ty.name, d: p[1], k: p[2] })));
  SHARED_PARTS.forEach(p => a.push({ n: p[0], c: 'Guitar part', d: p[1], k: p[2] }));
  const seen = new Set(); return a.filter(t => { const k = t.n.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => x.n.localeCompare(y.n));
}
add('glossary', 'A to Z glossary', () => `<h2>A to Z glossary</h2><p class="lead">Every word in this hub in one place: Italian terms, symbols, theory, guitar parts and production words.</p>
<div class="row"><input type="search" id="glQ" placeholder="Search any word, e.g. allegro, humbucker, cadence" style="flex:1 1 280px"><span class="tag o" id="glN"></span></div>
<div class="chips" id="glAZ" style="margin:10px 0"></div><div id="glList" class="grid"></div>`);
function glossInit() {
  const low = window.GTH && GTH.grade && ['debut', 'g1', 'g2', 'g3'].includes(GTH.grade);
  const ITAL = /italian|dynamic|tempo|piano|forte|mezzo|crescendo|diminuendo|staccato|legato|tenuto|fermata|D\.C\.|D\.S\.|\bfine\b|\bcoda\b|segno|simile|arpegg|gliss|vibrato|tremolo|ritard|rall|accel|sforz|morendo|allegro|andante|adagio|moderato|largo|lento|presto|vivace|dolce|cantabile|rubato|poco|molto|subito|espress|marcato|sul |pizz|rasgue|apoyando|tirando/i;
  const all = allTerms().filter(t => !low || !ITAL.test(t.n + ' ' + t.c)); let letter = '';
  if (low) $('#glN').insertAdjacentHTML('afterend', '<span class="note">Showing words for your grade. Italian music words start in Grade 4.</span>');
  $('#glAZ').innerHTML = `<button class="chip on" data-l="">All</button>` + [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(L => all.some(t => t.n[0].toUpperCase() === L)).map(L => `<button class="chip" data-l="${L}">${L}</button>`).join('');
  const draw = () => { const q = $('#glQ').value.toLowerCase().trim(); const list = all.filter(t => (!letter || t.n[0].toUpperCase() === letter) && (!q || (t.n + ' ' + t.d + ' ' + t.k + ' ' + t.c).toLowerCase().includes(q)));
    $('#glN').textContent = list.length + ' terms';
    $('#glList').innerHTML = list.slice(0, 400).map(t => `<div class="card"><h4>${esc(t.n)}</h4><span class="tag">${esc(t.c)}</span><p class="adult">${t.d}</p>${kid(t.k)}</div>`).join('') || '<p class="muted">Nothing found.</p>'; };
  $('#glQ').oninput = draw; $('#glAZ').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; letter = b.dataset.l; $$('#glAZ .chip').forEach(c => c.classList.toggle('on', c === b)); draw(); }); draw();
}

/* --- 13 Quiz --- */
const QBANK = [
['Which guitar usually has nylon strings?',['Classical','Electric','Acoustic steel-string','Bass'],0],
['What does an electric guitar need to be heard properly?',['An amplifier','A capo','A footstool','A soundhole'],0],
['What turns string vibration into an electric signal?',['Pickup','Saddle','Nut','Rosette'],0],
['Which number is the thinnest string?',['1','6','3','4'],0],
['What is the open 5th string?',['A','D','E','G'],0],
['Which mic is a classic choice for close-miking an amp?',['Dynamic (e.g. SM57)','Ribbon','Phantom','USB webcam'],0],
['What does a compressor do?',['Reduces the difference between loud and quiet','Adds echo','Changes the key','Tunes the guitar'],0],
['What does DAW stand for?',['Digital Audio Workstation','Direct Amp Wire','Digital Analog Wave','Drum And Wah'],0],
['Which sample rate is used for CDs?',['44.1 kHz','96 Hz','8 kHz','1 MHz'],0],
['MIDI sends...',['Note instructions, not sound','Audio recordings','Video','Electricity to mics'],0],
['In p i m a, what is "a"?',['Ring finger','Thumb','Index','Little finger'],0],
['Which tuning is D A D G A D?',['DADGAD','Drop D','Open G','Standard'],0],
['Which cadence is V to I?',['Perfect','Plagal','Imperfect','Interrupted'],0],
['How many sharps in D major?',['2','1','3','0'],0],
['The relative minor of C major is...',['A minor','E minor','D minor','C minor'],0],
['A major scale follows...',['T T S T T T S','T S T T S T T','S T T T S T T','T T T S T T S'],0],
['Which chord has the formula 1 3 5 ♭7?',['Dominant 7th','Major 7th','Minor','Sus4'],0],
['Where should you aim a mic on a steel-string acoustic?',['Around the 12th to 14th fret','Straight into the soundhole','At the headstock','Behind the guitar'],0],
['A high-pass filter on a guitar track removes...',['Low rumble','High sparkle','The middle','Everything'],0],
['Which fret do you use on the G string to tune the B string?',['4th','5th','7th','12th'],0],
];
const QTOP = [['staff','Notes on the staff',1],['fret','Fretboard notes',1],['symbol','Symbols',1],['term','Italian terms',1],['rhythm','Rhythm values',1],['interval','Intervals',2],['key','Key signatures',2],['chord','Chord shapes',2],['ear','Ear: major or minor',2],['general','Guitars and production',1]];
const band = p => p >= 87 ? ['Distinction', 'var(--good)'] : p >= 75 ? ['Merit', '#3a86ff'] : p >= 60 ? ['Pass', 'var(--acc)'] : ['Not yet a pass', 'var(--bad)'];
add('quiz', 'Practice and tests', () => `<h2>Practice and tests</h2><div class="chips" id="ptTabs" style="margin-bottom:14px"><button class="chip on" data-v="t" style="font-size:17px">Tests with marks</button><button class="chip" data-v="p" style="font-size:17px">Hands-on practice (Easy, Medium, Hard)</button></div><div id="pvTests"><p class="lead">Choose topics and a length. Every question carries marks; you get a total, a percentage and an exam-style band.</p>
<div class="card w"><b>Topics</b><div class="chips" id="qzTopics" style="margin:8px 0">${QTOP.map(t => `<button class="chip on" data-t="${t[0]}">${t[1]} <small>(${t[2]} mark${t[2] > 1 ? 's' : ''})</small></button>`).join('')}</div>
<b>Length</b><div class="chips" id="qzLen" style="margin:8px 0">${[5, 10, 20, 30].map(n => `<button class="chip ${n === 10 ? 'on' : ''}" data-n="${n}">${n} questions</button>`).join('')}</div><button class="btn" id="qzStart">Start test</button></div>
<div class="card w" id="qzBox" style="margin-top:14px;display:none"><div class="row" style="justify-content:space-between"><span class="tag" id="qzProg"></span><span class="tag o" id="qzScore"></span></div>
<div style="height:10px;border-radius:5px;background:var(--panel);overflow:hidden;margin:10px 0"><div id="qzBar" style="height:100%;width:0;background:var(--acc)"></div></div>
<div id="qzQ"></div><div class="qopt" id="qzOpt"></div><p id="qzFb" style="margin-top:10px;font-weight:700"></p><button class="btn" id="qzNext">Next question</button></div>
<div class="card w" id="qzRes" style="margin-top:14px;display:none"></div></div><div id="pvPractice" style="display:none"></div>`);
function quizInit() {
  let pInit = false; const tab = v => { $$('#ptTabs .chip').forEach(c => c.classList.toggle('on', c.dataset.v === v)); $('#pvTests').style.display = v === 't' ? '' : 'none'; $('#pvPractice').style.display = v === 'p' ? '' : 'none'; if (v === 'p' && !pInit && window.PRACTICE) { pInit = true; $('#pvPractice').innerHTML = PRACTICE.render(H); PRACTICE.init(H); } stopLoop(); };
  $('#ptTabs').onclick = e => { const b = e.target.closest('.chip'); if (b) tab(b.dataset.v); };
  if (curId === 'practice') tab('p');
  const topics = () => $$('#qzTopics .chip.on').map(c => c.dataset.t);
  $('#qzTopics').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; b.classList.toggle('on'); if (!topics().length) b.classList.add('on'); };
  let len = 10; $('#qzLen').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; len = +b.dataset.n; $$('#qzLen .chip').forEach(c => c.classList.toggle('on', c === b)); };
  const gen = {
    staff: () => { const d = 30 + Math.floor(Math.random() * 11) - 2; const L = LET[d % 7]; return { q: `<p><b>Name this note</b></p><div style="max-width:260px">${staffSVG([{ d, dur: 4 }], { w: 200 })}</div>`, o: shuffle([L, ...shuffle(LET.filter(x => x !== L)).slice(0, 3)]), a: L, ex: `It is ${L}. Lines: E G B D F. Spaces: F A C E.`, snd: writtenToMidi(d) - 12 }; },
    fret: () => { const s = Math.floor(Math.random() * 6), f = Math.floor(Math.random() * 13); const m = OPEN[s] + f; const n = SH[m % 12]; return { q: `<p><b>What note is string ${s + 1} (${SNAME[s]}), fret ${f}?</b></p><div class="fbwrap">${fretboard({ frets: 12, minw: 700, mark: (a, b) => a === s && b === f ? { l: '?', c: '#c9a227' } : null })}</div>`, o: shuffle([n, ...shuffle(SH.filter(x => x !== n)).slice(0, 3)]), a: n, ex: `It is ${n}. Count up from the open ${SNAME[s]} string.`, snd: m }; },
    symbol: () => { const s = pick(SYMBOLS); const others = shuffle(SYMBOLS.filter(x => x.n !== s.n && x.c === s.c)).slice(0, 3); const pool = others.length === 3 ? others : shuffle(SYMBOLS.filter(x => x.n !== s.n)).slice(0, 3); return { q: `<p><b>What is this symbol?</b></p><div class="symbox" style="width:120px;height:100px;font-size:46px">${s.g}</div>`, o: shuffle([s.n, ...pool.map(x => x.n)]), a: s.n, ex: s.d }; },
    term: () => { const t = pick(TERMS); const pool = shuffle(TERMS.filter(x => x[0] !== t[0] && x[2] !== t[2])).slice(0, 3); return { q: `<p><b>What does <i>${t[0]}</i> mean?</b></p>`, o: shuffle([t[2], ...pool.map(x => x[2])]), a: t[2], ex: t[3] }; },
    rhythm: () => { const r = pick(RHYTHM); return { q: `<p><b>How many crotchet beats is a ${r[0].toLowerCase()} (${r[1]})?</b></p><div class="mus" style="font-size:54px">${r[2]}</div>`, o: shuffle([...new Set([r[4], ...shuffle(RHYTHM.map(x => x[4]).filter(x => x !== r[4])).slice(0, 3)])]).map(String), a: String(r[4]), ex: `${r[0]} = ${r[4]} beat${r[4] === 1 ? '' : 's'}.` }; },
    interval: () => { const i = 1 + Math.floor(Math.random() * 12); const v = INTERVALS[i]; return Math.random() < .5 ? { q: `<p><b>How many semitones (frets) in a ${v[0].toLowerCase()}?</b></p>`, o: shuffle([...new Set([i, ...shuffle([1,2,3,4,5,6,7,8,9,10,11,12].filter(x => x !== i)).slice(0, 3)])]).map(String), a: String(i), ex: `${v[0]} = ${i} semitones. ${v[2]}.` } : { q: `<p><b>C up to ${spell('C', i % 12, (([1,2,2,3,3,4,4,5,6,6,7,7,8][i] - 1) % 7) + 1)} is a...</b></p>`, o: shuffle([v[0], ...shuffle(INTERVALS.filter((x, j) => j !== i && j > 0)).slice(0, 3).map(x => x[0])]), a: v[0], ex: `${i} semitones = ${v[0]}.` }; },
    key: () => { const k = pick(COF); const n = k[2]; const lab = n === 0 ? 'none' : Math.abs(n) + (n > 0 ? ' sharp' : ' flat') + (Math.abs(n) > 1 ? 's' : ''); const all = COF.map(c => c[2] === 0 ? 'none' : Math.abs(c[2]) + (c[2] > 0 ? ' sharp' : ' flat') + (Math.abs(c[2]) > 1 ? 's' : '')); return { q: `<p><b>How many sharps or flats in ${k[0]} major (or ${k[1]})?</b></p>`, o: shuffle([lab, ...shuffle([...new Set(all.filter(x => x !== lab))]).slice(0, 3)]), a: lab, ex: `${k[0]} major and its relative ${k[1]} have ${lab}.` }; },
    chord: () => { const c = pick(CHORDS.filter(c => c.gr <= 3)); const pool = shuffle(CHORDS.filter(x => x.n !== c.n)).slice(0, 3); return { q: `<p><b>Which chord is this?</b></p><div style="max-width:160px">${chordSVG(c)}</div>`, o: shuffle([c.n, ...pool.map(x => x.n)]), a: c.n, ex: `That is ${c.n} (${c.t}).`, ch: c }; },
    ear: () => { const r = 48 + Math.floor(Math.random() * 7); const q = pick(['', 'm']); return { q: `<p><b>Listen: is this chord major or minor?</b></p><button class="btn" data-hear="${r},${q}">▶ Play the chord</button>`, o: ['Major', 'Minor'], a: q ? 'Minor' : 'Major', ex: q ? 'Minor: the 3rd is 3 semitones above the root, giving a darker sound.' : 'Major: the 3rd is 4 semitones above the root, giving a brighter sound.' }; },
    general: () => { const q = pick(QBANK); return { q: `<p><b>${q[0]}</b></p>`, o: shuffle(q[1]), a: q[1][q[2]], ex: '' }; },
  };
  let list = [], i = 0, got = 0, max = 0, answered = false, cur;
  const show = () => { answered = false; const t = list[i]; cur = gen[t](); cur.m = QTOP.find(x => x[0] === t)[2];
    $('#qzProg').textContent = `Question ${i + 1} of ${list.length} · ${cur.m} mark${cur.m > 1 ? 's' : ''}`; $('#qzScore').textContent = `Marks ${got} / ${max}`; $('#qzBar').style.width = (i / list.length * 100) + '%';
    $('#qzQ').innerHTML = cur.q; $('#qzFb').textContent = ''; $('#qzOpt').innerHTML = cur.o.map(o => `<button>${esc(o)}</button>`).join(''); $('#qzNext').style.display = 'none';
    const h = $('[data-hear]', $('#qzQ')); if (h) h.onclick = () => { const [r, q] = h.dataset.hear.split(','); triadPlay(+r, q, 0); }; };
  $('#qzStart').onclick = () => { const tp = topics(); list = Array.from({ length: len }, () => pick(tp)); i = 0; got = 0; max = 0; $('#qzBox').style.display = ''; $('#qzRes').style.display = 'none'; show(); $('#qzBox').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#qzOpt').onclick = e => { const b = e.target.closest('button'); if (!b || answered) return; answered = true; const ok = b.textContent === String(cur.a); max += cur.m; if (ok) got += cur.m;
    $$('#qzOpt button').forEach(x => { if (x.textContent === String(cur.a)) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
    $('#qzFb').innerHTML = (ok ? `✔ Correct! +${cur.m} mark${cur.m > 1 ? 's' : ''}. ` : `✘ Not quite (0 marks). The answer is "${esc(cur.a)}". `) + (cur.ex || ''); $('#qzScore').textContent = `Marks ${got} / ${max}`;
    if (cur.snd) pluck(cur.snd, 0, .5); if (cur.ch) strum(chordFrets(cur.ch), 0, 'D', .35);
    $('#qzNext').style.display = ''; $('#qzNext').textContent = i < list.length - 1 ? 'Next question' : 'See my result'; };
  $('#qzNext').onclick = () => { i++; if (i < list.length) return show();
    const pct = Math.round(got / max * 100); const [bn, bc] = band(pct); window.GTH && GTH.result('test', 'Test (' + list.length + ' questions)', got, max); $('#qzBox').style.display = 'none'; const r = $('#qzRes'); r.style.display = '';
    r.innerHTML = `<h3>Your result</h3><div class="big">${got} / ${max}</div><p style="font-size:24px"><b>${pct}%</b> · <b style="color:${bc}">${bn}</b></p><p class="note">Bands used here (same as Trinity): Distinction 87%+, Merit 75%+, Pass 60%+. Rockschool uses Merit 74%+ and Distinction 90%+.</p><button class="btn" id="qzAgain">Take another test</button>`;
    $('#qzAgain').onclick = () => $('#qzStart').click(); };
}

const H = { drumHit, GROOVES, TYPES, SHARED_PARTS, ksBuffer, getChord, shapeChord, STRUMS, band, tempoName, EQB, PROD, guitarSVG, SCALES, GRADES, $, $$, esc, SH, FL, OPEN, SNAME, nn, shuffle, pick, pluck, tone, click, strum, chordFrets, parseFrets, chordSVG, fretboard, bindBoard, staffSVG, dia, LET, LSEMI, writtenToMidi, spell, degreesFor, rootPc, kid, ac, CHORDS, SYMBOLS, TERMS, RHYTHM, INTERVALS, COF, keyChords, triadPlay, chordNotes, CTYPES, ROOTS, stopLoop,
  startLoop: (a, b, c, d, kind, vis) => { const l = startLoop(a, b, c, d); if (l) { l.kind = kind; l.vis = vis; } return l; }, loopKind: () => loop && loop.kind };
window.H_HUB = H; if (window.GAMES) GAMES.setH(H);
if (window.COURSE) CH.unshift({ id: 'course', name: 'Lessons', render: () => COURSE.render(H, curId) });
if (window.PRACTICE) CH.push({ id: 'practice', name: 'Practice', render: () => PRACTICE.render(H) });
if (window.BACKING) CH.push({ id: 'backing', name: 'Backing tracks', render: () => BACKING.render(H) });
if (window.SONGS) { CH.push({ id: 'songs', name: 'Songs', render: () => SONGS.render(H) }); CH.push({ id: 'strumming', name: 'Strumming', render: () => SONGS.renderStrum(H) }); }
{ const pi = CH.findIndex(c => c.id === 'production'); const guide = CH[pi]; const gRender = guide.render;
  CH.push({ id: 'prodguide', name: 'Production guide', hidden: true, render: () => gRender() });
  if (window.STUDIO) CH[pi] = { id: 'production', name: 'Studio', render: () => STUDIO.render(H) }; else CH[pi] = { id: 'production', name: 'Studio', render: () => gRender() }; }
add('games', 'Games', () => window.GAMES ? GAMES.arcade(H) : '<p>Loading</p>');
add('looper', 'Looper', () => window.LOOPER ? LOOPER.render(H) : '<p>Loading</p>');
add('recordings', 'My recordings', () => window.LOOPER ? LOOPER.recRender(H) : '<p>Loading</p>');
add('videos', 'Practice videos', () => window.VIDEOS ? VIDEOS.render(H) : '<p>Loading</p>');
add('exams', 'Exam songs', () => window.EXAMSONGS ? EXAMSONGS.render(H) : '<p>Loading</p>');
{ const NAMES = { exams: 'Exam songs', start: 'Guitars', tuning: 'Fretboard and tuning', 'theory-tools': 'Theory', techniques: 'Techniques', quiz: 'Practice and tests' };
  const ORDER = ['course', 'games', 'production', 'songs', 'backing', 'exams', 'videos', 'start', 'tuning', 'reading', 'symbols', 'rhythm', 'strumming', 'chords', 'scales', 'theory-tools', 'quiz', 'techniques'];
  const keep = ORDER.map(id => CH.find(c => c.id === id)).filter(Boolean); keep.forEach(c => { if (NAMES[c.id]) c.name = NAMES[c.id]; });
  const inner = ['looper', 'recordings', 'prodguide'].map(id => CH.find(c => c.id === id)).filter(Boolean); CH.length = 0; CH.push(...keep, ...inner); }
/* Main sections (grouped the way exam boards group a grade: pieces, technical work, musicianship) with subsections. */
const GROUPS = [
  { id: 'learn', ic: '📘', name: 'Lessons', items: [['course', 'Grade lessons'], ['quiz', 'Practice & tests']] },
  { id: 'play', ic: '🎮', name: 'Games', items: [['games', 'Game arcade']] },
  { id: 'basics', ic: '🎸', name: 'Guitar basics', items: [['start', 'The 3 guitars'], ['tuning', 'Fretboard & tuning'], ['techniques', 'Techniques']] },
  { id: 'tech', ic: '🎼', name: 'Chords, scales & strumming', short: 'Chords & scales', items: [['chords', 'Chords'], ['scales', 'Scales'], ['strumming', 'Strumming']] },
  { id: 'theory', ic: '📖', name: 'Reading & theory', items: [['reading', 'Reading music'], ['symbols', 'Symbols'], ['rhythm', 'Rhythm & metronome'], ['theory-tools', 'Theory']] },
  { id: 'songs', ic: '🎤', name: 'Songs & exams', items: [['songs', 'Songs'], ['backing', 'Backing tracks'], ['exams', 'Exam songs'], ['videos', 'Practice videos']] },
  { id: 'studio', ic: '🎛', name: 'Studio', items: [['production', 'Studio tools'], ['looper', 'Looper'], ['recordings', 'My recordings'], ['prodguide', 'Production guide']] }
].map(g => ({ ...g, items: g.items.filter(([id]) => CH.some(c => c.id === id)) })).filter(g => g.items.length);
const groupOf = id => GROUPS.find(g => g.items.some(([i]) => i === id)) || GROUPS[0];
const subName = id => { for (const g of GROUPS) for (const [i, n] of g.items) if (i === id) return n; return ''; };
function sideNav(cur) { const cg = groupOf(cur);
  return `<aside class="side" aria-label="Sections"><nav>${GROUPS.map(g => `<div class="side-g ${g === cg ? 'open' : ''}"><a class="side-h" href="#${g.items[0][0]}"><span class="ic" aria-hidden="true">${g.ic}</span>${g.name}</a>${g.items.length > 1 ? `<div class="side-items">${g.items.map(([id, n]) => `<a href="#${id}" class="${id === cur ? 'on' : ''}" ${id === cur ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</div>` : ''}</div>`).join('')}</nav></aside>`; }
function subTabs(cur) { const g = groupOf(cur); if (g.items.length < 2) return ''; return `<div class="subtabs" role="tablist" aria-label="${g.name}">${g.items.map(([id, n]) => `<a href="#${id}" role="tab" class="${id === cur ? 'on' : ''}" aria-selected="${id === cur}">${n}</a>`).join('')}</div>`; }
const INITS = { backing: () => window.BACKING && BACKING.init(H), prodguide: prodInit, recordings: () => window.LOOPER && LOOPER.recInit(H), looper: () => window.LOOPER && LOOPER.init(H), games: () => window.GAMES && GAMES.arcadeInit(H), videos: () => window.VIDEOS && VIDEOS.init(H), exams: () => window.EXAMSONGS && EXAMSONGS.init(H), songs: () => SONGS.init(H), strumming: () => SONGS.initStrum(H), course: () => COURSE.init(H, curId), practice: () => PRACTICE.init(H), start: startInit, tuning: tuningInit, reading: readingInit, symbols: symbolsInit, rhythm: rhythmInit, chords: chordsInit, scales: scalesInit, 'theory-tools': theoryInit, grades: gradesInit, techniques: techInit, production: () => (window.STUDIO ? STUDIO.init(H) : prodInit()), glossary: glossInit, quiz: quizInit };

/* ========== note names: US (quarter note) by default, UK (crotchet) or both ========== */
const NAME_MAP = { demisemiquaver: ['32nd note', '32nd'], semiquaver: ['sixteenth note', 'sixteenth'], semibreve: ['whole note', 'whole'], crotchet: ['quarter note', 'quarter'], minim: ['half note', 'half'], quaver: ['eighth note', 'eighth'] };
const NAME_RE = /\b(dotted )?(demisemiquaver|semiquaver|semibreve|crotchet|minim|quaver)(s?)(\s+rests?)?\b/gi;
const NM_SET = (window.GTH_CONTENT && GTH_CONTENT.settings) || {};
window.GTH_NAMES = NM_SET.note_names_locked || NM_SET.note_names || 'us'; try { localStorage.removeItem('gth-names'); } catch (e) {}
function swapNames(txt, mode = window.GTH_NAMES) { NAME_RE.lastIndex = 0; if (mode === 'uk' || !NAME_RE.test(txt)) return txt; NAME_RE.lastIndex = 0;
  return txt.replace(NAME_RE, (m, dot, w, pl, rest, off, str) => { if (str[off - 1] === '(') return m; const e = NAME_MAP[w.toLowerCase()]; let r = (dot ? 'dotted ' : '') + (rest ? e[1] + rest.replace(/^\s+/, ' ') : e[0] + (pl ? 's' : '')); if (/^[A-Z]/.test(m)) r = r[0].toUpperCase() + r.slice(1); if (mode === 'both') r += ' (' + m.trim().toLowerCase() + ')'; return r; }).replace(/\b([Aa]) (eighth)\b/g, '$1n $2'); }
function applyNames(root) { if (!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest('[data-keep],script,style,textarea') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }); const list = []; while (w.nextNode()) list.push(w.currentNode); list.forEach(n => { const host = n.parentElement && n.parentElement.closest('[data-names]'); const v = swapNames(n.nodeValue, host ? host.dataset.names : window.GTH_NAMES); if (v !== n.nodeValue) n.nodeValue = v; }); }
{ let pend = 0; const roots = new Set(); const mo = new MutationObserver(ms => { ms.forEach(m => roots.add(m.target)); if (pend) return; pend = requestAnimationFrame(() => { pend = 0; const list = [...roots]; roots.clear(); list.filter(r => r.isConnected && !list.some(o => o !== r && o.contains(r))).forEach(applyNames); }); }); mo.observe(document.body, { childList: true, subtree: true }); applyNames($('#main')); }
// Note names follow the grade automatically (plain US names to Grade 3, both from Grade 4), so there is no switch button.

/* ========== router ========== */
$('#chapNav').innerHTML = GROUPS.map(g => `<a href="#${g.items[0][0]}" data-g="${g.id}" title="${g.name}"><span class="ic" aria-hidden="true">${g.ic}</span><span class="gl">${g.short || g.name}</span></a>`).join('');
let curId = '';
function route() {
  const id = (location.hash || '').slice(1); curId = id; const ch = CH.find(c => c.id === (id === 'practice' ? 'quiz' : id === 'rhythm-met' ? 'rhythm' : id)) || (id.startsWith('course') ? CH.find(c => c.id === 'course') : null) || CH[0];
  stopLoop(); window.LOOPER && LOOPER.stop(); window.BACKING && BACKING.stop(); const grp = groupOf(ch.id);
  $('#main').innerHTML = `<div class="hub-grid">${sideNav(ch.id)}<div class="hub-body"><div class="crumbs"><span>${grp.ic} ${grp.name}</span>${grp.items.length > 1 ? ' › <b>' + subName(ch.id) + '</b>' : ''}</div>${subTabs(ch.id)}<div class="hub-page grp-${grp.id}">${ch.render()}</div></div></div>`;
  try { INITS[ch.id] && INITS[ch.id](); } catch (e) { console.error(e); }
  $$('#chapNav a').forEach(a => { const on = a.dataset.g === grp.id; a.classList.toggle('on', on); if (on) a.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  if (id) { const nav = $('nav.chap'); if (id === 'rhythm-met') { setTimeout(() => { const m = $('#rhythm-met'); m && m.scrollIntoView({ block: 'start' }); }, 30); } else if (id.startsWith('course-')) { scrollTo({ top: nav.getBoundingClientRect().top + scrollY, behavior: 'instant' }); } else { const y = nav.getBoundingClientRect().top + scrollY; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); } }
}
addEventListener('hashchange', route);

/* ========== hero ========== */
if (window.TUNER && $('#heroTuner')) { $('#heroTuner').innerHTML = TUNER.html({ compact: true }); TUNER.init($('#heroTuner'), H); }
route();
}
