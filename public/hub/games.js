/* Adheesh Guitar Academy games: 28 game types, package games, arcade, quiz player.
   API: GAMES.pkg(gid, n, lesson) html, GAMES.init(root, H), GAMES.play(el, type, opts, onDone),
        GAMES.arcade(H) / arcadeInit(H), GAMES.quiz(el, questions, onDone), GAMES.bonus(...), GAMES.genQ(pool, level) */
window.GAMES = (() => {
let H;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const GN = ['debut', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'];
const GNAME = ['Debut', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'];
const SYMG = { Debut: 0, 'Grade 1': 1, 'Grade 2': 2, 'Grade 3': 3, 'Grade 4': 4, 'Grade 5': 5, 'Grade 6': 6, 'Grade 7': 7 };
const names = () => window.GTH_NAMES || 'us';
const nm = (us, uk) => names() === 'uk' ? uk : names() === 'both' ? `${us} (${uk})` : us;
const ding = () => { H.tone(880, 0, .09, .14, 'sine'); H.tone(1320, .08, .12, .12, 'sine'); };
const buzz = () => H.tone(140, 0, .22, .14, 'sawtooth');
const pop = () => { H.tone(600, 0, .05, .15, 'square'); H.tone(1200, .03, .06, .08, 'sine'); };
const PRAISE = ['Rock star!', 'Amazing!', 'You nailed it!', 'Legend!', 'Super cool!', 'Fantastic!', 'On fire!', 'Brilliant!'];
const TRY = ['Good try!', 'Keep practising!', 'Nearly there!', 'You can do it!'];

/* ---------- note and rest pictures (SVG, no special font needed) ---------- */
const RH = {
  w: { b: 4, us: 'whole note', uk: 'semibreve', on: [0] }, dh: { b: 3, us: 'dotted half note', uk: 'dotted minim', on: [0] },
  h: { b: 2, us: 'half note', uk: 'minim', on: [0] }, dq: { b: 1.5, us: 'dotted quarter note', uk: 'dotted crotchet', on: [0] },
  q: { b: 1, us: 'quarter note', uk: 'crotchet', on: [0] }, ee: { b: 1, us: 'two eighth notes', uk: 'two quavers', on: [0, .5] },
  e: { b: .5, us: 'eighth note', uk: 'quaver', on: [0] }, ssss: { b: 1, us: 'four sixteenth notes', uk: 'four semiquavers', on: [0, .25, .5, .75] },
  wr: { b: 4, us: 'whole rest', uk: 'semibreve rest', rest: 1, on: [] }, hr: { b: 2, us: 'half rest', uk: 'minim rest', rest: 1, on: [] },
  qr: { b: 1, us: 'quarter rest', uk: 'crotchet rest', rest: 1, on: [] }, er: { b: .5, us: 'eighth rest', uk: 'quaver rest', rest: 1, on: [] },
  s: { b: .25, us: 'sixteenth note', uk: 'semiquaver', on: [0] }, sr: { b: .25, us: 'sixteenth rest', uk: 'semiquaver rest', rest: 1, on: [] },
};
const rname = k => nm(RH[k].us, RH[k].uk);
const RW = { s: 36, w: 40, dh: 40, h: 34, dq: 38, q: 30, ee: 48, e: 34, ssss: 70, wr: 34, hr: 34, qr: 30, er: 30, sr: 30 };
function glyph(k, x) { const Y = 46, head = (cx, open) => `<ellipse cx="${cx}" cy="${Y}" rx="7.5" ry="5.5" transform="rotate(-20 ${cx} ${Y})" fill="${open ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="2.4"/>`, stem = cx => `<line x1="${cx + 6.6}" x2="${cx + 6.6}" y1="${Y - 1}" y2="${Y - 34}" stroke="currentColor" stroke-width="2"/>`, dot = cx => `<circle cx="${cx + 15}" cy="${Y - 2}" r="2.6" fill="currentColor"/>`;
  const c = x + 12;
  switch (k) {
    case 'w': return head(c, 1);
    case 'h': return head(c, 1) + stem(c);
    case 'dh': return head(c, 1) + stem(c) + dot(c);
    case 'q': return head(c) + stem(c);
    case 'dq': return head(c) + stem(c) + dot(c);
    case 'e': return head(c) + stem(c) + `<path d="M${c + 6.6} ${Y - 34} q 11 9 7 22" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
    case 'ee': return head(c) + stem(c) + head(c + 22) + stem(c + 22) + `<rect x="${c + 5.6}" y="${Y - 36}" width="24" height="5" fill="currentColor"/>`;
    case 'ssss': return [0, 1, 2, 3].map(i => head(c + i * 16) + stem(c + i * 16)).join('') + `<rect x="${c + 5.6}" y="${Y - 36}" width="50" height="4.5" fill="currentColor"/><rect x="${c + 5.6}" y="${Y - 28}" width="50" height="4.5" fill="currentColor"/>`;
    case 's': return head(c) + stem(c) + `<path d="M${c + 6.6} ${Y - 34} q 11 9 7 22 M${c + 6.6} ${Y - 26} q 11 9 7 22" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
    case 'wr': return `<rect x="${c - 8}" y="${Y - 12}" width="16" height="7" fill="currentColor"/>`;
    case 'hr': return `<rect x="${c - 8}" y="${Y - 7}" width="16" height="7" fill="currentColor"/>`;
    case 'qr': return `<path d="M${c - 2} ${Y - 30} l 7 9 l -7 8 l 7 9 q -9 -3 -5 9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    case 'er': return `<circle cx="${c - 3}" cy="${Y - 18}" r="3.4" fill="currentColor"/><path d="M${c - 3} ${Y - 15} q 5 1 9 -4 L ${c - 1} ${Y + 6}" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
    case 'sr': return `<circle cx="${c - 1}" cy="${Y - 22}" r="3" fill="currentColor"/><circle cx="${c - 4}" cy="${Y - 11}" r="3" fill="currentColor"/><path d="M${c - 1} ${Y - 19} q 5 1 9 -4 M${c - 4} ${Y - 8} q 5 1 9 -4 M${c + 8} ${Y - 23} L ${c} ${Y + 6}" fill="none" stroke="currentColor" stroke-width="2.2"/>`;
  } return ''; }
function bar(seq, o = {}) { let x = o.ts ? 34 : 10; let s = ''; seq.forEach(k => { s += glyph(k, x); x += RW[k] || 30; }); const w = Math.max(o.min || 0, x + 10);
  const ts = o.ts ? `<text x="14" y="30" font-size="19" font-weight="800" text-anchor="middle" fill="currentColor" font-family="Fraunces,Inter,sans-serif">${o.ts[0]}</text><text x="14" y="52" font-size="19" font-weight="800" text-anchor="middle" fill="currentColor" font-family="Fraunces,Inter,sans-serif">${o.ts[1] || 4}</text>` : '';
  return `<svg viewBox="0 0 ${w} 62" width="${o.px ? w * o.px : '100%'}" style="max-width:${Math.round(w * (o.scale || 1.5))}px;display:block;margin:auto" role="img" aria-label="${esc(seq.map(rname).join(', '))}">${o.line === false ? '' : `<line x1="2" x2="${w - 2}" y1="46" y2="46" stroke="currentColor" stroke-width="1.2" opacity=".55"/>`}${o.bars === false ? '' : `<line x1="${w - 3}" x2="${w - 3}" y1="28" y2="58" stroke="currentColor" stroke-width="2"/>`}${ts}${s}</svg>`; }
const icon = k => bar([k], { line: true, bars: false, scale: 1.2 });
const RLEVEL = g => g <= 0 ? ['w', 'h', 'q', 'qr'] : g === 1 ? ['w', 'h', 'q', 'qr', 'ee', 'dh', 'hr', 'wr'] : g === 2 ? ['w', 'h', 'q', 'qr', 'ee', 'dh', 'hr', 'dq', 'e', 'er'] : ['h', 'q', 'qr', 'ee', 'dh', 'hr', 'dq', 'e', 'er', 'ssss', 'sr'];
function makeBar(g, beats = 4) { const keys = RLEVEL(g); let r, t, guard = 0; do { r = []; t = 0; while (t < beats - 1e-6) { const left = beats - t; const opts = keys.filter(k => RH[k].b <= left + 1e-6 && k !== 'e' && k !== 'er' && k !== 'sr' && k !== 'dq'); let k = pick(opts.length ? opts : ['q']);
      if (keys.includes('dq') && left >= 2 && Math.random() < .2) { r.push('dq', 'e'); t += 2; continue; } if (keys.includes('e') && left >= 1 && Math.random() < .15) { r.push(pick(['e', 'er']), 'e'); t += 1; continue; } r.push(k); t += RH[k].b; } } while ((r.every(k => RH[k].rest) || Math.abs(t - beats) > 1e-6) && guard++ < 50); return r; }
const onsets = (seq, bt) => { const o = []; let t = 0; seq.forEach(k => { RH[k].on.forEach(x => o.push((t + x) * bt)); t += RH[k].b; }); return o; };
function playBar(seq, bpm = 84, countIn = true) { const a = H.ac(); if (!a) return 0; const bt = 60 / bpm; const t0 = a.currentTime + .12; const beats = seq.reduce((s, k) => s + RH[k].b, 0); if (countIn) for (let i = 0; i < beats; i++) H.click(t0 + i * bt, i === 0); const st = countIn ? beats * bt : 0; onsets(seq, bt).forEach(x => H.tone(523, st + x + .12, .14, .22)); return st + beats * bt + .3; }

/* ---------- question generators ---------- */
const NAT = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const opt3 = (arr, a) => shuffle([...new Set(arr.filter(x => x !== a))]).slice(0, 3);
const GEN = {
  note: g => { const lo = g < 1 ? 30 : g < 2 ? 26 : 24, hi = g < 1 ? 38 : g < 2 ? 40 : 42; const d = rint(lo, hi); const L = H.LET[d % 7]; return { q: 'Name this note.', a: L, o: opt3(H.LET, L), e: `It is ${L}. Lines E G B D F ("Every Good Boy Deserves Fun"), spaces F A C E.`, img: ['st', `${L}${Math.floor(d / 7)}/4`, 'nolab'] }; },
  fret: g => { const s = rint(0, 5), f = rint(0, g < 1 ? 3 : g < 3 ? 5 : 12); const n = H.SH[(H.OPEN[s] + f) % 12]; return { q: `What note is string ${s + 1}, fret ${f}?`, a: n, o: opt3(H.SH, n), e: `Count up from the open ${H.SNAME[s]} string: it is ${n}.`, img: ['fb', `${s + 1}:${f}:?`, f < 5 ? 5 : 12] }; },
  rhythm: g => { const k = pick(RLEVEL(g)); const all = RLEVEL(g).map(rname); return { q: 'What is this called?', a: rname(k), o: opt3(all, rname(k)), e: `This is a ${rname(k)}. It lasts ${RH[k].b} beat${RH[k].b === 1 ? '' : 's'}.`, img: ['rh', k] }; },
  beats: g => { const k = pick(RLEVEL(g)); const v = String(RH[k].b); return { q: `How many beats is a ${rname(k)}?`, a: v, o: opt3(['0.25', '0.5', '1', '1.5', '2', '3', '4'], v), e: `A ${rname(k)} lasts ${v} beat${v === '1' ? '' : 's'}.`, img: ['rh', k] }; },
  symbol: g => { const pool = H.SYMBOLS.filter(s => (SYMG[s.gr] ?? 8) <= Math.max(1, g) && (g >= 4 || okLow(s))); const s = pick(pool); const ws = pool.filter(x => x.n !== s.n && x.c === s.c); const nm = x => (g < 4 && x.pn) ? x.pn : x.n; return { q: g < 4 ? 'What does this sign mean?' : 'What is this symbol called?', a: nm(s), o: opt3((ws.length >= 3 ? ws : pool).map(nm), nm(s)), e: s.k, img: ['sym1', s.n] }; },
  term: () => { const t = pick(H.TERMS); return { q: `What does "${t[0]}" mean?`, a: t[2], o: opt3(H.TERMS.map(x => x[2]), t[2]), e: t[3] }; },
  keys: () => { const k = pick(H.COF); const lab = c => c[2] === 0 ? 'No sharps or flats' : Math.abs(c[2]) + (c[2] > 0 ? ' sharp' : ' flat') + (Math.abs(c[2]) > 1 ? 's' : ''); return { q: `How many sharps or flats does ${k[0]} major have?`, a: lab(k), o: opt3(H.COF.map(lab), lab(k)), e: `${k[0]} major (and ${k[1]}) has ${lab(k).toLowerCase()}.` }; },
  steps: () => { const a = rint(0, 5), b = rint(a + 1, 6); const st = [0, 2, 4, 5, 7, 9, 11][b] - [0, 2, 4, 5, 7, 9, 11][a]; return { q: `How many frets (semitones) from ${NAT[a]} up to ${NAT[b]}?`, a: String(st), o: opt3(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], String(st)), e: `${NAT[a]} to ${NAT[b]} is ${st} semitones. E to F and B to C are only 1 fret apart.` }; },
  relminor: () => { const k = pick(H.COF); return { q: `What is the relative minor of ${k[0]} major?`, a: k[1], o: opt3(H.COF.map(c => c[1]), k[1]), e: `Go down 3 frets from ${k[0]}: ${k[1]}. They share a key signature.` }; },
  chord: g => { const pool = H.CHORDS.filter(c => c.gr <= Math.max(1, Math.min(g, 3)) && !c.n.includes(' ')); const c = pick(pool); return { q: 'Which chord is this?', a: c.n, o: opt3(pool.map(x => x.n), c.n), e: `That is ${c.n} (${c.t}).`, img: ['ch', c.n] }; },
  interval: g => { const set = g < 4 ? [3, 4, 5, 7, 12] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; const i = pick(set); return { q: `Which interval is ${i} semitones?`, a: H.INTERVALS[i][0], o: opt3(set.map(x => H.INTERVALS[x][0]), H.INTERVALS[i][0]), e: `${i} semitones = ${H.INTERVALS[i][0]}.` }; },
  diatonic: () => { const k = pick(H.COF.slice(0, 7)); const ks = H.keyChords(k[0], 'maj'); const i = rint(0, 6); const R = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']; return { q: `In ${k[0]} major, which chord is ${R[i]}?`, a: ks[i].name, o: opt3(ks.map(x => x.name), ks[i].name), e: `Count up the ${k[0]} major scale to note ${i + 1}: ${ks[i].name}.` }; },
  numchord: () => { const k = pick(['C', 'G', 'D', 'A', 'E', 'F']); const ks = H.keyChords(k, 'maj'); const i = pick([0, 3, 4]); return { q: `In the key of ${k}, which chord is built on note ${i + 1} of the scale?`, a: ks[i].name, o: opt3(ks.map(x => x.name), ks[i].name), e: `Count up the ${k} major scale: note ${i + 1} gives the chord ${ks[i].name}.` }; },
  modes: () => { const M = [['Dorian', 'minor with a raised 6th'], ['Phrygian', 'minor with a flat 2nd'], ['Lydian', 'major with a sharp 4th'], ['Mixolydian', 'major with a flat 7th'], ['Locrian', 'flat 2nd and flat 5th'], ['Aeolian', 'the natural minor'], ['Ionian', 'the major scale']]; const m = pick(M); return { q: `Which mode is ${m[1]}?`, a: m[0], o: opt3(M.map(x => x[0]), m[0]), e: `${m[0]} = ${m[1]}.` }; },
  triadnotes: () => { const r = pick(['C', 'G', 'D', 'A', 'E', 'F']); const ty = pick(H.CTYPES.slice(0, 4)); const ans = H.chordNotes(r, ty).join(' '); return { q: `Which notes make ${r}${ty[1]}?`, a: ans, o: H.CTYPES.slice(0, 4).filter(x => x !== ty).map(x => H.chordNotes(r, x).join(' ')), e: `${ty[0]} = ${ty[4]}.` }; },
  transpose: () => { const k = pick(['C', 'G', 'D', 'A', 'F']); const ks = H.keyChords(k, 'maj'); const up = { C: 'D', G: 'A', D: 'E', A: 'B', F: 'G' }[k]; const ks2 = H.keyChords(up, 'maj'); const i = pick([0, 3, 4, 5]); return { q: `Move ${ks[i].name} up 2 frets. What chord do you get?`, a: ks2[i].name, o: opt3(ks2.map(x => x.name), ks2[i].name), e: `Every chord moves up 2 semitones: ${ks[i].name} becomes ${ks2[i].name}.` }; },
  prod: () => { const all = H.PROD.flatMap(p => p.items); const t = pick(all); return { q: `What is "${t.t}"?`, a: t.k, o: opt3(all.map(x => x.k), t.k), e: t.d }; },
  parts: () => { const t = pick(H.SHARED_PARTS); return { q: `What does the ${t[0].toLowerCase()} do?`, a: t[2], o: opt3(H.SHARED_PARTS.map(x => x[2]), t[2]), e: t[1] }; },
  gtype: () => { const [it, b] = pick(SORTS.gtypes.items); const B = SORTS.gtypes.buckets; return { q: `Which guitar has: ${it}?`, a: B[b], o: B.filter((_, i) => i !== b), e: `${it}: that is the ${B[b].toLowerCase()} guitar.` }; },
  dynamics: (g = 2) => { const D = [['pp', 'Very soft'], ['p', 'Soft'], ['mp', 'Medium soft'], ['mf', 'Medium loud'], ['f', 'Loud'], ['ff', 'Very loud']]; const d = pick(D); return { q: `What does ${d[0]} mean?`, a: d[1], o: opt3(D.map(x => x[1]), d[1]), e: `${d[0]} = ${d[1].toLowerCase()}.` + (g >= 4 ? ' p = piano (soft), f = forte (loud), m = mezzo (medium).' : '') }; },
  tempo: (g = 4) => { if (g < 4) { const S = [['Very slow', 50], ['Slow', 70], ['Walking speed', 92], ['Medium', 112], ['Fast', 138], ['Very fast', 182]]; const a = pick(S), b = pick(S.filter(x => x !== a)); const slow = a[1] < b[1] ? a : b; return { q: `Which is slower: "${a[0]}" or "${b[0]}"?`, a: slow[0], o: [slow === a ? b[0] : a[0], 'They are the same', 'Neither'], e: `${slow[0]} is about ${slow[1]} beats a minute, the other is about ${(slow === a ? b : a)[1]}.` }; }
    const T = [['Largo', 'Very slow'], ['Adagio', 'Slow'], ['Andante', 'Walking speed'], ['Moderato', 'Medium speed'], ['Allegro', 'Fast and lively'], ['Presto', 'Very fast']]; const t = pick(T); return { q: `What does ${t[0]} mean?`, a: t[1], o: opt3(T.map(x => x[1]), t[1]), e: `${t[0]} = ${t[1].toLowerCase()}.` }; },
};
const POOLS = [['note', 'Note names on the staff', 0], ['fret', 'Notes on the fretboard', 0], ['rhythm', 'Note and rest names', 0], ['beats', 'How many beats', 0], ['symbol', 'Music symbols', 0], ['parts', 'Parts of the guitar', 0], ['gtype', 'Electric, acoustic or classical', 0], ['dynamics', 'Loud and soft (dynamics)', 0], ['tempo', 'Speed words', 1], ['chord', 'Chord diagrams', 0], ['steps', 'Tones and semitones', 1], ['keys', 'Key signatures', 1], ['term', 'Italian terms', 4], ['relminor', 'Relative minors', 2], ['numchord', 'Chords by scale number', 2], ['interval', 'Intervals', 3], ['diatonic', 'Chords in a key (Roman numerals)', 3], ['triadnotes', 'Notes in a chord', 4], ['modes', 'Modes', 4], ['transpose', 'Transposing', 4], ['prod', 'Music production', 0]];
function genQ(pool, g) { const f = GEN[pool] || GEN.term; return f(g == null ? 2 : g); }
/* Debut to Grade 3 see no Italian words or dynamics letters (p, mf, f...): they start in Grade 4. */
const ITAL = /dynamic|piano|forte|mezzo|crescendo|decrescendo|diminuendo|staccato|tenuto|fermata|D\.C\.|D\.S\.|fine|coda|segno|simile|arpegg|gliss|vibrato|tremolo|rit|rall|accel|tempo|sforz|sfz|morendo|sul |pizz|armónico|harmonic|rasgue|apoyando|tirando/i;
const okLow = s => !ITAL.test(s.n + ' ' + (s.c || '')) && !/^(pp|p|mp|mf|f|ff|fp|sfz)$/.test(s.g || '');
const QX = { debut: ['note', 'fret', 'rhythm', 'beats', 'symbol', 'parts', 'gtype'], g1: ['note', 'fret', 'rhythm', 'beats', 'symbol', 'keys', 'steps', 'tempo'], g2: ['note', 'fret', 'chord', 'relminor', 'symbol', 'beats', 'steps', 'rhythm', 'numchord'], g3: ['interval', 'keys', 'beats', 'symbol', 'chord', 'relminor', 'diatonic'], g4: ['diatonic', 'triadnotes', 'keys', 'interval', 'term', 'modes'], g5: ['diatonic', 'modes', 'triadnotes', 'interval', 'term', 'keys'], g6: ['diatonic', 'modes', 'interval', 'term', 'transpose', 'triadnotes'], g7: ['diatonic', 'modes', 'interval', 'term', 'transpose', 'triadnotes'], g8: ['diatonic', 'modes', 'interval', 'term', 'transpose', 'symbol'] };
const toItem = q => [q.q, q.a, q.o.join('|'), q.e, q.img && q.img[0] === 'sym1' ? ['symg', q.img[1]] : q.img && q.img[0] === 'rh' ? ['rhg', q.img[1]] : q.img, 'bonus'];
function bonus(gid, lesson, h, n = 4) { H = h; const g = GN.indexOf(gid); const pools = lesson && lesson.studio ? ['prod'] : shuffle(QX[gid] || QX.g1); const out = []; const seen = new Set();
  for (let i = 0; out.length < n && i < 30; i++) { const q = GEN[pools[i % pools.length]](g); if (seen.has(q.q + q.a)) continue; seen.add(q.q + q.a); out.push(toItem(q)); } return out; }
const fromItem = it => Array.isArray(it) ? { q: it[0], a: it[1], o: String(it[2] || '').split('|').filter(Boolean), e: it[3] || '', img: it[4] && (it[4][0] === 'symg' ? ['sym1', it[4][1]] : it[4][0] === 'rhg' ? ['rh', it[4][1]] : it[4]) } : it;

/* ---------- sorting pools (Sort It, Whack-a-Note) ---------- */
const SORTS = {
  gtypes: { t: 'Which guitar?', buckets: ['Electric', 'Acoustic', 'Classical'], min: 0, items: [['Pickups', 0], ['Nylon strings', 2], ['Needs an amp', 0], ['Whammy bar', 0], ['Wide, flat neck', 2], ['Pickup selector switch', 0], ['Tie-on bridge', 2], ['Big hollow body with steel strings', 1], ['Solid body', 0], ['Loud without an amp, steel strings', 1], ['Usually played with fingers, no pick', 2], ['Dreadnought body shape', 1], ['Volume and tone knobs', 0], ['Slotted headstock and nylon strings', 2], ['Strummed round a campfire with steel strings', 1], ['Pickguard and sound hole, steel strings', 1]] },
  notesrests: { t: 'Note or rest?', buckets: ['Note (play)', 'Rest (silence)'], min: 0, items: [['rh:q', 0], ['rh:h', 0], ['rh:w', 0], ['rh:ee', 0], ['rh:dh', 0], ['rh:qr', 1], ['rh:hr', 1], ['rh:wr', 1], ['rh:er', 1], ['rh:e', 0], ['rh:dq', 0], ['rh:sr', 1]] },
  loudsoft: { t: 'Loud or soft?', buckets: ['Loud', 'Soft'], min: 4, items: [['f', 0], ['ff', 0], ['mf', 0], ['p', 1], ['pp', 1], ['mp', 1], ['forte', 0], ['piano', 1], ['fortissimo', 0], ['pianissimo', 1], ['mezzo forte', 0], ['mezzo piano', 1]] },
  fastslow: { t: 'Fast or slow?', buckets: ['Fast', 'Slow'], min: 4, items: [['Allegro', 0], ['Presto', 0], ['Vivace', 0], ['Prestissimo', 0], ['Allegretto', 0], ['Largo', 1], ['Adagio', 1], ['Lento', 1], ['Grave', 1], ['Larghetto', 1]] },
  majmin: { t: 'Major or minor chord?', buckets: ['Major (happy)', 'Minor (sad)'], min: 1, items: [['C', 0], ['G', 0], ['D', 0], ['A', 0], ['E', 0], ['F', 0], ['Am', 1], ['Em', 1], ['Dm', 1], ['Bm', 1], ['F♯m', 1], ['Cm', 1], ['B♭', 0], ['Gm', 1]] },
  sharpflat: { t: 'Sharp key or flat key?', buckets: ['Sharps', 'Flats'], min: 1, items: [['G major', 0], ['D major', 0], ['A major', 0], ['E major', 0], ['B major', 0], ['F major', 1], ['B♭ major', 1], ['E♭ major', 1], ['A♭ major', 1], ['D♭ major', 1], ['E minor', 0], ['B minor', 0], ['D minor', 1], ['G minor', 1], ['C minor', 1], ['F♯ minor', 0]] },
  prodsort: { t: 'Effect or gear?', buckets: ['Effect', 'Gear'], min: 0, items: [['Reverb', 0], ['Delay', 0], ['Chorus', 0], ['Distortion', 0], ['Wah', 0], ['Tremolo', 0], ['Audio interface', 1], ['Microphone', 1], ['Headphones', 1], ['Studio monitors', 1], ['DAW software', 1], ['Guitar cable', 1]] },
  periods: { t: 'Which period?', buckets: ['Renaissance', 'Baroque', 'Classical', 'Romantic', '20th century'], min: 6, items: [['Dowland', 0], ['Luis Milán', 0], ['Narváez', 0], ['J S Bach', 1], ['Gaspar Sanz', 1], ['de Visée', 1], ['Weiss', 1], ['Sor', 2], ['Giuliani', 2], ['Carulli', 2], ['Aguado', 2], ['Tárrega', 3], ['Mertz', 3], ['Coste', 3], ['Villa-Lobos', 4], ['Brouwer', 4], ['Rodrigo', 4], ['Britten', 4]] },
};
const sortPoolFor = g => g <= 0 ? pick(['gtypes', 'notesrests', 'prodsort']) : g <= 2 ? pick(['notesrests', 'majmin', 'sharpflat', 'gtypes']) : g >= 7 ? pick(['periods', 'sharpflat', 'majmin']) : g <= 3 ? pick(['sharpflat', 'majmin', 'prodsort', 'notesrests']) : pick(['sharpflat', 'majmin', 'fastslow', 'prodsort']);
const itemHTML = s => String(s).startsWith('rh:') ? icon(String(s).slice(3)) : `<b>${esc(s)}</b>`;

/* ---------- words for String Snap ---------- */
const WORDS0 = [['STRUM', 'Brush across the strings'], ['FRET', 'Metal strip on the neck'], ['PICK', 'Small plastic thing to play strings'], ['NECK', 'Long part of the guitar with frets'], ['CHORD', 'Three or more notes played together'], ['BRIDGE', 'Holds the strings on the body'], ['TUNER', 'Helps you get each string right'], ['BEAT', 'The steady pulse of music'], ['STAFF', 'Five lines where notes are written'], ['REST', 'A moment of silence'], ['CAPO', 'Clamp that raises the pitch'], ['RIFF', 'A short catchy repeated pattern'], ['AMP', 'Makes an electric guitar loud'], ['TEMPO', 'How fast the music goes'], ['FORTE', 'Loud'], ['PIANO', 'Soft (in music)'], ['TREBLE', 'The clef guitar music uses'], ['STRING', 'Guitars have six of these'], ['RHYTHM', 'The pattern of long and short sounds'], ['MELODY', 'The tune you can sing'], ['HEADSTOCK', 'Top of the guitar with the pegs'], ['PICKUP', 'Magnet that hears an electric string'], ['NYLON', 'What classical strings are made of'], ['TAB', 'Numbers on six lines that show frets']];
function wordsFor(g) { const t = H.TERMS.filter(x => /^[A-Za-z]{3,12}$/.test(x[0])).map(x => [x[0].toUpperCase(), x[2]]); return g < 4 ? WORDS0 : WORDS0.slice(10).concat(t); }

/* ---------- note words for Word Wizard ---------- */
const NWORDS = ['BAG', 'CAB', 'BED', 'FED', 'DAB', 'EGG', 'ADD', 'BEE', 'FEE', 'GAG', 'DAD', 'AGE', 'ACE', 'BEAD', 'FACE', 'CAGE', 'DEAF', 'FADE', 'CAFE', 'EDGE', 'BADGE', 'DECADE', 'CABBAGE', 'BAGGAGE', 'DEFACE', 'ACCEDE', 'FACADE', 'BEEF', 'FEED', 'DEED', 'BABE', 'GAFFE', 'ABBA', 'DEBAG', 'FADED', 'EBB'];

/* ---------- the shared shell ---------- */
const LIST = [
  ['notepop', 'Note Pop', '🎵', 'Reading', 'Tap the letter of the note on the staff. Fast answers build a combo!'],
  ['noterain', 'Note Rain', '🌧️', 'Reading', 'Notes fall from the sky. Tap their letter before they land!'],
  ['wordwiz', 'Word Wizard', '🧙', 'Reading', 'The notes spell a secret word. Read them and pick the word.'],
  ['blaster', 'Note Blaster', '🚀', 'Action', 'Space shooter! Blast the rock with the right answer before it hits your ship.'],
  ['boss', 'Boss Battle', '🥊', 'Action', 'Fight 3 bosses! Right answers are your attacks. Fill the power bar for a super strum.'],
  ['runner', 'Door Dash', '🏃', 'Action', 'Run and switch lanes. Go through the door with the right answer and grab coins.'],
  ['balloons', 'Balloon Pop', '🎈', 'Quiz', 'Pop the balloon with the right answer before it floats away.'],
  ['fretrace', 'Fret Race', '🏁', 'Fretboard', 'Find the note on the fretboard before time runs out.'],
  ['simon', 'Guitar Simon', '🧠', 'Ear', 'Watch and listen, then copy the pattern. It gets longer each time!'],
  ['scaleclimb', 'Scale Climber', '🧗', 'Fretboard', 'Climb the scale: tap each note in order up the neck.'],
  ['chordmatch', 'Chord Memory', '🃏', 'Chords', 'Flip two cards. Match each chord name with its chord box.'],
  ['chordbuild', 'Chord Builder', '🧱', 'Chords', 'Pick the notes that build the chord, then check.'],
  ['chorddetective', 'Chord Detective', '🕵️', 'Ear', 'Listen to the chord. Which chord box made that sound?'],
  ['rhythmtap', 'Rhythm Tap', '🥁', 'Rhythm', 'Listen, then tap the rhythm on the big button or space bar.'],
  ['strumhero', 'Strum Hero', '🎸', 'Rhythm', 'Arrows slide to the line. Tap Down or Up right on time!'],
  ['beatbuild', 'Beat Builder', '🧩', 'Rhythm', 'Fill the bar with notes and rests so it adds up exactly.'],
  ['rhythmmatch', 'Rhythm Match', '👂', 'Rhythm', 'Listen to the rhythm and find the bar that matches.'],
  ['countbeats', 'Beat Count Blitz', '⏱️', 'Rhythm', 'Count the beats in each bar as fast as you can.'],
  ['earduel', 'Ear Duel', '🎧', 'Ear', 'Listen and choose. You have 3 lives!'],
  ['tuneup', 'Tune Up', '🎛️', 'Ear', 'Slide the peg until your string matches the reference.'],
  ['tempo', 'Tempo Detective', '🐢', 'Ear', 'Listen to the click. Is it slow, medium or fast?'],
  ['sounddet', 'Sound Detective', '🔊', 'Studio', 'Listen and work out what changed the sound.'],
  ['spotdiff', 'Spot the Wrong Note', '🔎', 'Ear', 'The music plays one wrong note. Which one was it?'],
  ['quickfire', 'Quick Fire', '⚡', 'Quiz', 'Answer as many as you can in 60 seconds.'],
  ['matchup', 'Match Up', '🔗', 'Theory', 'Tap a word on the left, then its partner on the right.'],
  ['truefalse', 'True or False Rush', '✅', 'Quiz', 'True or false? Answer fast to build a streak!'],
  ['sortit', 'Sort It', '🗃️', 'Theory', 'Drop each card in the right box.'],
  ['whack', 'Whack-a-Note', '🔨', 'Theory', 'Whack only the ones that match the target. Leave the rest!'],
  ['quest', 'Guitar Quest', '🎲', 'Quiz', 'Board game: answer to roll the dice. Stars jump you ahead, snakes slide you back!'],
  ['ladder', 'Rock Star Ladder', '🪜', 'Quiz', 'Climb 10 steps from busker to rock legend. Use your lifelines wisely!'],
  ['snap', 'String Snap', '🪢', 'Theory', 'Guess the hidden word letter by letter. Each wrong guess snaps a string!'],
  ['flappy', 'Flappy Pick', '🐦', 'Action', 'Tap to flap and fly through the gate with the right answer.'],
  ['ninja', 'Note Ninja', '🥷', 'Action', 'Slice the fruit with the right answer. Leave the wrong ones!'],
  ['obby', 'Tower Obby', '🗼', 'Action', 'Jump up the tower on the right platforms before the lava rises.'],
  ['tycoon', 'Band Tycoon', '🏟️', 'Quiz', 'Earn cash with right answers, buy upgrades and build a stadium show.'],
  ['tiles', 'Guitar Tiles', '🎹', 'Rhythm', 'Tap the falling tiles to play a tune. It keeps getting faster!'],
  ['merge', 'Note 2048', '🧮', 'Rhythm', 'Slide and join notes: two the same make a longer note.'],
  ['snake', 'Scale Snake', '🐍', 'Quiz', 'Steer the snake to eat the right answers.'],
];
const META = Object.fromEntries(LIST.map(x => [x[0], { id: x[0], name: x[1], ic: x[2], skill: x[3], how: x[4] }]));
let PZ = { t: 0, since: null }; const NOW = () => (PZ.since ?? performance.now()) - PZ.t;
const REG = {}; let rid = 0;
function card(type, opts = {}, key, label) { const m = META[type] || META.quickfire; const id = 'gm' + (++rid); REG[id] = { type: m.id, opts, key: key || (m.id + '-' + (opts.level ?? '')) };
  return `<div class="game card w" id="${id}"><div class="gm-top"><div class="gm-name"><span class="gm-ic">${m.ic}</span><div>${label ? `<span class="tag o">${esc(label)}</span> ` : ''}<b class="gm-title">${m.name}</b><div class="note">${m.how}</div></div></div><div class="gm-hud"><span class="gm-chip">Score <b data-score>0</b></span><span class="gm-chip" data-extra></span><span class="gm-chip">Best <b data-best>0</b></span><button class="gm-chip gm-help" type="button" data-help aria-label="How to play">❓ How to play</button><button class="gm-chip gm-pause" type="button" data-pause hidden aria-label="Pause game">❚❚ Pause</button></div></div>
  <div class="gm-stage"><div class="gm-intro"><div class="gm-big-ic">${m.ic}</div>${howHTML(m)}<button class="btn gm-go">▶ Play</button></div></div></div>`; }
const bestKey = k => 'gth-game-' + k;
const best = (k, v) => { try { const b = +(localStorage.getItem(bestKey(k)) || 0); if (v != null && v > b) { localStorage.setItem(bestKey(k), v); return [v, true]; } return [b, false]; } catch (e) { return [0, false]; } };
function confetti(el) { const box = document.createElement('div'); box.className = 'gm-confetti'; const C = ['#c9a227', '#f4c20d', '#2bb673', '#3a86ff', '#9b5de5', '#e63946']; for (let i = 0; i < 36; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = pick(C); s.style.animationDelay = Math.random() * .4 + 's'; box.appendChild(s); } el.appendChild(box); setTimeout(() => box.remove(), 2200); }
const float = (el, txt, col) => { const f = document.createElement('div'); f.className = 'gm-float'; f.textContent = txt; f.style.color = col || 'var(--good)'; el.appendChild(f); setTimeout(() => f.remove(), 1000); };

function start(el, onDone) { const R = REG[el.id]; if (!R) return; const m = META[R.type];
  el.querySelector('[data-best]').textContent = best(R.key)[0];
  const go = () => { const ctx = mk(el, R, m, onDone, go); ctx.setScore(0); ctx.setExtra(''); try { G[R.type](ctx); } catch (e) { console.error(e); ctx.stage.innerHTML = '<p class="note">This game could not start here.</p>'; } };
  el.querySelector('.gm-go').onclick = go;
  const hb = el.querySelector('[data-help]'); if (hb) hb.onclick = () => { const st = el.querySelector('.gm-stage'); if (st.querySelector('.gm-howov')) return; const wasPaused = el.classList.contains('gm-paused'); if (el._pause && !wasPaused) el._pause();
    const ov = document.createElement('div'); ov.className = 'gm-pauseov gm-howov'; ov.innerHTML = `<div><div class="gm-big-ic">${m.ic}</div><b>How to play ${esc(m.name)}</b>${howHTML(m)}<button class="btn" type="button" data-ok>👍 Got it</button></div>`; st.appendChild(ov);
    ov.querySelector('[data-ok]').onclick = () => { ov.remove(); if (el._resume && !wasPaused) el._resume(); }; ov.querySelector('[data-ok]').focus(); }; }
function mk(el, R, m, onDone, again) { const stage = el.querySelector('.gm-stage'); const o = R.opts; const lvl = o.level ?? 1; if (!el.closest('[data-names]') || el.closest('[data-names]') === el) el.dataset.names = lvl < 4 ? 'us' : 'both'; const clean = []; let alive = true; let qi = 0;
  if (el._stop) el._stop(); el._stop = () => { alive = false; clean.forEach(f => { try { f(); } catch (e) {} }); };
  PZ = { t: 0, since: null }; el.classList.remove('gm-paused'); const pb = el.querySelector('[data-pause]');
  const pauseOv = () => stage.querySelector('.gm-pauseov');
  const pause = () => { if (!alive || PZ.since != null) return; PZ.since = performance.now(); el.classList.add('gm-paused'); try { const a = H.ac && H.ac(); a && a.suspend(); } catch (e) {}
    const ov = document.createElement('div'); ov.className = 'gm-pauseov'; ov.innerHTML = '<div><div class="gm-big-ic">⏸</div><b>Paused</b><p class="note">Take a break. Press Play to carry on.</p><div class="row" style="justify-content:center"><button class="btn" type="button" data-res>▶ Play</button><button class="btn g" type="button" data-rst>↺ Start again</button></div></div>';
    stage.appendChild(ov); ov.querySelector('[data-res]').onclick = resume; ov.querySelector('[data-rst]').onclick = () => { resume(); again(); }; ov.querySelector('[data-res]').focus(); if (pb) { pb.textContent = '▶ Play'; pb.setAttribute('aria-label', 'Resume game'); } };
  const resume = () => { if (PZ.since == null) return; PZ.t += performance.now() - PZ.since; PZ.since = null; el.classList.remove('gm-paused'); const ov = pauseOv(); ov && ov.remove(); try { const a = H.ac && H.ac(); a && a.resume(); } catch (e) {} if (pb) { pb.textContent = '❚❚ Pause'; pb.setAttribute('aria-label', 'Pause game'); } };
  if (pb) { pb.hidden = false; pb.textContent = '❚❚ Pause'; pb.onclick = () => PZ.since == null ? pause() : resume(); }
  el._pause = pause; el._resume = resume; clean.push(() => { el._pause = el._resume = null; });
  const onVis = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', onVis);
  const onKey = e => { if ((e.key === 'p' || e.key === 'P') && !/INPUT|TEXTAREA/.test((e.target.tagName || ''))) { PZ.since == null ? pause() : resume(); } }; document.addEventListener('keydown', onKey);
  clean.push(() => { document.removeEventListener('visibilitychange', onVis); document.removeEventListener('keydown', onKey); if (PZ.since != null) { PZ = { t: 0, since: null }; el.classList.remove('gm-paused'); try { const a = H.ac && H.ac(); a && a.resume(); } catch (e) {} } if (pb) pb.hidden = true; });
  const qs = shuffle((o.qs || []).map(fromItem).filter(q => q && q.q && q.a && q.o && q.o.length && (!q.img || ['st', 'fb', 'ch', 'sym', 'sym1', 'symg', 'rh', 'rhg', 'url'].includes(q.img[0]))));
  const ctx = { el, stage, o, lvl, R, m, pause, resume, now: NOW, paused: () => PZ.since != null,
    live: () => alive && stage.isConnected,
    setScore: v => { const s = el.querySelector('[data-score]'); if (s) s.textContent = v; },
    setExtra: v => { const s = el.querySelector('[data-extra]'); if (s) s.innerHTML = v; },
    on: (t, ev, fn, opt) => { const w = e => { if (!ctx.live() || PZ.since != null) return; fn(e); }; t.addEventListener(ev, w, opt); clean.push(() => t.removeEventListener(ev, w, opt)); },
    every: (ms, fn) => { const id = setInterval(() => { if (!ctx.live()) return clearInterval(id); if (PZ.since == null) fn(); }, ms); clean.push(() => clearInterval(id)); },
    later: (ms, fn) => { const due = NOW() + ms; const id = setInterval(() => { if (!ctx.live()) return clearInterval(id); if (PZ.since == null && NOW() >= due) { clearInterval(id); fn(); } }, 30); clean.push(() => clearInterval(id)); },
    raf: fn => { const step = t => { if (!ctx.live()) return; if (PZ.since != null) return requestAnimationFrame(step); if (fn(NOW()) !== false) requestAnimationFrame(step); }; requestAnimationFrame(step); },
    timer: (secs, onEnd) => { if (lvl <= 3) secs = Math.round(secs * 1.35); const bar = document.createElement('div'); bar.className = 'gm-timer'; bar.innerHTML = '<div></div>'; stage.prepend(bar); const t0 = NOW(); ctx.raf(() => { const left = Math.max(0, secs - (NOW() - t0) / 1000); bar.firstChild.style.width = (left / secs * 100) + '%'; ctx.setExtra('⏳ <b>' + Math.ceil(left) + '</b>'); if (left <= 0) { onEnd(); return false; } }); },
    Q: (short) => { const ok = q => !short || (String(q.a).length <= short && q.o.every(x => String(x).length <= short));
      for (let tries = 0; tries < 6 && qs.length; tries++) { const q = qs[qi++ % qs.length]; if (ok(q) && (!o.mix || Math.random() > .35)) return { ...q, o: q.o.slice(0, 3) }; }
      if (o.only && qs.length) { const q = qs[qi++ % qs.length]; return { ...q, o: q.o.slice(0, 3) }; } // lesson games: never borrow other topics
      const pools = o.pool ? [o.pool] : (QX[GN[Math.max(0, Math.min(8, lvl))]] || QX.g1); for (let i = 0; i < 12; i++) { const q = genQ(pick(pools), lvl); if (ok(q)) return q; } return genQ('note', lvl); },
    hearts: (n, max = 3) => ctx.setExtra('<b style="color:#e63946">' + '♥'.repeat(Math.max(0, n)) + '</b><span style="opacity:.25">' + '♥'.repeat(Math.max(0, max - n)) + '</span>'),
    finish: (score, stars, line) => { if (!alive) return; alive = false; clean.forEach(f => { try { f(); } catch (e) {} }); score = Math.max(0, Math.round(score)); stars = Math.max(0, Math.min(3, stars));
      const [b, nw] = best(R.key, score); const bb = el.querySelector('[data-best]'); if (bb) bb.textContent = b; H.stopLoop && H.stopLoop();
      stage.innerHTML = `<div class="gm-end"><div class="gm-stars">${'★'.repeat(stars)}<span style="opacity:.2">${'★'.repeat(3 - stars)}</span></div><div class="gm-endmsg">${stars >= 2 ? pick(PRAISE) : pick(TRY)}</div><div class="big" style="font-size:46px">${score}</div><p>${line || ''}${nw && score > 0 ? '<br><b style="color:var(--good)">🏆 New best score!</b>' : ''}</p><button class="btn gm-go">↻ Play again</button></div>`;
      if (stars) { [0, .1, .2].slice(0, stars).forEach((d, i) => H.tone([660, 880, 1320][i], d, .14, .12, 'sine')); if (stars >= 2) confetti(stage); }
      stage.querySelector('.gm-go').onclick = again;
      try { window.GTH && GTH.game && GTH.game(m.name + ' (' + GNAME[Math.max(0, Math.min(8, lvl))] + ')', stars, score, o.assignment); } catch (e) {}
      if (onDone) onDone({ score, stars, type: m.id }); },
  };
  stage.innerHTML = ''; return ctx; }
function init(root, h, onDone) { H = h; root.querySelectorAll('.game').forEach(el => { if (!el.dataset.ready) { el.dataset.ready = 1; start(el, onDone); } }); }
function play(el, type, opts = {}, onDone, h) { if (h) H = h; el.innerHTML = card(type, opts, (type + '-' + (opts.level ?? '')), opts.label); init(el, H, onDone); }
const flash = (n, ok) => { if (!n) return; n.classList.remove('gm-ok', 'gm-no'); void n.offsetWidth; n.classList.add(ok ? 'gm-ok' : 'gm-no'); };
function imgHTML(img) { if (!img) return ''; if (img[0] === 'st') return `<div style="max-width:230px;margin:auto">${H.staffSVG([{ d: H.dia(img[1][0], +img[1][1]), dur: 4 }], { w: 200 })}</div>`;
  if (img[0] === 'fb') { const [s, f] = img[1].split(':').map(Number); return `<div class="fbwrap">${H.fretboard({ frets: img[2], minw: img[2] <= 5 ? 520 : 700, mark: (a, b) => a === s - 1 && b === f ? { l: '?', c: '#c9a227' } : null })}</div>`; }
  if (img[0] === 'ch') { const c = H.getChord(img[1]); return c ? `<div style="max-width:150px;margin:auto">${H.chordSVG(c)}</div>` : ''; }
  if (img[0] === 'sym1' || img[0] === 'sym' || img[0] === 'symg') { const s = H.SYMBOLS.find(x => x.n === String(img[1]).split('|')[0]); return s ? `<div class="symbox" style="width:110px;height:90px;font-size:44px;margin:auto">${s.g}</div>` : ''; }
  if (img[0] === 'rh' || img[0] === 'rhg') return `<div style="max-width:130px;margin:auto">${icon(img[1])}</div>`;
  if (img[0] === 'url' && /^https:\/\//.test(img[1])) return `<img src="${esc(img[1])}" alt="" style="max-width:100%;max-height:220px;display:block;margin:8px auto;border-radius:10px">`; return ''; }
const qHTML = q => `<p class="gm-ask">${esc(q.q)}</p>${imgHTML(q.img)}`;
const optsHTML = (q, cls = 'qopt gm-opts') => { const os = shuffle([q.a, ...q.o.slice(0, 3)]); return `<div class="${cls}">${os.map(x => `<button data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`; };

/* ---------- the games ---------- */
const G = {
  notepop(ctx) { const lo = ctx.o.lo ?? (ctx.lvl <= 0 ? 30 : ctx.lvl <= 1 ? 26 : 24), hi = ctx.o.hi ?? (ctx.lvl <= 0 ? 38 : ctx.lvl <= 2 ? 40 : 44); let score = 0, combo = 0, right = 0, cur;
    ctx.stage.innerHTML = '<div class="gm-staff"></div><div class="gm-combo"></div><div class="gm-btns">' + H.LET.map(l => `<button data-l="${l}">${l}</button>`).join('') + '</div>';
    const next = () => { let d; do d = rint(lo, hi); while (d === cur); cur = d; ctx.stage.querySelector('.gm-staff').innerHTML = H.staffSVG([{ d, dur: 4, hl: 1 }], { w: 200 }); };
    ctx.timer(45, () => ctx.finish(score, score >= 160 ? 3 : score >= 90 ? 2 : score >= 40 ? 1 : 0, `${right} notes named.`));
    ctx.on(ctx.stage.querySelector('.gm-btns'), 'click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l === H.LET[cur % 7]) { combo++; right++; const add = 10 + (combo >= 5 ? 5 : 0); score += add; ding(); H.pluck(H.writtenToMidi(cur) - 12, 0, .4); flash(b, true); float(ctx.stage, '+' + add); next(); } else { combo = 0; buzz(); flash(b, false); } ctx.setScore(score); ctx.stage.querySelector('.gm-combo').textContent = combo >= 10 ? `🔥 Combo x${combo}!` : combo >= 5 ? `Combo x${combo}! +5 bonus` : combo >= 2 ? `Streak ${combo}` : ''; });
    next(); },
  noterain(ctx) { const lo = ctx.o.lo ?? (ctx.lvl <= 0 ? 30 : 26), hi = ctx.o.hi ?? (ctx.lvl <= 0 ? 38 : ctx.lvl <= 2 ? 40 : 44); let score = 0, lives = 3, caught = 0, gap = 2600, last = 0, speed = 38; const drops = [];
    ctx.stage.innerHTML = '<div class="gm-sky"></div><div class="gm-btns">' + H.LET.map(l => `<button data-l="${l}">${l}</button>`).join('') + '</div>'; const sky = ctx.stage.querySelector('.gm-sky'); ctx.hearts(lives);
    const spawn = () => { const d = rint(lo, hi); const n = document.createElement('div'); n.className = 'gm-drop'; n.innerHTML = H.staffSVG([{ d, dur: 4 }], { w: 120 }); n.style.left = rint(2, 70) + '%'; sky.appendChild(n); drops.push({ n, d, y: -90 }); };
    const t0 = NOW(); let prev = t0;
    ctx.raf(t => { const dt = Math.min(.1, (t - prev) / 1000); prev = t; if (t - last > gap) { last = t; spawn(); gap = Math.max(1100, gap - 70); speed = Math.min(95, speed + 1.2); }
      for (let i = drops.length - 1; i >= 0; i--) { const p = drops[i]; p.y += speed * dt; p.n.style.top = p.y + 'px'; if (p.y > sky.clientHeight - 60) { p.n.remove(); drops.splice(i, 1); lives--; buzz(); ctx.hearts(lives); if (lives <= 0) { ctx.finish(score, caught >= 25 ? 3 : caught >= 15 ? 2 : caught >= 6 ? 1 : 0, `You caught ${caught} notes.`); return false; } } }
      if ((t - t0) / 1000 > 90) { ctx.finish(score, 3, `You survived the storm and caught ${caught} notes!`); return false; } });
    ctx.on(ctx.stage.querySelector('.gm-btns'), 'click', e => { const b = e.target.closest('button'); if (!b) return; let bi = -1; drops.forEach((p, i) => { if (H.LET[p.d % 7] === b.dataset.l && (bi < 0 || p.y > drops[bi].y)) bi = i; });
      if (bi >= 0) { const p = drops[bi]; p.n.classList.add('gm-burst'); setTimeout(() => p.n.remove(), 250); drops.splice(bi, 1); caught++; score += 10 + Math.round(speed / 10); ding(); H.pluck(H.writtenToMidi(p.d) - 12, 0, .35); flash(b, true); } else { buzz(); flash(b, false); } ctx.setScore(score); }); },
  wordwiz(ctx) { let score = 0, right = 0, round = 0; const ROUNDS = 8;
    const next = () => { if (round++ >= ROUNDS) return ctx.finish(score, right >= 7 ? 3 : right >= 5 ? 2 : right >= 2 ? 1 : 0, `${right} of ${ROUNDS} secret words found.`);
      const w = pick(NWORDS.filter(x => ctx.lvl <= 0 ? x.length <= 4 : true)); const notes = [...w].map(L => { const idx = H.LET.indexOf(L); const ds = []; for (let d = (ctx.lvl <= 0 ? 29 : 26); d <= (ctx.lvl <= 0 ? 39 : 42); d++) if (d % 7 === idx) ds.push(d); return { d: pick(ds), dur: 1 }; });
      const others = shuffle(NWORDS.filter(x => x !== w && x.length === w.length)).slice(0, 3); while (others.length < 3) others.push(pick(NWORDS.filter(x => x !== w && !others.includes(x))));
      ctx.stage.innerHTML = `<p class="gm-ask">🧙 Read the notes to find the secret word! (Round ${round}/${ROUNDS})</p><div style="max-width:${120 + w.length * 60}px;margin:auto">${H.staffSVG(notes, { sp: 50 })}</div><div class="qopt gm-opts">${shuffle([w, ...others]).map(x => `<button data-v="${x}">${x}</button>`).join('')}</div><p class="gm-fb note"></p>`;
      let done = false; ctx.on(ctx.stage.querySelector('.gm-opts'), 'click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = b.dataset.v === w;
        ctx.stage.querySelectorAll('.gm-opts button').forEach(x => x.classList.add(x.dataset.v === w ? 'ok' : x === b ? 'no' : 'x'));
        if (ok) { right++; score += 25; ding(); notes.forEach((n, i) => H.pluck(H.writtenToMidi(n.d) - 12, i * .25, .35)); } else { buzz(); ctx.stage.querySelector('.gm-fb').textContent = 'The notes spell ' + w + '.'; } ctx.setScore(score); ctx.later(ok ? 1300 : 2000, next); }); };
    next(); },
  /* ---------- action games: easy controls, big buttons, slower for Debut to Grade 3 ---------- */
  blaster(ctx) { const L = ctx.lvl, EZ = L <= 3; let score = 0, lives = EZ ? 4 : 3, wave = 0, combo = 0, speed = L <= 1 ? 9 : EZ ? 7.5 : 5.5; const WAVES = 12, MAXL = lives; ctx.hearts(lives, MAXL);
    ctx.stage.innerHTML = `<div class="gm-q gb-q"></div><div class="gb-space"><div class="gb-stars"></div><div class="gb-field"></div><div class="gb-ship" aria-hidden="true">🚀</div></div><div class="gb-lanes"></div><p class="note" style="text-align:center">Tap the right rock to blast it (or press 1, 2, 3). Don't let the right one hit your ship!</p>`;
    const S = ctx.stage, field = S.querySelector('.gb-field'), ship = S.querySelector('.gb-ship'), qel = S.querySelector('.gb-q'), lanes = S.querySelector('.gb-lanes'); let rocks = [], q = null, t0 = 0, busy = true, n = 3;
    const end = () => ctx.finish(score, lives >= MAXL ? 3 : lives >= 2 ? 2 : lives >= 1 ? 1 : 0, `${wave} waves blasted.`);
    const next = () => { if (lives <= 0 || wave >= WAVES) return end(); wave++; q = ctx.Q(16); const os = shuffle([q.a, ...q.o.slice(0, EZ ? 2 : 3)]); n = os.length; qel.innerHTML = `<span class="tag">Wave ${wave}/${WAVES}</span>` + qHTML(q); field.innerHTML = '';
      rocks = os.map((v, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gb-rock'; b.style.left = ((i + .5) * 100 / n) + '%'; b.innerHTML = `<span>${esc(v)}</span>`; b.onclick = () => shoot(i); field.appendChild(b); return { v, b, dead: false }; });
      lanes.innerHTML = os.map((v, i) => `<button class="btn gb-fire" type="button" data-l="${i}">🔫 ${i + 1}</button>`).join(''); lanes.querySelectorAll('[data-l]').forEach(b => b.onclick = () => shoot(+b.dataset.l)); t0 = NOW(); busy = false; };
    const laser = i => { const x = ((i + .5) * 100 / n) + '%'; ship.style.left = x; const z = document.createElement('div'); z.className = 'gb-laser'; z.style.left = x; S.querySelector('.gb-space').appendChild(z); H.tone(1400, 0, .08, .08, 'square'); H.tone(500, .04, .1, .08, 'sawtooth'); ctx.later(260, () => z.remove()); };
    const shoot = i => { if (busy || PZ.since != null || !ctx.live()) return; const r = rocks[i]; if (!r || r.dead) return; laser(i);
      if (r.v === q.a) { busy = true; r.dead = true; r.b.classList.add('boom'); r.b.innerHTML = '<span>💥</span>'; combo++; const add = 10 + Math.min(10, combo * 2) + Math.max(0, Math.round((speed * 1000 - (NOW() - t0)) / 600)); score += add; ctx.setScore(score); ding(); float(S, (combo >= 3 ? combo + ' in a row! ' : '') + '+' + add);
        rocks.forEach(x => x !== r && x.b.classList.add('fade')); speed = Math.max(EZ ? 5.5 : 4, speed - .2); ctx.later(900, next); }
      else { r.dead = true; r.b.classList.add('miss'); combo = 0; lives--; ctx.hearts(lives, MAXL); buzz(); float(S, 'Not that one!', '#e63946'); if (lives <= 0) { busy = true; ctx.later(900, end); } } };
    ctx.on(document, 'keydown', e => { const k = +e.key; if (k >= 1 && k <= n) { e.preventDefault(); shoot(k - 1); } });
    ctx.raf(() => { if (busy) return; const y = (NOW() - t0) / (speed * 1000); rocks.forEach(r => { if (!r.dead) r.b.style.top = (Math.min(1, y) * 72) + '%'; });
      if (y >= 1) { busy = true; combo = 0; lives--; ctx.hearts(lives, MAXL); buzz(); const r = rocks.find(x => x.v === q.a); r && r.b.classList.add('show'); float(S, 'Crash! It was ' + q.a, '#e63946'); ctx.later(1600, next); } });
    ctx.later(300, next); },

  boss(ctx) { const L = ctx.lvl, EZ = L <= 3; const BOSSES = [['👾', 'Noise Monster', EZ ? 60 : 80], ['🐲', 'Out-of-Tune Dragon', EZ ? 80 : 110], ['🤖', 'Robo Rocker', EZ ? 100 : 140]];
    const turn = L <= 1 ? 18 : EZ ? 15 : 10, HIT = EZ ? 12 : 18; let bi = 0, bhp = 0, bmax = 0, hero = 100, power = 0, score = 0, q = null, busy = true, t0 = 0;
    ctx.stage.innerHTML = `<div class="gf-arena"><div class="gf-side gf-me"><div class="gf-bar"><i data-hhp></i></div><div class="gf-fig" data-hero>🧑‍🎤</div><b>You</b></div><div class="gf-vs">VS</div><div class="gf-side gf-them"><div class="gf-bar boss"><i data-bhp></i></div><div class="gf-fig" data-boss></div><b data-bname></b></div></div>
      <div class="gf-power"><span>⚡ Super strum</span><div><i data-pw></i></div></div><div class="gm-timer gf-turn"><div></div></div><div class="gm-q" data-q></div><div class="gf-moves" data-moves></div><p class="note" style="text-align:center">Pick the right answer to attack. Fill the ⚡ bar for a super move! The boss attacks when the bar runs out or when you get one wrong.</p>`;
    const S = ctx.stage, $q = s => S.querySelector(s), heroEl = $q('[data-hero]'), bossEl = $q('[data-boss]');
    const bars = () => { $q('[data-hhp]').style.width = Math.max(0, hero) + '%'; $q('[data-bhp]').style.width = Math.max(0, bhp / bmax * 100) + '%'; $q('[data-pw]').style.width = power + '%'; S.querySelector('.gf-power').classList.toggle('full', power >= 100); ctx.setExtra(`❤️ <b>${Math.max(0, hero)}</b>`); };
    const anim = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    const finish = win => ctx.finish(score, win ? (hero >= 70 ? 3 : hero >= 35 ? 2 : 1) : (bi > 0 ? 1 : 0), win ? 'You beat all 3 bosses!' : `You beat ${bi} boss${bi === 1 ? '' : 'es'}.`);
    const newBoss = () => { const b = BOSSES[bi]; bmax = bhp = b[2]; bossEl.textContent = b[0]; $q('[data-bname]').textContent = b[1]; anim(bossEl, 'enter'); bars(); };
    const ask = () => { if (hero <= 0) return finish(false); q = ctx.Q(24); const os = shuffle([q.a, ...q.o.slice(0, EZ ? 2 : 3)]); const MV = ['👊 ', '🦶 ', '🎸 ', '🌀 '];
      $q('[data-q]').innerHTML = qHTML(q); $q('[data-moves]').innerHTML = os.map((v, i) => `<button class="btn gf-move" type="button" data-v="${esc(v)}">${MV[i]}${esc(v)}</button>`).join(''); t0 = NOW(); busy = false; };
    const bossHits = (why) => { hero -= HIT; anim(bossEl, 'atk'); anim(heroEl, 'hit'); buzz(); bars(); float(S, why, '#e63946'); };
    ctx.on(S, 'click', e => { const b = e.target.closest('.gf-move'); if (!b || busy) return; busy = true;
      if (b.dataset.v === q.a) { const fast = Math.max(0, 1 - (NOW() - t0) / (turn * 1000)); let dmg = 15 + Math.round(fast * 10); power = Math.min(100, power + 34); let msg = '+' + dmg;
        if (power >= 100) { dmg *= 2; power = 0; msg = '⚡ SUPER STRUM! ' + dmg; try { H.strum([0, 2, 2, 1, 0, 0], 0, 'D', .3); } catch (e) {} anim(S.querySelector('.gf-arena'), 'shake'); }
        bhp -= dmg; score += dmg; ctx.setScore(score); anim(heroEl, 'atk'); anim(bossEl, 'hit'); ding(); bars(); float(S, msg);
        if (bhp <= 0) { score += 50; ctx.setScore(score); bossEl.textContent = '💫'; bi++; float(S, 'Boss beaten! +50'); if (bi >= BOSSES.length) return ctx.later(1200, () => finish(true)); ctx.later(1400, () => { newBoss(); ask(); }); }
        else ctx.later(800, ask); }
      else { b.classList.add('wrong'); const r = [...S.querySelectorAll('.gf-move')].find(x => x.dataset.v === q.a); r && r.classList.add('right'); bossHits('Ouch! Answer: ' + q.a); ctx.later(1500, ask); } });
    ctx.raf(() => { if (busy) return; const left = Math.max(0, 1 - (NOW() - t0) / (turn * 1000)); S.querySelector('.gf-turn div').style.width = (left * 100) + '%'; if (left <= 0) { busy = true; bossHits('Too slow! Boss attacks!'); ctx.later(1200, ask); } });
    newBoss(); ask(); },

  runner(ctx) { const L = ctx.lvl, EZ = L <= 3; let score = 0, lives = EZ ? 4 : 3, gate = 0, lane = 1, combo = 0, speed = L <= 1 ? 8 : EZ ? 7 : 5; const GATES = 12, MAXL = lives; ctx.hearts(lives, MAXL);
    ctx.stage.innerHTML = `<div class="gm-q gr-q"></div><div class="gr-road" tabindex="0" aria-label="Running track. Use left and right arrows to change lane."><div class="gr-lines"></div><div class="gr-gate"></div><div class="gr-coin">🪙</div><div class="gr-me">🏃</div></div><div class="gr-ctl"><button class="btn" type="button" data-mv="-1">◀ Left</button><button class="btn" type="button" data-mv="1">Right ▶</button></div><p class="note" style="text-align:center">Run through the door with the right answer. Move with ◀ ▶, the arrow keys, a swipe, or tap a door.</p>`;
    const S = ctx.stage, road = S.querySelector('.gr-road'), gEl = S.querySelector('.gr-gate'), me = S.querySelector('.gr-me'), coin = S.querySelector('.gr-coin'), qel = S.querySelector('.gr-q'); let q = null, opts = [], t0 = 0, busy = true, coinLane = 0, coinTaken = false;
    const X = i => ((i + .5) * 100 / 3) + '%', XR = i => (6 + (i + .5) * 88 / 3) + '%'; const place = () => { me.style.left = XR(lane); };
    const move = d => { lane = Math.max(0, Math.min(2, lane + d)); place(); };
    const next = () => { if (lives <= 0 || gate >= GATES) return ctx.finish(score, lives >= MAXL ? 3 : lives >= 2 ? 2 : lives >= 1 ? 1 : 0, `${gate} doors run.`); gate++; q = ctx.Q(14); opts = shuffle([q.a, ...q.o.slice(0, 2)]);
      qel.innerHTML = `<span class="tag">Door ${gate}/${GATES}</span>` + qHTML(q); gEl.innerHTML = opts.map((v, i) => `<button type="button" class="gr-door" data-i="${i}" style="left:${X(i)}"><span>${esc(v)}</span></button>`).join(''); gEl.className = 'gr-gate'; coinLane = Math.floor(Math.random() * 3); coin.style.left = XR(coinLane); coin.style.display = ''; coinTaken = false; t0 = NOW(); busy = false; };
    ctx.on(S, 'click', e => { const m = e.target.closest('[data-mv]'); if (m) return move(+m.dataset.mv); const d = e.target.closest('.gr-door'); if (d) { lane = +d.dataset.i; place(); } });
    ctx.on(document, 'keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); move(1); } });
    let sx = null; ctx.on(road, 'touchstart', e => { sx = e.touches[0].clientX; }, { passive: true }); ctx.on(road, 'touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 30) move(dx > 0 ? 1 : -1); sx = null; });
    ctx.raf(() => { if (busy) return; const y = (NOW() - t0) / (speed * 1000); gEl.style.top = (Math.min(1, y) * 74) + '%'; const cy = y * 2; if (!coinTaken) { coin.style.top = (Math.min(1, cy) * 74) + '%'; if (cy >= 1) { coinTaken = true; coin.style.display = 'none'; if (lane === coinLane) { score += 3; ctx.setScore(score); H.tone(1568, 0, .06, .1, 'square'); H.tone(2093, .05, .1, .08, 'square'); float(S, '🪙 +3'); } } }
      if (y >= 1) { busy = true; const pickd = opts[lane];
        if (pickd === q.a) { combo++; const add = 10 + Math.min(10, combo * 2); score += add; ctx.setScore(score); ding(); gEl.classList.add('pass'); float(S, (combo >= 3 ? '🔥 ' + combo + ' in a row! ' : '') + '+' + add); speed = Math.max(EZ ? 5 : 3.8, speed - .2); ctx.later(700, next); }
        else { combo = 0; lives--; ctx.hearts(lives, MAXL); buzz(); me.classList.remove('trip'); void me.offsetWidth; me.classList.add('trip'); gEl.querySelector(`[data-i="${opts.indexOf(q.a)}"]`).classList.add('show'); float(S, 'Bump! It was ' + q.a, '#e63946'); ctx.later(1500, next); } } });
    place(); ctx.later(400, next); },
  balloons(ctx) { let score = 0, lives = 3, round = 0, dur = 8.5; const ROUNDS = 12; ctx.hearts(lives);
    const next = () => { if (lives <= 0 || round >= ROUNDS) return ctx.finish(score, lives === 3 ? 3 : lives >= 2 ? 2 : lives >= 1 ? 1 : (score > 50 ? 1 : 0), `${round} rounds played.`); round++;
      const q = ctx.Q(26); const os = shuffle([q.a, ...q.o.slice(0, 3)]); const C = ['#e63946', '#3a86ff', '#2bb673', '#f4c20d', '#9b5de5'];
      ctx.stage.innerHTML = `<div class="gm-q">${qHTML(q)}</div><div class="gm-air">${os.map((x, i) => `<button class="gm-balloon" data-v="${esc(x)}" style="left:${4 + i * 24}%;background:${C[i]};animation-duration:${dur}s;animation-delay:${i * .25}s"><span>${esc(x)}</span></button>`).join('')}</div>`;
      let done = false; const air = ctx.stage.querySelector('.gm-air'); const t0 = NOW();
      ctx.later(dur * 1000 + 900, () => { if (done) return; done = true; lives--; buzz(); ctx.hearts(lives); float(ctx.stage, 'It got away! ' + q.a, '#e63946'); ctx.later(1500, next); });
      ctx.on(air, 'click', e => { const b = e.target.closest('.gm-balloon'); if (!b || done || b.classList.contains('gone')) return; pop(); b.classList.add('gone');
        if (b.dataset.v === q.a) { done = true; const add = 10 + Math.max(0, Math.round((dur * 1000 - (NOW() - t0)) / 400)); score += add; ding(); float(ctx.stage, '+' + add); dur = Math.max(4.5, dur - .35); ctx.setScore(score); ctx.later(700, next); }
        else { done = true; lives--; buzz(); ctx.hearts(lives); float(ctx.stage, 'Answer: ' + q.a, '#e63946'); ctx.later(1500, next); } }); };
    next(); },
  fretrace(ctx) { const strings = ctx.o.strings || [0, 1, 2, 3, 4, 5], maxF = ctx.o.maxF ?? (ctx.lvl <= 0 ? 3 : ctx.lvl <= 2 ? 5 : 12), notes = ctx.o.notes; let score = 0, target, right = 0;
    const cands = []; strings.forEach(s => { for (let f = 0; f <= maxF; f++) { const n = H.SH[(H.OPEN[s] + f) % 12]; if (!n.includes('♯') && (!notes || notes.includes(n))) cands.push(n); } }); const pool = [...new Set(cands)];
    ctx.stage.innerHTML = `<div class="gm-target">Find <b class="big" style="font-size:52px"></b></div><p class="note" style="text-align:center">String${strings.length > 1 ? 's' : ''} ${strings.map(s => s + 1).join(', ')} · frets 0 to ${maxF}</p><div class="fbwrap gm-fb"></div>`;
    const draw = (hits = []) => { ctx.stage.querySelector('.gm-fb').innerHTML = H.fretboard({ frets: Math.max(5, maxF), minw: maxF <= 5 ? 520 : 760, mark: (s, f) => hits.includes(s + ',' + f) ? { l: '✓', c: '#2bb673' } : null }); };
    const next = () => { let t; do t = pick(pool); while (t === target && pool.length > 1); target = t; ctx.stage.querySelector('.gm-target b').textContent = target; };
    draw(); next(); ctx.timer(45, () => ctx.finish(score, right >= 14 ? 3 : right >= 9 ? 2 : right >= 4 ? 1 : 0, `${right} notes found.`));
    ctx.on(ctx.stage.querySelector('.gm-fb'), 'click', e => { const g = e.target.closest('.note-dot'); if (!g) return; const s = +g.dataset.s, f = +g.dataset.f, m = +g.dataset.m; H.pluck(m, 0, .45); if (!strings.includes(s) || f > maxF) return;
      if (H.SH[m % 12] === target) { score += 10; right++; ding(); float(ctx.stage, '+10'); draw([s + ',' + f]); next(); } else { buzz(); flash(ctx.stage.querySelector('.gm-target'), false); } ctx.setScore(score); }); },
  simon(ctx) { const n = ctx.lvl <= 2 ? 4 : 6; const PADS = [['E', 40, '#e63946'], ['A', 45, '#f4c20d'], ['D', 50, '#2bb673'], ['G', 55, '#3a86ff'], ['B', 59, '#9b5de5'], ['e', 64, '#c9a227']].slice(0, n); let seq = [], pos = 0, busy = true, lives = 2, bestLen = 0;
    ctx.stage.innerHTML = `<p class="gm-ask gm-msg">Watch and listen...</p><div class="gm-pads" style="grid-template-columns:repeat(${n <= 4 ? 2 : 3},1fr)">${PADS.map((p, i) => `<button class="gm-pad2" data-i="${i}" style="background:${p[2]}">${p[0]}</button>`).join('')}</div>`; ctx.hearts(lives, 2);
    const msg = t => ctx.stage.querySelector('.gm-msg').textContent = t; const lite = i => { const b = ctx.stage.querySelector(`[data-i="${i}"]`); b.classList.add('lit'); H.pluck(PADS[i][1], 0, .5); setTimeout(() => b.classList.remove('lit'), 300); };
    const gapMs = () => Math.max(320, 600 - seq.length * 25);
    const show = () => { busy = true; msg('Watch and listen... (' + seq.length + ' notes)'); seq.forEach((i, k) => ctx.later(500 + k * gapMs(), () => lite(i))); ctx.later(600 + seq.length * gapMs(), () => { busy = false; pos = 0; msg('Your turn!'); }); };
    const grow = () => { seq.push(rint(0, n - 1)); show(); };
    ctx.on(ctx.stage.querySelector('.gm-pads'), 'click', e => { const b = e.target.closest('.gm-pad2'); if (!b || busy) return; const i = +b.dataset.i; lite(i);
      if (i === seq[pos]) { pos++; if (pos === seq.length) { bestLen = seq.length; ctx.setScore(bestLen * 10); busy = true; msg(pick(PRAISE)); ctx.later(700, grow); } }
      else { busy = true; buzz(); lives--; ctx.hearts(lives, 2); if (lives <= 0) return ctx.later(500, () => ctx.finish(bestLen * 10, bestLen >= 9 ? 3 : bestLen >= 6 ? 2 : bestLen >= 3 ? 1 : 0, `Longest pattern: ${bestLen} notes.`)); msg('Oops! Watch again.'); ctx.later(900, show); } });
    seq = [rint(0, n - 1), rint(0, n - 1)]; ctx.later(400, show); },
  scaleclimb(ctx) { const SC = H.SCALES; const choose = ctx.o.scale ? SC.find(s => s.n.toLowerCase().includes(ctx.o.scale.toLowerCase())) : null;
    const pool = SC.filter(s => (SYMG[s.gr] ?? 8) <= Math.max(0, ctx.lvl) && s.s.length >= 5 && s.s.length <= 8); const sc = choose || pick(pool.length ? pool : SC.slice(0, 1));
    const roots = { C: 48, G: 43, A: 45, E: 40, D: 50, F: 41 }; const rn = ctx.o.root || (ctx.lvl <= 1 ? pick(['C', 'G', 'A']) : pick(Object.keys(roots))); const r0 = roots[rn] || 48;
    const up = sc.s.map(x => r0 + x).concat(r0 + 12); const path = up.concat(up.slice(0, -1).reverse()); let i = 0, miss = 0; const t0 = NOW(); const hits = [];
    ctx.stage.innerHTML = `<p class="gm-ask">Climb <b>${esc(rn)} ${esc(sc.n)}</b> up and back down!</p><div class="gm-target">Next note: <b class="big" style="font-size:40px"></b> <span class="muted gm-prog"></span></div><div class="fbwrap gm-fb"></div>`;
    const draw = () => { ctx.stage.querySelector('.gm-fb').innerHTML = H.fretboard({ frets: 12, minw: 760, mark: (s, f) => hits.includes(s + ',' + f) ? { l: '✓', c: '#2bb673' } : null }); ctx.stage.querySelector('.gm-target b').textContent = H.SH[path[i] % 12]; ctx.stage.querySelector('.gm-prog').textContent = `${i}/${path.length}`; };
    draw(); ctx.every(500, () => ctx.setExtra('⏱ <b>' + Math.round((NOW() - t0) / 1000) + 's</b>'));
    ctx.on(ctx.stage.querySelector('.gm-fb'), 'click', e => { const g = e.target.closest('.note-dot'); if (!g) return; const m = +g.dataset.m; H.pluck(m, 0, .45);
      if (m === path[i]) { hits.push(g.dataset.s + ',' + g.dataset.f); i++; ctx.setScore(i * 10); if (i >= path.length) { const secs = Math.round((NOW() - t0) / 1000); return ctx.finish(Math.max(50, 800 - secs * 8 - miss * 25), miss <= 1 && secs < 60 ? 3 : miss <= 4 ? 2 : 1, `${rn} ${sc.n} climbed in ${secs}s with ${miss} slip${miss === 1 ? '' : 's'}.`); } draw(); }
      else { miss++; buzz(); flash(ctx.stage.querySelector('.gm-target'), false); if (H.SH[m % 12] === H.SH[path[i] % 12]) float(ctx.stage, 'Right note, wrong octave!', '#c9a227'); } }); },
  chordmatch(ctx) { const chs = shuffle((ctx.o.chords || H.CHORDS.filter(c => c.gr <= Math.max(1, Math.min(ctx.lvl, 3)) && !c.n.includes(' ')).map(c => c.n)).filter(n => H.getChord(n))).slice(0, 6); let open = [], done = 0, moves = 0, lock = false; const t0 = NOW();
    const cards = shuffle(chs.flatMap(n => [{ n, k: 'name' }, { n, k: 'box' }]));
    ctx.stage.innerHTML = `<div class="gm-mem">${cards.map((c, i) => `<button class="gm-card" data-i="${i}" aria-label="Hidden card"><span class="gm-back">🎸</span><span class="gm-face">${c.k === 'name' ? `<b style="font-size:30px;font-family:Fraunces">${esc(c.n).replace('#', '♯').replace('b5', '♭5')}</b>` : H.chordSVG(H.getChord(c.n))}</span></button>`).join('')}</div>`; ctx.setExtra('Moves <b>0</b>');
    ctx.on(ctx.stage.querySelector('.gm-mem'), 'click', e => { const b = e.target.closest('.gm-card'); if (!b || lock || b.classList.contains('up')) return; b.classList.add('up'); open.push(b); H.tone(500, 0, .04, .08, 'sine');
      if (open.length === 2) { moves++; ctx.setExtra('Moves <b>' + moves + '</b>'); const [a, c] = open.map(x => cards[+x.dataset.i]);
        if (a.n === c.n && a.k !== c.k) { open.forEach(x => x.classList.add('done')); open = []; done++; ding(); H.strum(H.chordFrets(H.getChord(a.n)), .1, 'D', .35); ctx.setScore(done * 100); if (done === chs.length) { const sc = Math.max(50, 700 - moves * 20 - Math.round((NOW() - t0) / 1000) * 2); ctx.later(700, () => ctx.finish(sc, moves <= chs.length + 3 ? 3 : moves <= chs.length * 2 ? 2 : 1, `All ${chs.length} chords matched in ${moves} moves.`)); } }
        else { lock = true; ctx.later(900, () => { open.forEach(x => x.classList.remove('up')); open = []; lock = false; }); } } }); },
  chordbuild(ctx) { const roots = ctx.lvl <= 3 ? ['C', 'D', 'E', 'F', 'G', 'A'] : ['C', 'D', 'E', 'F', 'G', 'A', 'B♭', 'E♭']; const types = ctx.lvl <= 3 ? [0, 1] : ctx.lvl <= 4 ? [0, 1, 2, 3] : [0, 1, 2, 3, 9, 10, 11]; const PCN = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];
    let score = 0, round = 0, right = 0; const ROUNDS = 8;
    const next = () => { if (round++ >= ROUNDS) return ctx.finish(score, right >= 7 ? 3 : right >= 5 ? 2 : right >= 2 ? 1 : 0, `${right} of ${ROUNDS} chords built.`);
      const r = pick(roots), t = H.CTYPES[pick(types.filter(i => H.CTYPES[i]))]; const rp = H.rootPc(r); const want = new Set(t[2].map(s => (rp + s) % 12)); const sel = new Set(); let tries = 2;
      ctx.stage.innerHTML = `<p class="gm-ask">🧱 Build <b>${esc(r + t[1])}</b> <span class="muted">(${esc(t[0])}: ${esc(t[4])})</span></p><div class="gm-wheel">${PCN.map((p, i) => `<button data-p="${i}" style="--a:${i * 30}deg">${p}</button>`).join('')}<div class="gm-hub">Pick ${want.size}</div></div><div class="row" style="justify-content:center"><button class="btn gm-check">Check</button></div><p class="gm-fb note" style="text-align:center"></p>`;
      ctx.on(ctx.stage.querySelector('.gm-wheel'), 'click', e => { const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p; sel.has(p) ? sel.delete(p) : sel.add(p); b.classList.toggle('on', sel.has(p)); H.pluck(48 + p, 0, .35); });
      ctx.on(ctx.stage.querySelector('.gm-check'), 'click', () => { const ok = sel.size === want.size && [...sel].every(p => want.has(p));
        if (ok) { right++; score += tries === 2 ? 30 : 15; ding(); [...want].forEach((p, i) => H.pluck(48 + p, i * .15, .35)); ctx.setScore(score); ctx.stage.querySelector('.gm-fb').textContent = pick(PRAISE) + ' ' + H.chordNotes(r, t).join(' '); ctx.later(1200, next); }
        else { tries--; buzz(); if (tries <= 0) { ctx.stage.querySelector('.gm-fb').textContent = 'The notes are ' + H.chordNotes(r, t).join(' '); ctx.stage.querySelectorAll('.gm-wheel button').forEach(b => b.classList.toggle('ans', want.has(+b.dataset.p))); ctx.later(2200, next); } else ctx.stage.querySelector('.gm-fb').textContent = 'Not quite. One more try!'; } }); };
    next(); },
  chorddetective(ctx) { const pool = (ctx.o.chords || H.CHORDS.filter(c => c.gr <= Math.max(1, Math.min(ctx.lvl, 3)) && !c.n.includes(' ')).map(c => c.n)).filter(n => H.getChord(n)); let lives = 3, score = 0, right = 0, round = 0; ctx.hearts(lives);
    const next = () => { if (lives <= 0 || round >= 10) return ctx.finish(score, right >= 9 ? 3 : right >= 6 ? 2 : right >= 3 ? 1 : 0, `${right} chords detected.`); round++;
      const ans = pick(pool); const opts = shuffle([ans, ...shuffle(pool.filter(x => x !== ans)).slice(0, 2)]); const play = () => H.strum(H.chordFrets(H.getChord(ans)), 0, 'D', .4);
      ctx.stage.innerHTML = `<p class="gm-ask">🕵️ Which chord did you hear? (${round}/10)</p><div class="row" style="justify-content:center"><button class="btn gm-play">▶ Hear it again</button></div><div class="gm-choices">${opts.map(n => `<button data-v="${esc(n)}">${H.chordSVG(H.getChord(n))}<b>${esc(n)}</b></button>`).join('')}</div>`;
      ctx.on(ctx.stage.querySelector('.gm-play'), 'click', play); ctx.later(300, play); let done = false;
      ctx.on(ctx.stage.querySelector('.gm-choices'), 'click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = b.dataset.v === ans; ctx.stage.querySelectorAll('.gm-choices button').forEach(x => x.classList.add(x.dataset.v === ans ? 'ok' : x === b ? 'no' : 'x'));
        if (ok) { right++; score += 20; ding(); } else { lives--; buzz(); ctx.hearts(lives); } ctx.setScore(score); ctx.later(ok ? 900 : 1700, next); }); };
    next(); },
  rhythmtap(ctx) { let round = 0, total = 0; const ROUNDS = 5; const bpm = ctx.lvl <= 0 ? 76 : 84; const bt = 60 / bpm;
    const doRound = () => { round++; const r = makeBar(Math.min(ctx.lvl, 3)); let taps = [], listening = false, start = 0;
      ctx.stage.innerHTML = `<div class="gm-round">Round ${round} of ${ROUNDS}</div><div class="gm-rh">${bar(r, { ts: [4, 4], scale: 2.2 })}</div><div class="row" style="justify-content:center"><button class="btn g gm-listen">▶ Listen</button><button class="btn gm-try">🥁 My turn</button></div><button class="gm-tap" disabled>TAP</button><p class="gm-msg note" style="text-align:center"></p>`;
      const msg = ctx.stage.querySelector('.gm-msg'), tap = ctx.stage.querySelector('.gm-tap');
      ctx.on(ctx.stage.querySelector('.gm-listen'), 'click', () => playBar(r, bpm));
      const doTap = () => { if (!listening) return; taps.push(H.ac().currentTime - start); flash(tap, true); H.tone(784, 0, .06, .12, 'square'); };
      ctx.on(tap, 'pointerdown', e => { e.preventDefault(); doTap(); }); ctx.on(document, 'keydown', e => { if (e.code === 'Space' && listening) { e.preventDefault(); doTap(); } });
      ctx.on(ctx.stage.querySelector('.gm-try'), 'click', () => { const a = H.ac(); const t0 = a.currentTime + .15; for (let i = 0; i < 4; i++) H.click(t0 + i * bt, i === 0); start = t0 + 4 * bt; taps = []; tap.disabled = false; msg.textContent = 'Count in: 1, 2, 3, 4... then tap!'; ctx.later(Math.max(0, (start - a.currentTime - .3) * 1000), () => { listening = true; });
        ctx.later((start - a.currentTime + 4 * bt + .5) * 1000, () => { listening = false; tap.disabled = true; const exp = onsets(r, bt); const used = new Set(); let hit = 0; exp.forEach(x => { let bi = -1, bd = .2; taps.forEach((t, i) => { if (!used.has(i) && Math.abs(t - x) < bd) { bd = Math.abs(t - x); bi = i; } }); if (bi >= 0) { used.add(bi); hit++; } }); const extra = taps.length - used.size; const pts = Math.max(0, Math.round((hit / exp.length) * 100) - extra * 15); total += pts; ctx.setScore(total);
          pts >= 80 ? (ding(), confetti(ctx.stage)) : buzz(); msg.innerHTML = `<b>${pts >= 90 ? 'Perfect timing! 🎉' : pts >= 70 ? 'Great!' : pts >= 40 ? 'Nearly! Listen again.' : 'Keep trying!'}</b> ${hit} of ${exp.length} notes on time${extra > 0 ? `, ${extra} extra tap${extra > 1 ? 's' : ''}` : ''}.`;
          const nx = document.createElement('button'); nx.className = 'btn gm-next'; nx.textContent = round < ROUNDS ? 'Next rhythm →' : 'See score'; nx.style.cssText = 'margin:8px auto;display:block'; nx.onclick = () => round < ROUNDS ? doRound() : ctx.finish(total, total >= 420 ? 3 : total >= 300 ? 2 : total >= 150 ? 1 : 0, `Average ${Math.round(total / ROUNDS)}% accuracy.`); ctx.stage.appendChild(nx); }); });
      ctx.setExtra('Round <b>' + round + '/' + ROUNDS + '</b>'); };
    doRound(); },
  strumhero(ctx) { const pat = ctx.o.pat || (ctx.lvl <= 0 ? 'D-D-D-D-' : ctx.lvl <= 2 ? 'DUDUDUDU' : 'D-DU-UDU'), bpm0 = ctx.o.bpm || (ctx.lvl <= 0 ? 70 : 84), ch = ctx.o.ch || pick(['G', 'C', 'Em', 'Am', 'D']), BARS = 4; const fr = H.chordFrets(H.getChord(ch) || H.getChord('Em')); const n = pat.length; const div = n === 16 ? 4 : 2;
    let off = 0; try { off = +localStorage.getItem('gth-strum-off') || 0; } catch (e) {}
    const WIN = ctx.lvl <= 1 ? .24 : .2, PERF = .08;
    const show = pat.split('').map(c => c === 'D' ? '↓' : c === 'U' ? '↑' : c === 'x' ? '✕' : '·').join(' ');
    ctx.stage.innerHTML = `<div class="gm-howto"><p class="gm-ask">🎸 How to play</p><ol><li>Circles slide from right to left.</li><li>When a circle touches the <b style="color:#f4c20d">yellow line</b>, tap the matching button: <b style="color:#c9a227">orange ↓ = Down</b>, <b style="color:#3a86ff">blue ↑ = Up</b>.</li><li>You get 4 clicks to count in first. Watch the line more than your ears.</li></ol><p class="note" style="text-align:center">Pattern: <b>${show}</b> · Chord ${esc(ch)}</p>
      <div class="row" style="justify-content:center"><label>Speed <select class="gm-spd"><option value=".75">Slow</option><option value="1" selected>Normal</option><option value="1.2">Fast</option></select></label><button class="btn gm-go">▶ Start</button></div></div>`;
    ctx.stage.querySelector('.gm-go').onclick = () => { const spd = +ctx.stage.querySelector('.gm-spd').value; run(Math.round(bpm0 * spd)); };
    const run = bpm => { const step = 60 / bpm / div;
    const a = H.ac(); try { a.resume(); } catch (e) {} const lat = Math.min(.3, (a.outputLatency || 0) + (a.baseLatency || 0)); const t0 = a.currentTime + .4 + 4 * 60 / bpm; const notes = []; for (let b = 0; b < BARS; b++) [...pat].forEach((c, i) => { if (c === 'D' || c === 'U' || c === 'x') notes.push({ t: t0 + (b * n + i) * step, d: c === 'U' ? 'U' : 'D', x: c === 'x', hit: 0 }); });
    for (let i = 0; i < 4; i++) H.click(a.currentTime + .4 + i * 60 / bpm, i === 0); for (let b = 0; b < BARS * 4; b++) H.click(t0 + b * 60 / bpm, b % 4 === 0);
    ctx.stage.innerHTML = `<div class="gm-lane"><div class="gm-line"></div></div><div class="gm-judge">Get ready...</div><div class="row" style="justify-content:center;gap:16px"><button class="gm-pad" data-d="D">↓<small>Down</small></button><button class="gm-pad" data-d="U">↑<small>Up</small></button></div>
      <p class="note" style="text-align:center">Chord: ${esc(ch)} · ${bpm} BPM · keys: ↓ ↑ or J K</p><div class="row" style="justify-content:center;font-size:.85rem"><span class="note">Keep getting "Too late"?</span><button class="btn g sm gm-earlier" type="button">My taps are late</button><button class="btn g sm gm-later" type="button">My taps are early</button><span class="note gm-off"></span></div>`;
    const lane = ctx.stage.querySelector('.gm-lane'), judge = ctx.stage.querySelector('.gm-judge'); const HX = 70, SPD = 240; let score = 0, hits = 0, perf = 0, combo = 0;
    const offTxt = () => { const el = ctx.stage.querySelector('.gm-off'); if (el) el.textContent = off ? `Timing fix: ${off > 0 ? '+' : ''}${Math.round(off * 1000)} ms` : ''; }; offTxt();
    const nudge = d => { off = Math.max(-.3, Math.min(.3, +(off + d).toFixed(3))); try { localStorage.setItem('gth-strum-off', off); } catch (e) {} offTxt(); };
    ctx.on(ctx.stage.querySelector('.gm-earlier'), 'click', () => nudge(.03)); ctx.on(ctx.stage.querySelector('.gm-later'), 'click', () => nudge(-.03));
    notes.forEach(nt => { nt.el = document.createElement('div'); nt.el.className = 'gm-note ' + (nt.d === 'U' ? 'up' : 'dn') + (nt.x ? ' mute' : ''); nt.el.textContent = nt.d === 'U' ? '↑' : '↓'; lane.appendChild(nt.el); });
    const say = (t, c) => { judge.textContent = t; judge.style.color = c; flash(judge, true); };
    // "Heard" time: what the player hears and sees right now (audio output delay and personal timing fix removed).
    const heard = () => H.ac().currentTime - lat - off;
    const press = d => { const now = heard(); flash(ctx.stage.querySelector(`[data-d="${d}"]`), true); let bn = null, bd = WIN, any = null, ad = .45;
      notes.forEach(nt => { if (nt.hit) return; const dd = Math.abs(nt.t - now); if (nt.d === d && dd < bd) { bd = dd; bn = nt; } if (dd < ad) { ad = dd; any = nt; } });
      if (bn) { bn.hit = 1; bn.el.classList.add('gone'); hits++; combo++; const p = bd < PERF; if (p) perf++; score += (p ? 100 : 60) + Math.min(combo, 20) * 2; ctx.setScore(score); say(p ? 'PERFECT!' : (now < bn.t ? 'Good (a bit early)' : 'Good (a bit late)'), p ? '#2bb673' : '#3a86ff'); if (bn.x) [0, 1, 2].forEach(k => H.tone(200 + k * 50, k * .006, .03, .08, 'square')); else H.strum(d === 'U' ? fr.map((f, k) => k < 2 ? -1 : f) : fr, 0, d, .3); return; }
      combo = 0;
      if (any && any.d !== d) say(any.d === 'U' ? 'Wrong way: that one is ↑ Up' : 'Wrong way: that one is ↓ Down', '#e63946');
      else if (any) say(now < any.t ? 'Too early, wait for the line' : 'Too late, tap a little sooner', '#e67e22');
      else say('No circle at the line yet', '#999'); };
    ctx.stage.querySelectorAll('.gm-pad').forEach(p => ctx.on(p, 'pointerdown', e => { e.preventDefault(); press(p.dataset.d); }));
    ctx.on(document, 'keydown', e => { if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); press('D'); } if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); press('U'); } });
    const end = notes[notes.length - 1].t + .8;
    ctx.raf(() => { const now = heard(); notes.forEach(nt => { const x = HX + (nt.t - now) * SPD; nt.el.style.left = x + 'px'; nt.el.style.display = x > lane.clientWidth + 40 || x < -60 ? 'none' : ''; if (!nt.hit && now - nt.t > WIN) { nt.hit = 2; combo = 0; nt.el.classList.add('missed'); say('Missed one', '#e63946'); } });
      ctx.setExtra(now < t0 ? 'Get ready <b>' + Math.max(1, Math.ceil((t0 - now) / (60 / bpm))) + '</b>' : 'Combo <b>' + combo + '</b>');
      if (now > end) { const acc = Math.round(hits / notes.length * 100); ctx.finish(score, acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0, `${hits} of ${notes.length} strums hit (${acc}%), ${perf} perfect.`); return false; } }); }; },
  beatbuild(ctx) { const beats = ctx.o.beats || (ctx.lvl >= 5 ? pick([3, 4, 5]) : ctx.lvl >= 3 ? pick([3, 4]) : 4); const keys = RLEVEL(Math.min(ctx.lvl, 3)).filter(k => RH[k].b <= beats); let round = 0, score = 0; const ROUNDS = 5;
    const RULES = [['', () => true], ['Use at least one rest', s => s.some(k => RH[k].rest)], ['Use exactly 3 symbols', s => s.length === 3], [`Use a ${rname('h')}`, s => s.includes('h')], ['Use 4 or more symbols', s => s.length >= 4]];
    const next = () => { if (round++ >= ROUNDS) return ctx.finish(score, score >= 600 ? 3 : score >= 400 ? 2 : score >= 150 ? 1 : 0, `${ROUNDS} bars built.`); const rule = round === 1 ? RULES[0] : pick(RULES.slice(1).filter(r => !r[0].startsWith('Use a ') || keys.includes('h'))); let seq = [];
      ctx.stage.innerHTML = `<p class="gm-ask">🧩 Fill a bar of <b>${beats}</b> beats (${beats}/4)${rule[0] ? `<br><span class="gm-rule">Challenge: ${esc(rule[0])}</span>` : ''}</p><div class="gm-barbox"></div><div class="gm-left"></div><div class="gm-palette">${keys.map(k => `<button data-k="${k}" title="${esc(rname(k))}">${icon(k)}<small>${esc(rname(k))} · ${RH[k].b}</small></button>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn g gm-undo">↶ Undo</button><button class="btn g gm-clear">Clear</button></div><p class="gm-fb note" style="text-align:center"></p>`;
      const left = () => beats - seq.reduce((s, k) => s + RH[k].b, 0); let filled = false;
      const draw = () => { ctx.stage.querySelector('.gm-barbox').innerHTML = seq.length ? bar(seq, { ts: [beats, 4], scale: 2, min: 220 }) : `<div class="gm-empty">Tap the notes below to fill the bar</div>`; ctx.stage.querySelector('.gm-left').innerHTML = `Beats left: <b>${+left().toFixed(2)}</b>`; };
      draw();
      ctx.on(ctx.stage.querySelector('.gm-palette'), 'click', e => { const b = e.target.closest('button'); if (!b || filled) return; const k = b.dataset.k; if (RH[k].b > left() + 1e-6) { buzz(); flash(b, false); ctx.stage.querySelector('.gm-fb').textContent = 'Too long! Only ' + +left().toFixed(2) + ' beat(s) left.'; return; } seq.push(k); H.tone(RH[k].rest ? 200 : 600, 0, .06, .1); draw(); ctx.stage.querySelector('.gm-fb').textContent = '';
        if (left() < 1e-6) { filled = true; const ok = rule[1](seq); const pts = 100 + (ok && rule[0] ? 50 : 0); score += ok ? pts : 60; ctx.setScore(score); ctx.stage.querySelector('.gm-fb').innerHTML = ok ? `<b>${pick(PRAISE)}</b> +${pts}` : `Bar full, but the challenge was: ${esc(rule[0])}. +60`; ding(); const d = playBar(seq, 90, false); ctx.later(Math.max(1400, d * 1000), next); } });
      ctx.on(ctx.stage.querySelector('.gm-undo'), 'click', () => { if (!filled) { seq.pop(); draw(); } }); ctx.on(ctx.stage.querySelector('.gm-clear'), 'click', () => { if (!filled) { seq = []; draw(); } }); ctx.setExtra(`Bar <b>${round}/${ROUNDS}</b>`); };
    next(); },
  rhythmmatch(ctx) { let lives = 3, round = 0, score = 0, right = 0; ctx.hearts(lives); const g = Math.min(ctx.lvl, 3);
    const next = () => { if (lives <= 0 || round >= 8) return ctx.finish(score, right >= 7 ? 3 : right >= 5 ? 2 : right >= 2 ? 1 : 0, `${right} rhythms matched.`); round++;
      const ans = makeBar(g); const key = a => a.join(','); const set = [ans]; let guard = 0; while (set.length < 3 && guard++ < 80) { const b = makeBar(g); if (!set.some(x => key(x) === key(b))) set.push(b); } const opts = shuffle(set);
      ctx.stage.innerHTML = `<p class="gm-ask">👂 Which bar did you hear? (${round}/8)</p><div class="row" style="justify-content:center"><button class="btn gm-play">▶ Play again</button></div><div class="gm-rchoices">${opts.map((s, i) => `<button data-i="${i}">${bar(s, { ts: [4, 4], scale: 1.6 })}</button>`).join('')}</div>`;
      const play = () => playBar(ans, 80); ctx.on(ctx.stage.querySelector('.gm-play'), 'click', play); ctx.later(300, play); let done = false;
      ctx.on(ctx.stage.querySelector('.gm-rchoices'), 'click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = opts[+b.dataset.i] === ans; ctx.stage.querySelectorAll('.gm-rchoices button').forEach((x, i) => x.classList.add(opts[i] === ans ? 'ok' : x === b ? 'no' : 'x'));
        if (ok) { right++; score += 25; ding(); } else { lives--; buzz(); ctx.hearts(lives); } ctx.setScore(score); ctx.later(ok ? 900 : 1800, next); }); };
    next(); },
  countbeats(ctx) { let score = 0, right = 0, streak = 0; const g = Math.min(ctx.lvl, 3);
    ctx.stage.innerHTML = '<div class="gm-q"></div><div class="qopt gm-opts"></div><p class="gm-fb note" style="text-align:center"></p>'; let ans;
    const next = () => { let beats, mode; do { beats = rint(2, 4); mode = ctx.lvl >= 1 && Math.random() < .4 ? 'left' : 'count'; } while (mode === 'left' && beats === 4); const seq = makeBar(g, beats); ans = mode === 'left' ? String(4 - beats) : String(beats);
      ctx.stage.querySelector('.gm-q').innerHTML = `<p class="gm-ask">${mode === 'left' ? 'How many more beats to fill a 4/4 bar?' : 'How many beats in total?'}</p>${bar(seq, { scale: 2 })}`;
      ctx.stage.querySelector('.gm-opts').innerHTML = shuffle([...new Set([ans, String(Math.max(1, +ans - 1)), String(+ans + 1), String(+ans + 2)])]).slice(0, 4).map(x => `<button data-v="${x}">${x}</button>`).join(''); };
    ctx.timer(45, () => ctx.finish(score, right >= 14 ? 3 : right >= 8 ? 2 : right >= 3 ? 1 : 0, `${right} bars counted.`));
    ctx.on(ctx.stage.querySelector('.gm-opts'), 'click', e => { const b = e.target.closest('button'); if (!b) return; const ok = b.dataset.v === ans; flash(b, ok); if (ok) { right++; streak++; score += 10 * (streak >= 5 ? 2 : 1); ding(); ctx.stage.querySelector('.gm-fb').textContent = streak >= 5 ? '🔥 Double points!' : ''; } else { streak = 0; buzz(); ctx.stage.querySelector('.gm-fb').textContent = 'It was ' + ans + '.'; } ctx.setScore(score); ctx.later(ok ? 250 : 900, next); });
    next(); },
  earduel(ctx) { const mode = ctx.o.mode || (ctx.lvl <= 0 ? 'hilo' : ctx.lvl <= 1 ? 'majmin' : ctx.lvl <= 2 ? 'swing' : ctx.lvl <= 3 ? 'interval' : pick(['quality', 'quality7', 'cadence', 'interval'])); let lives = 3, score = 0, right = 0, q;
    const ct = n => H.CTYPES.find(t => t[0] === n);
    const mk = () => { const r = 48 + rint(0, 7);
      if (mode === 'hilo') { const a = 55 + rint(0, 9), b = a + pick([-5, -4, -3, -2, 2, 3, 4, 5]); return { opts: ['Higher', 'Lower'], a: b > a ? 'Higher' : 'Lower', play: () => { H.pluck(a, 0, .5); H.pluck(b, .7, .5); }, ask: 'Is the 2nd note higher or lower?' }; }
      if (mode === 'swing') { const sw = Math.random() < .5; return { opts: ['Straight', 'Swing'], a: sw ? 'Swing' : 'Straight', play: () => { for (let i = 0; i < 8; i++) H.tone(523, (i >> 1) * .55 + (i % 2 ? (sw ? .37 : .275) : 0), .1, .2); }, ask: 'Straight eighths or swing (long-short)?' }; }
      if (mode === 'cadence') { const kc = H.keyChords('C', 'maj'); const C = [['Perfect (V to I)', [4, 0]], ['Plagal (IV to I)', [3, 0]], ['Imperfect (ends on V)', [0, 4]], ['Interrupted (V to vi)', [4, 5]]]; const [lab, pr] = pick(C); return { opts: C.map(x => x[0]), a: lab, play: () => { [0, 3].forEach((c, n) => H.triadPlay(kc[c].m, kc[c].q, n * .7, .3)); pr.forEach((c, n) => H.triadPlay(kc[c].m, kc[c].q, 1.6 + n * .8, .34)); }, ask: 'Which ending (cadence)?' }; }
      if (mode === 'interval') { const set = [3, 4, 5, 7, 12, 2, 9, 10]; const i = pick(set); const opts = shuffle([i, ...shuffle(set.filter(x => x !== i)).slice(0, 3)]).map(x => H.INTERVALS[x][0]); return { opts, a: H.INTERVALS[i][0], play: () => { H.pluck(r + 4, 0, .5); H.pluck(r + 4 + i, .7, .5); }, ask: 'Which interval?' }; }
      const set = (mode === 'majmin' ? [['Major', 'Major (happy)'], ['Minor', 'Minor (sad)']] : mode === 'colour' ? [['Major', 'Major'], ['Minor', 'Minor'], ['Sus4', 'Sus4'], ['Major 7', 'Major 7'], ['Minor 7', 'Minor 7']] : mode === 'quality' ? [['Major', 'Major'], ['Minor', 'Minor'], ['Diminished', 'Diminished'], ['Augmented', 'Augmented']] : [['Major 7', 'Major 7'], ['Dominant 7', 'Dominant 7'], ['Minor 7', 'Minor 7'], ['Diminished 7', 'Diminished 7']]).filter(s => ct(s[0]));
      const [tn, lab] = pick(set); const ty = ct(tn); return { opts: set.map(s => s[1]), a: lab, play: () => { H.pluck(r - 12, 0, .3); ty[2].forEach((s, i) => H.pluck(r + s, .02 * i, .3)); ty[2].forEach((s, i) => H.pluck(r + s, 1 + i * .22, .35)); }, ask: 'What kind of chord?' }; };
    const next = () => { q = mk(); ctx.stage.innerHTML = `<p class="gm-ask">🎧 ${q.ask}</p><div class="row" style="justify-content:center"><button class="btn gm-play">▶ Play sound</button></div><div class="qopt gm-opts">${q.opts.map(x => `<button data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`; ctx.on(ctx.stage.querySelector('.gm-play'), 'click', q.play); ctx.later(250, q.play); let done = false;
      ctx.on(ctx.stage.querySelector('.gm-opts'), 'click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = b.dataset.v === q.a; ctx.stage.querySelectorAll('.gm-opts button').forEach(x => { if (x.dataset.v === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        if (ok) { score += 10; right++; ding(); } else { lives--; buzz(); } ctx.setScore(score); ctx.hearts(lives); ctx.later(ok ? 700 : 1500, () => lives > 0 ? next() : ctx.finish(score, right >= 15 ? 3 : right >= 8 ? 2 : right >= 3 ? 1 : 0, `${right} right before running out of lives.`)); }); };
    ctx.hearts(lives); next(); },
  tuneup(ctx) { let round = 0, score = 0; const ROUNDS = 5; const STR = [[40, 'low E'], [45, 'A'], [50, 'D'], [55, 'G'], [59, 'B'], [64, 'high e']]; const range = ctx.lvl <= 1 ? 80 : 50;
    const f = (m, c = 0) => 440 * Math.pow(2, (m - 69 + c / 100) / 12);
    const next = () => { if (round++ >= ROUNDS) return ctx.finish(score, score >= 400 ? 3 : score >= 250 ? 2 : score >= 100 ? 1 : 0, `Average ${Math.round(score / ROUNDS)} points per string.`);
      const [m, nmz] = pick(STR); const off = (Math.random() < .5 ? -1 : 1) * rint(Math.round(range * .5), range); let mine = 0;
      ctx.stage.innerHTML = `<p class="gm-ask">🎛️ Tune your <b>${nmz}</b> string to match! (${round}/${ROUNDS})</p><div class="row" style="justify-content:center"><button class="btn g gm-ref">▶ Reference</button><button class="btn g gm-mine">▶ My string</button><button class="btn g gm-both">▶ Both together</button></div>
      <div class="gm-peg"><span>Looser (lower)</span><input type="range" min="-100" max="100" value="0" aria-label="Tuning peg"><span>Tighter (higher)</span></div><p class="note" style="text-align:center">Tip: play both together. A wobbly "wah-wah" means not in tune yet. Smooth = in tune!</p><div class="row" style="justify-content:center"><button class="btn gm-lock">✔ Lock it in</button></div><p class="gm-fb" style="text-align:center"></p>`;
      const sl = ctx.stage.querySelector('input'); const now = () => off + mine; ctx.on(sl, 'input', () => { mine = +sl.value; H.tone(f(m, now()), 0, .35, .12, 'sawtooth'); });
      ctx.on(ctx.stage.querySelector('.gm-ref'), 'click', () => H.tone(f(m), 0, 1.3, .14, 'sawtooth')); ctx.on(ctx.stage.querySelector('.gm-mine'), 'click', () => H.tone(f(m, now()), 0, 1.3, .14, 'sawtooth')); ctx.on(ctx.stage.querySelector('.gm-both'), 'click', () => { H.tone(f(m), 0, 2.2, .11, 'sawtooth'); H.tone(f(m, now()), 0, 2.2, .11, 'sawtooth'); });
      let locked = false; ctx.on(ctx.stage.querySelector('.gm-lock'), 'click', () => { if (locked) return; locked = true; const c = Math.round(now()); const pts = Math.max(0, 100 - Math.abs(c) * 2); score += pts; ctx.setScore(score); (Math.abs(c) <= 8 ? ding : buzz)(); ctx.stage.querySelector('.gm-fb').innerHTML = `<b>${Math.abs(c) <= 3 ? 'Perfectly in tune! 🎯' : Math.abs(c) <= 10 ? 'Very close!' : c < 0 ? 'A bit flat (too low).' : 'A bit sharp (too high).'}</b> ${c > 0 ? '+' : ''}${c} cents · +${pts}`; ctx.later(1800, next); }); };
    next(); },
  tempo(ctx) { const set = ctx.lvl <= 0 ? [['Slow', 60], ['Medium', 100], ['Fast', 150]] : ctx.lvl <= 3 ? [['Very slow', 50], ['Slow', 70], ['Walking speed', 92], ['Medium', 112], ['Fast', 138], ['Very fast', 182]] : [['Largo (very slow)', 50], ['Adagio (slow)', 70], ['Andante (walking)', 92], ['Moderato (medium)', 112], ['Allegro (fast)', 138], ['Presto (very fast)', 182]]; let lives = 3, score = 0, right = 0, round = 0; ctx.hearts(lives);
    const next = () => { if (lives <= 0 || round >= 8) return ctx.finish(score, right >= 7 ? 3 : right >= 5 ? 2 : right >= 2 ? 1 : 0, `${right} tempos detected.`); round++;
      const [ans, bpm] = pick(set); const opts = set.length <= 3 ? set.map(s => s[0]) : shuffle([ans, ...shuffle(set.filter(s => s[0] !== ans)).slice(0, 3).map(s => s[0])]); const jit = bpm + rint(-4, 4);
      const play = () => { const a = H.ac(); const t0 = a.currentTime + .1; const bt = 60 / jit; for (let i = 0; i < 8; i++) H.click(t0 + i * bt, i % 4 === 0); };
      ctx.stage.innerHTML = `<p class="gm-ask">🐢 How fast is this? (${round}/8)</p><div class="gm-turtle">🐢 → 🐇</div><div class="row" style="justify-content:center"><button class="btn gm-play">▶ Play again</button></div><div class="qopt gm-opts">${opts.map(x => `<button data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
      ctx.on(ctx.stage.querySelector('.gm-play'), 'click', play); ctx.later(250, play); let done = false;
      ctx.on(ctx.stage.querySelector('.gm-opts'), 'click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = b.dataset.v === ans; ctx.stage.querySelectorAll('.gm-opts button').forEach(x => x.classList.add(x.dataset.v === ans ? 'ok' : x === b ? 'no' : 'x'));
        if (ok) { right++; score += 15; ding(); } else { lives--; buzz(); ctx.hearts(lives); } ctx.setScore(score); float(ctx.stage, '≈ ' + jit + ' BPM', '#3a86ff'); ctx.later(ok ? 1100 : 1800, next); }); };
    next(); },
  sounddet(ctx) { const mode = ctx.o.mode || (ctx.lvl <= 0 ? pick(['basics', 'dynamics']) : ctx.lvl <= 2 ? 'fx' : pick(['fx', 'eq', 'amp']));
    const SETS = { basics: ['High', 'Low', 'Long', 'Short'], dynamics: ['Loud', 'Soft', 'Getting louder', 'Getting softer'], fx: ['Clean', 'Distortion', 'Reverb', 'Delay', 'Tremolo', 'Chorus'], amp: ['Clean', 'Crunch', 'High gain'], eq: ['Bass boost', 'Treble boost', 'Mid scoop'] };
    const set = SETS[mode]; let lives = 3, score = 0, right = 0, round = 0; ctx.hearts(lives);
    const chain = (a, kind) => { const inp = a.createGain(), out = a.createGain(); out.connect(a.destination); const stopAt = a.currentTime + 6;
      const shaper = k => { const ws = a.createWaveShaper(); const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } ws.curve = c; return ws; };
      if (kind === 'Distortion' || kind === 'High gain' || kind === 'Crunch') { const pre = a.createGain(); pre.gain.value = kind === 'Crunch' ? 2 : 6; const ws = shaper(kind === 'Crunch' ? 6 : 120); const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; const post = a.createGain(); post.gain.value = kind === 'Crunch' ? .5 : .22; inp.connect(pre).connect(ws).connect(lp).connect(post).connect(out); }
      else if (kind === 'Reverb') { const cv = a.createConvolver(); const len = Math.floor(a.sampleRate * 2.6); const b = a.createBuffer(2, len, a.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } cv.buffer = b; const wet = a.createGain(); wet.gain.value = 1.1; inp.connect(out); inp.connect(cv).connect(wet).connect(out); }
      else if (kind === 'Delay') { const dl = a.createDelay(1); dl.delayTime.value = .32; const fb = a.createGain(); fb.gain.value = .5; inp.connect(out); inp.connect(dl); dl.connect(fb).connect(dl); dl.connect(out); }
      else if (kind === 'Tremolo') { const g = a.createGain(); const lfo = a.createOscillator(); lfo.frequency.value = 7; const d = a.createGain(); d.gain.value = .5; g.gain.value = .5; lfo.connect(d).connect(g.gain); lfo.start(); lfo.stop(stopAt); inp.connect(g).connect(out); }
      else if (kind === 'Chorus') { const dl = a.createDelay(.1); dl.delayTime.value = .022; const lfo = a.createOscillator(); lfo.frequency.value = 1.6; const d = a.createGain(); d.gain.value = .006; lfo.connect(d).connect(dl.delayTime); lfo.start(); lfo.stop(stopAt); inp.connect(out); inp.connect(dl).connect(out); }
      else if (kind === 'Bass boost' || kind === 'Treble boost' || kind === 'Mid scoop') { const f = a.createBiquadFilter(); f.type = kind === 'Bass boost' ? 'lowshelf' : kind === 'Treble boost' ? 'highshelf' : 'peaking'; f.frequency.value = kind === 'Bass boost' ? 250 : kind === 'Treble boost' ? 2500 : 800; f.gain.value = kind === 'Mid scoop' ? -18 : 16; if (kind === 'Mid scoop') f.Q.value = .8; inp.connect(f).connect(out); }
      else inp.connect(out); return inp; };
    const riff = (dest, vols) => [52, 55, 57, 59, 62, 59, 57, 55].forEach((m, i) => H.pluck(m, i * .28, vols ? vols[i] : .4, 1.6, dest));
    const playIt = ans => { const a = H.ac(); if (!a) return;
      if (mode === 'basics') { if (ans === 'Long') H.tone(440, 0, 2, .16); else if (ans === 'Short') [0, .5, 1].forEach(t => H.tone(440, t, .08, .2)); else [0, .6].forEach(t => H.pluck(ans === 'High' ? 76 : 40, t, .5)); return; }
      if (mode === 'dynamics') { const v = ans.startsWith('Loud') ? Array(8).fill(.75) : ans.startsWith('Soft') ? Array(8).fill(.07) : ans.includes('louder') ? [.04, .08, .14, .22, .32, .44, .58, .75] : [.75, .58, .44, .32, .22, .14, .08, .04]; riff(null, v); return; }
      riff(chain(a, ans)); };
    const next = () => { if (lives <= 0 || round >= 8) return ctx.finish(score, right >= 7 ? 3 : right >= 5 ? 2 : right >= 2 ? 1 : 0, `${right} sounds detected.`); round++;
      const ans = pick(set); const opts = set.length <= 4 ? set : shuffle([ans, ...shuffle(set.filter(x => x !== ans)).slice(0, 3)]);
      ctx.stage.innerHTML = `<p class="gm-ask">🔊 What do you hear? (${round}/8)</p><div class="row" style="justify-content:center"><button class="btn gm-play">▶ Play</button>${mode === 'fx' || mode === 'eq' || mode === 'amp' ? '<button class="btn g gm-clean">▶ Clean (no effect)</button>' : ''}</div><div class="qopt gm-opts">${opts.map(x => `<button data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
      ctx.on(ctx.stage.querySelector('.gm-play'), 'click', () => playIt(ans)); const cl = ctx.stage.querySelector('.gm-clean'); if (cl) ctx.on(cl, 'click', () => riff()); ctx.later(250, () => playIt(ans)); let done = false;
      ctx.on(ctx.stage.querySelector('.gm-opts'), 'click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = b.dataset.v === ans; ctx.stage.querySelectorAll('.gm-opts button').forEach(x => x.classList.add(x.dataset.v === ans ? 'ok' : x === b ? 'no' : 'x'));
        if (ok) { right++; score += 15; ding(); } else { lives--; buzz(); ctx.hearts(lives); } ctx.setScore(score); ctx.later(ok ? 1200 : 2000, next); }); };
    next(); },
  spotdiff(ctx) { let lives = 3, score = 0, right = 0, round = 0; ctx.hearts(lives); const N = ctx.lvl <= 3 ? 4 : 5;
    const next = () => { if (lives <= 0 || round >= 8) return ctx.finish(score, right >= 7 ? 3 : right >= 5 ? 2 : right >= 2 ? 1 : 0, `${right} wrong notes caught.`); round++;
      const notes = []; let d = rint(30, 35); for (let i = 0; i < N; i++) { notes.push({ d, dur: 1, lab: String(i + 1) }); d = Math.max(28, Math.min(40, d + pick([-2, -1, 1, 2, 0]))); }
      const wi = rint(0, N - 1); const wrongD = notes[wi].d + pick([-2, -1, 1, 2]); const playV = () => notes.forEach((n, i) => H.pluck(H.writtenToMidi(i === wi ? wrongD : n.d) - 12, i * .45, .45));
      ctx.stage.innerHTML = `<p class="gm-ask">🔎 One note sounds different from the music. Which one? (${round}/8)</p><div style="max-width:${150 + N * 60}px;margin:auto">${H.staffSVG(notes, { sp: 52 })}</div><div class="row" style="justify-content:center"><button class="btn gm-play">▶ Hear it</button></div><div class="gm-btns" style="grid-template-columns:repeat(${N},1fr);max-width:${N * 80}px">${notes.map((_, i) => `<button data-i="${i}">${i + 1}</button>`).join('')}</div>`;
      ctx.on(ctx.stage.querySelector('.gm-play'), 'click', playV); ctx.later(300, playV); let done = false;
      ctx.on(ctx.stage.querySelector('.gm-btns'), 'click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = +b.dataset.i === wi; flash(b, ok); ctx.stage.querySelectorAll('.gm-btns button')[wi].classList.add('ok');
        if (ok) { right++; score += 20; ding(); } else { lives--; buzz(); ctx.hearts(lives); } ctx.setScore(score); float(ctx.stage, 'It was note ' + (wi + 1), ok ? null : '#e63946'); ctx.later(ok ? 1100 : 1900, next); }); };
    next(); },
  quickfire(ctx) { let score = 0, right = 0, q, streak = 0, busy = false;
    ctx.stage.innerHTML = '<div class="gm-q"></div><div class="qopt gm-opts"></div><p class="gm-fb note"></p>';
    const next = () => { busy = false; q = ctx.Q(); ctx.stage.querySelector('.gm-q').innerHTML = qHTML(q); ctx.stage.querySelector('.gm-opts').innerHTML = shuffle([q.a, ...q.o.slice(0, 3)]).map(x => `<button data-v="${esc(x)}">${esc(x)}</button>`).join(''); };
    ctx.timer(60, () => ctx.finish(score, right >= 15 ? 3 : right >= 9 ? 2 : right >= 4 ? 1 : 0, `${right} correct in 60 seconds.`));
    ctx.on(ctx.stage.querySelector('.gm-opts'), 'click', e => { const b = e.target.closest('button'); if (!b || busy) return; busy = true; const ok = b.dataset.v === q.a;
      if (ok) { streak++; const add = streak >= 5 ? 20 : 10; score += add; right++; ding(); float(ctx.stage, '+' + add); ctx.stage.querySelector('.gm-fb').textContent = streak >= 5 ? '🔥 Streak x' + streak : ''; } else { streak = 0; buzz(); ctx.stage.querySelector('.gm-fb').textContent = 'Answer: ' + q.a; } ctx.setScore(score); flash(b, ok); ctx.later(ok ? 250 : 1000, next); });
    next(); },
  matchup(ctx) { const pool = ctx.o.pool || (ctx.lvl <= 0 ? pick(['parts', 'fingers', 'rhythm']) : ctx.lvl < 4 ? pick(['symbol', 'rhythm', 'parts']) : pick(['term', 'symbol', 'rhythm', 'prod'])); let pairs;
    if (pool === 'fingers') pairs = [['1', 'Index finger'], ['2', 'Middle finger'], ['3', 'Ring finger'], ['4', 'Little finger'], ['p', 'Thumb (classical)'], ['i', 'Index (classical)'], ['m', 'Middle (classical)'], ['a', 'Ring (classical)']];
    else if (pool === 'term') pairs = H.TERMS.map(t => [t[0], t[2]]); else if (pool === 'prod') pairs = H.PROD.flatMap(p => p.items).map(t => [t.t, t.k]);
    else if (pool === 'parts') pairs = H.SHARED_PARTS.map(p => [p[0], p[2]]); else if (pool === 'rhythm') pairs = RLEVEL(Math.min(ctx.lvl, 3)).map(k => ['rh:' + k, rname(k)]);
    else if (pool === 'modes') pairs = [['Dorian', 'Minor with a raised 6th'], ['Phrygian', 'Minor with a flat 2nd'], ['Lydian', 'Major with a sharp 4th'], ['Mixolydian', 'Major with a flat 7th'], ['Locrian', 'Flat 2nd and flat 5th'], ['Aeolian', 'Natural minor']];
    else pairs = H.SYMBOLS.filter(s => (SYMG[s.gr] ?? 8) <= Math.max(2, ctx.lvl)).map(s => [(ctx.lvl < 4 && s.pn) ? s.pn : s.n, s.k]);
    const uniq = []; const seen = new Set(); shuffle(pairs).forEach(p => { if (!seen.has(p[1]) && uniq.length < 5) { seen.add(p[1]); uniq.push(p); } }); pairs = uniq;
    const L = shuffle(pairs.map((p, i) => [p[0], i])), R = shuffle(pairs.map((p, i) => [p[1], i])); let sel = null, done = 0, miss = 0; const t0 = NOW();
    ctx.stage.innerHTML = `<div class="gm-match"><div>${L.map(x => `<button data-side="L" data-i="${x[1]}">${itemHTML(x[0])}</button>`).join('')}</div><div>${R.map(x => `<button data-side="R" data-i="${x[1]}">${esc(x[0])}</button>`).join('')}</div></div>`;
    ctx.every(500, () => ctx.setExtra('⏱ <b>' + Math.round((NOW() - t0) / 1000) + 's</b>'));
    ctx.on(ctx.stage.querySelector('.gm-match'), 'click', e => { const b = e.target.closest('button'); if (!b || b.classList.contains('done')) return;
      if (!sel || sel.dataset.side === b.dataset.side) { ctx.stage.querySelectorAll('.gm-match button.sel').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); H.tone(500, 0, .04, .08, 'sine'); return; }
      if (sel.dataset.i === b.dataset.i) { [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('done'); }); done++; ding(); ctx.setScore(done * 100); if (done === pairs.length) { const secs = Math.round((NOW() - t0) / 1000); ctx.later(500, () => ctx.finish(Math.max(50, 600 - secs * 5 - miss * 40), miss === 0 ? 3 : miss <= 2 ? 2 : 1, `All matched in ${secs} seconds with ${miss} mistake${miss === 1 ? '' : 's'}.`)); } }
      else { miss++; buzz(); flash(b, false); flash(sel, false); sel.classList.remove('sel'); } sel = null; }); },
  truefalse(ctx) { let score = 0, streak = 0, right = 0, cur, busy = false;
    ctx.stage.innerHTML = '<div class="gm-tf"></div><div class="row" style="justify-content:center;gap:16px"><button class="gm-tfb t" data-v="1">✔ True</button><button class="gm-tfb f" data-v="0">✖ False</button></div><p class="gm-fb note" style="text-align:center"></p>';
    const next = () => { busy = false; const q = ctx.Q(); const truth = Math.random() < .5; const shown = truth ? q.a : pick(q.o); cur = { q, truth, shown }; ctx.stage.querySelector('.gm-tf').innerHTML = `${qHTML(q)}<div class="gm-claim">${esc(shown)}</div>`; };
    const answer = v => { if (busy) return; busy = true; const ok = (v === '1') === cur.truth; flash(ctx.stage.querySelector('.gm-claim'), ok); if (ok) { streak++; right++; const add = 10 * (streak >= 8 ? 3 : streak >= 4 ? 2 : 1); score += add; ding(); float(ctx.stage, '+' + add); ctx.stage.querySelector('.gm-fb').textContent = streak >= 4 ? `🔥 Streak ${streak}! x${streak >= 8 ? 3 : 2} points` : ''; } else { streak = 0; buzz(); ctx.stage.querySelector('.gm-fb').textContent = 'Correct answer: ' + cur.q.a; } ctx.setScore(score); ctx.later(ok ? 300 : 1100, next); };
    ctx.timer(45, () => ctx.finish(score, right >= 16 ? 3 : right >= 10 ? 2 : right >= 4 ? 1 : 0, `${right} right answers.`));
    ctx.on(ctx.stage, 'click', e => { const b = e.target.closest('.gm-tfb'); if (b) answer(b.dataset.v); }); ctx.on(document, 'keydown', e => { if (e.key === 'ArrowLeft' || e.key === 't') answer('1'); if (e.key === 'ArrowRight' || e.key === 'f') answer('0'); });
    next(); },
  sortit(ctx) { const P = SORTS[ctx.o.sort] || SORTS[sortPoolFor(ctx.lvl)]; const items = shuffle(P.items).slice(0, 12); let i = 0, score = 0, right = 0, streak = 0; const t0 = NOW();
    ctx.stage.innerHTML = `<p class="gm-ask">🗃️ ${esc(P.t)}</p><div class="gm-sortcard"></div><div class="gm-buckets" style="grid-template-columns:repeat(${Math.min(P.buckets.length, 3)},1fr)">${P.buckets.map((b, k) => `<button data-k="${k}"><span>📥</span>${esc(b)}<em>0</em></button>`).join('')}</div><p class="gm-fb note" style="text-align:center"></p>`;
    const cnt = P.buckets.map(() => 0); const show = () => { ctx.stage.querySelector('.gm-sortcard').innerHTML = `<div class="gm-item">${itemHTML(items[i][0])}</div><div class="muted">${i + 1} / ${items.length}</div>`; };
    ctx.every(500, () => ctx.setExtra('⏱ <b>' + Math.round((NOW() - t0) / 1000) + 's</b>'));
    ctx.on(ctx.stage.querySelector('.gm-buckets'), 'click', e => { const b = e.target.closest('button'); if (!b || i >= items.length) return; const k = +b.dataset.k; const ok = k === items[i][1]; flash(b, ok);
      if (ok) { right++; streak++; score += 10 + (streak >= 3 ? 5 : 0); cnt[k]++; b.querySelector('em').textContent = cnt[k]; ding(); ctx.stage.querySelector('.gm-fb').textContent = ''; } else { streak = 0; buzz(); ctx.stage.querySelector('.gm-fb').textContent = 'That one goes in: ' + P.buckets[items[i][1]]; }
      ctx.setScore(score); i++; if (i >= items.length) { const secs = Math.round((NOW() - t0) / 1000); score += Math.max(0, 60 - secs); ctx.later(500, () => ctx.finish(score, right >= items.length - 1 ? 3 : right >= items.length - 4 ? 2 : 1, `${right} of ${items.length} sorted in ${secs}s.`)); } else show(); });
    show(); },
  whack(ctx) { const P = SORTS[ctx.o.sort] || SORTS[sortPoolFor(ctx.lvl)]; const tk = rint(0, P.buckets.length - 1); let score = 0, hits = 0, misses = 0; const holes = Array(9).fill(null);
    ctx.stage.innerHTML = `<p class="gm-ask">🔨 Whack only: <b class="gm-targetlab">${esc(P.buckets[tk])}</b> <span class="muted">(${esc(P.t)})</span></p><div class="gm-holes">${holes.map((_, i) => `<button class="gm-hole" data-i="${i}"><span class="gm-mole"></span></button>`).join('')}</div>`;
    const hs = [...ctx.stage.querySelectorAll('.gm-hole')]; let speed = 1500;
    ctx.every(650, () => { const free = holes.map((h, i) => h ? -1 : i).filter(i => i >= 0); if (!free.length) return; const i = pick(free); const it = Math.random() < .5 ? pick(P.items.filter(x => x[1] === tk)) : pick(P.items); const tok = [it[0], it[1]]; holes[i] = tok; hs[i].classList.add('up'); hs[i].querySelector('.gm-mole').innerHTML = itemHTML(it[0]); ctx.later(speed, () => { if (holes[i] === tok) { holes[i] = null; hs[i].classList.remove('up'); } }); speed = Math.max(800, speed - 15); });
    ctx.timer(40, () => ctx.finish(score, hits >= 16 && misses <= 2 ? 3 : hits >= 9 ? 2 : hits >= 3 ? 1 : 0, `${hits} good whacks, ${misses} oops.`));
    ctx.on(ctx.stage.querySelector('.gm-holes'), 'click', e => { const b = e.target.closest('.gm-hole'); if (!b) return; const i = +b.dataset.i; const it = holes[i]; if (!it) return; holes[i] = null; b.classList.remove('up'); b.classList.add('whacked'); setTimeout(() => b.classList.remove('whacked'), 250);
      if (it[1] === tk) { hits++; score += 10; pop(); float(ctx.stage, '+10'); } else { misses++; score = Math.max(0, score - 5); buzz(); float(ctx.stage, 'Oops! -5', '#e63946'); } ctx.setScore(score); }); },
  quest(ctx) { const N = 24, STAR = { 4: 3, 11: 2, 17: 2 }, SNAKE = { 8: 3, 14: 4, 21: 3 }; let pos = 0, turns = 0, rightN = 0;
    ctx.stage.innerHTML = `<div class="gm-board"></div><div class="gm-qbox"></div>`; const board = ctx.stage.querySelector('.gm-board');
    const cellAt = i => { const r = Math.floor(i / 6), c = r % 2 ? 5 - (i % 6) : i % 6; return { r: 3 - r, c }; };
    board.innerHTML = Array.from({ length: N }, (_, k) => { const i = k + 1; const p = cellAt(k); return `<div class="gm-cell ${STAR[i] ? 'star' : SNAKE[i] ? 'snake' : ''}" style="grid-row:${p.r + 1};grid-column:${p.c + 1}"><small>${i}</small>${i === N ? '🏆' : STAR[i] ? '⭐' : SNAKE[i] ? '🐍' : ''}</div>`; }).join('') + '<div class="gm-token">🎸</div>';
    const tok = board.querySelector('.gm-token'); const place = () => { if (pos === 0) { tok.style.gridRow = 4; tok.style.gridColumn = 1; tok.style.opacity = .55; return; } const p = cellAt(pos - 1); tok.style.gridRow = p.r + 1; tok.style.gridColumn = p.c + 1; tok.style.opacity = 1; };
    place(); ctx.setExtra('Turns <b>0</b>');
    const ask = () => { if (pos >= N) return ctx.finish(Math.max(100, 1000 - turns * 40), turns <= 10 ? 3 : turns <= 14 ? 2 : 1, `Reached the trophy in ${turns} turns (${rightN} right answers).`); if (turns >= 22) return ctx.finish(pos * 20, 0, `Out of turns at square ${pos}.`);
      const q = ctx.Q(); const box = ctx.stage.querySelector('.gm-qbox'); box.innerHTML = `${qHTML(q)}${optsHTML(q)}<p class="gm-fb note" style="text-align:center"></p>`; let done = false;
      ctx.on(box.querySelector('.gm-opts'), 'click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; turns++; ctx.setExtra('Turns <b>' + turns + '</b>'); const ok = b.dataset.v === q.a; box.querySelectorAll('.gm-opts button').forEach(x => x.classList.add(x.dataset.v === q.a ? 'ok' : x === b ? 'no' : 'x'));
        if (!ok) { buzz(); box.querySelector('.gm-fb').textContent = (q.e ? q.e + ' ' : 'Answer: ' + q.a + '. ') + 'No move this turn.'; return ctx.later(2000, ask); }
        ding(); rightN++; const roll = rint(1, 6); box.querySelector('.gm-fb').innerHTML = `<span class="gm-die">🎲</span> You rolled <b>${roll}</b>!`; let k = 0, landed = false;
        ctx.every(260, () => { if (landed) return; if (k < roll && pos < N) { pos++; k++; place(); H.pluck(52 + pos, 0, .3); ctx.setScore(pos * 10); return; } landed = true;
          if (STAR[pos]) { float(ctx.stage, '⭐ Jump ' + STAR[pos] + '!'); pos = Math.min(N, pos + STAR[pos]); place(); ding(); } else if (SNAKE[pos]) { float(ctx.stage, '🐍 Slide back ' + SNAKE[pos], '#e63946'); pos = Math.max(0, pos - SNAKE[pos]); place(); buzz(); } ctx.setScore(pos * 10); ctx.later(900, ask); }); }); };
    ask(); },
  ladder(ctx) { const PR = ['Busker', 'Garage band', 'Open mic', 'Pub gig', 'Local hero', 'Support act', 'Headliner', 'Festival star', 'Arena tour', 'Rock legend']; let step = 0, fifty = true, band = true;
    const draw = q => { ctx.stage.innerHTML = `<div class="gm-ladwrap"><div class="gm-ladder">${PR.map((p, i) => `<div class="${i === step ? 'on' : i < step ? 'done' : ''}">${i + 1}. ${p}${i === 4 ? ' 🛡️' : ''}</div>`).reverse().join('')}</div><div class="gm-qbox">${qHTML(q)}<div class="qopt gm-opts">${shuffle([q.a, ...q.o.slice(0, 3)]).map(x => `<button data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn g sm gm-50" ${fifty ? '' : 'disabled'}>50:50</button><button class="btn g sm gm-band" ${band ? '' : 'disabled'}>🎸 Ask the band</button><button class="btn g sm gm-walk">Walk away</button></div><p class="gm-fb note" style="text-align:center"></p></div></div>`; };
    const end = (won, msg) => { const safe = won ? step : step >= 5 ? 5 : 0; ctx.finish(safe * 100, safe >= 10 ? 3 : safe >= 6 ? 2 : safe >= 3 ? 1 : 0, msg + (safe ? ` You finished as: ${PR[safe - 1]}.` : '')); };
    const ask = () => { if (step >= 10) return end(true, '🏆 You are a ROCK LEGEND!'); const q = ctx.Q(); draw(q); ctx.setScore(step * 100); ctx.setExtra('Step <b>' + (step + 1) + '/10</b>'); let done = false; const box = ctx.stage.querySelector('.gm-qbox');
      ctx.on(box.querySelector('.gm-50'), 'click', () => { if (!fifty) return; fifty = false; let rm = 0; box.querySelectorAll('.gm-opts button').forEach(b => { if (b.dataset.v !== q.a && rm < 2) { b.disabled = true; b.style.opacity = .25; rm++; } }); box.querySelector('.gm-50').disabled = true; });
      ctx.on(box.querySelector('.gm-band'), 'click', () => { if (!band) return; band = false; const bs = [...box.querySelectorAll('.gm-opts button')]; const pc = bs.map(b => b.dataset.v === q.a ? rint(55, 75) : 0); let left = 100 - pc.reduce((s, x) => s + x, 0); const others = bs.map((b, i) => i).filter(i => !pc[i]); others.forEach((i, n) => { const v = n === others.length - 1 ? left : rint(0, left); pc[i] = v; left -= v; }); bs.forEach((b, i) => b.insertAdjacentHTML('beforeend', ` <small class="muted">${pc[i]}%</small>`)); box.querySelector('.gm-band').disabled = true; });
      ctx.on(box.querySelector('.gm-walk'), 'click', () => { if (done) return; done = true; ctx.finish(step * 100, step >= 8 ? 3 : step >= 5 ? 2 : step >= 2 ? 1 : 0, `You walked away safely as ${step ? PR[step - 1] : 'a fan'}.`); });
      ctx.on(box.querySelector('.gm-opts'), 'click', e => { const b = e.target.closest('button'); if (!b || done || b.disabled) return; done = true; const ok = b.dataset.v === q.a; box.querySelectorAll('.gm-opts button').forEach(x => x.classList.add(x.dataset.v === q.a ? 'ok' : x === b ? 'no' : 'x'));
        if (ok) { step++; ding(); if (step === 5) float(ctx.stage, '🛡️ Safe point reached!'); ctx.later(900, ask); } else { buzz(); box.querySelector('.gm-fb').textContent = q.e || ''; ctx.later(2200, () => end(false, 'Wrong answer! The answer was ' + q.a + '.')); } }); };
    ask(); },
  snap(ctx) { const W = shuffle(wordsFor(ctx.lvl)).slice(0, 5); let wi = 0, score = 0, solved = 0, cur = null;
    ctx.on(ctx.stage, 'click', e => { const b = e.target.closest('.gm-keys button'); if (b && !b.disabled && cur) cur(b.dataset.c); });
    ctx.on(document, 'keydown', e => { if (/^[a-z]$/i.test(e.key) && cur && !e.ctrlKey && !e.metaKey) cur(e.key.toUpperCase()); });
    const word = () => { if (wi >= W.length) { cur = null; return ctx.finish(score, solved >= 5 ? 3 : solved >= 3 ? 2 : solved >= 1 ? 1 : 0, `${solved} of ${W.length} words saved.`); }
      const [w, clue] = W[wi++]; const got = new Set(), used = new Set(); let lives = 6, over = false;
      const draw = () => { ctx.stage.innerHTML = `<p class="gm-ask">🪢 Word ${wi} of ${W.length}. Clue: <b>${esc(clue)}</b></p><div class="gm-strings">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i >= lives ? 'snapped' : ''}"></i>`).join('')}</div><div class="gm-word">${[...w].map(c => c === ' ' ? '<span class="sp"></span>' : `<span>${got.has(c) ? c : ''}</span>`).join('')}</div><div class="gm-keys">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => `<button data-c="${c}" ${got.has(c) || used.has(c) ? 'disabled' : ''} class="${got.has(c) ? 'ok' : used.has(c) ? 'no' : ''}">${c}</button>`).join('')}</div>`; };
      draw(); ctx.hearts(lives, 6);
      cur = c => { if (over || used.has(c) || got.has(c)) return; if (w.includes(c)) { got.add(c); H.pluck(52 + (c.charCodeAt(0) % 12), 0, .4); } else { used.add(c); lives--; H.tone(110, 0, .25, .15, 'sawtooth'); } ctx.hearts(lives, 6); draw();
        const won = [...w].every(x => x === ' ' || got.has(x)); if (won) { over = true; solved++; score += 20 + lives * 10; ctx.setScore(score); ding(); confetti(ctx.stage); float(ctx.stage, 'Saved! +' + (20 + lives * 10)); ctx.later(1300, word); }
        else if (lives <= 0) { over = true; [...w].forEach(x => got.add(x)); draw(); buzz(); float(ctx.stage, 'All strings snapped! It was ' + w, '#e63946'); ctx.later(2000, word); } }; };
    word(); },
};

/* ---------- package plan: [topic game, options] for each package; plus a rotating bonus game ---------- */
const PLAN = {
  debut: [['sortit', { sort: 'gtypes' }], ['truefalse', {}], ['matchup', { pool: 'fingers' }], ['tuneup', {}], ['fretrace', { maxF: 3 }], ['countbeats', {}], ['notepop', { lo: 30, hi: 38 }], ['chordmatch', { chords: ['Em', 'E5', 'A5', 'E', 'A', 'Am'] }], ['chorddetective', { chords: ['A', 'D', 'E', 'Am', 'Em'] }], ['strumhero', { pat: 'D-D-D-D-', bpm: 62, ch: 'Em' }], ['sounddet', { mode: 'dynamics' }], ['simon', {}], ['sounddet', { mode: 'basics' }]],
  g1: [['rhythmtap', {}], ['strumhero', { pat: 'DUDUDUDU', bpm: 66, ch: 'G' }], ['chordmatch', { chords: ['C', 'G', 'D', 'Em', 'Am', 'E'] }], ['chorddetective', { chords: ['Dm', 'A7', 'D7', 'E7', 'C', 'G'] }], ['quickfire', { pool: 'steps' }], ['scaleclimb', { scale: 'Major', root: 'C' }], ['scaleclimb', { scale: 'Minor pentatonic', root: 'A' }], ['simon', {}], ['fretrace', { maxF: 8, notes: ['A', 'C', 'D', 'E', 'G'] }], ['sortit', { sort: 'sharpflat' }], ['noterain', { lo: 24, hi: 31 }], ['snap', {}], ['sounddet', { mode: 'amp' }]],
  g2: [['beatbuild', {}], ['quickfire', { pool: 'relminor' }], ['chordmatch', { chords: ['G7', 'C7', 'B7', 'A7', 'E7', 'D7'] }], ['earduel', { mode: 'colour' }], ['fretrace', { strings: [4, 5], maxF: 12 }], ['strumhero', { pat: 'DDDDDDDD', bpm: 88, ch: 'E5' }], ['tuneup', {}], ['balloons', {}], ['chorddetective', { chords: ['A7', 'D7', 'E7'] }], ['earduel', { mode: 'swing' }], ['simon', {}], ['quest', {}], ['sounddet', { mode: 'fx' }]],
  g3: [['rhythmmatch', {}], ['rhythmtap', {}], ['earduel', { mode: 'interval' }], ['sortit', { sort: 'sharpflat' }], ['earduel', { mode: 'cadence' }], ['fretrace', { strings: [5], maxF: 12 }], ['chordbuild', {}], ['simon', {}], ['ladder', {}], ['scaleclimb', { scale: 'Minor pentatonic' }], ['snap', {}], ['noterain', { lo: 24, hi: 42 }], ['sounddet', { mode: 'eq' }]],
  g4: [['matchup', { pool: 'term' }], ['quickfire', { pool: 'keys' }], ['earduel', { mode: 'quality' }], ['quickfire', { pool: 'diatonic' }], ['chordbuild', {}], ['earduel', { mode: 'cadence' }], ['earduel', { mode: 'quality7' }], ['fretrace', { maxF: 12 }], ['balloons', { pool: 'modes' }], ['tuneup', {}], ['simon', {}], ['strumhero', { pat: 'D-DUD-DUD-DUD-DU', bpm: 70, ch: 'Em7' }], ['quest', {}], ['matchup', { pool: 'prod' }]],
  g5: [['quickfire', { pool: 'keys' }], ['earduel', { mode: 'interval' }], ['beatbuild', { beats: 5 }], ['quickfire', { pool: 'diatonic' }], ['matchup', { pool: 'symbol' }], ['matchup', { pool: 'modes' }], ['chordbuild', {}], ['fretrace', { maxF: 12 }], ['strumhero', { pat: 'DUDUDUDU', bpm: 120, ch: 'E5' }], ['scaleclimb', {}], ['notepop', { lo: 22, hi: 44 }], ['quest', {}], ['sounddet', { mode: 'fx' }]],
  g6: [['spotdiff', {}], ['quickfire', { pool: 'diatonic' }], ['quickfire', { pool: 'keys' }], ['chordbuild', {}], ['earduel', { mode: 'quality' }], ['earduel', { mode: 'cadence' }], ['earduel', { mode: 'quality7' }], ['chordmatch', { chords: ['Am7', 'Cmaj7', 'Dm7', 'G7', 'Bm7b5', 'C9'] }], ['tuneup', {}], ['strumhero', { pat: 'DDDUDUDU', bpm: 90, ch: 'Am' }], ['rhythmtap', {}], ['snap', {}], ['matchup', { pool: 'prod' }]],
  g7: [['ladder', {}], ['simon', {}], ['spotdiff', {}], ['earduel', { mode: 'interval' }], ['rhythmtap', {}], ['tempo', {}], ['scaleclimb', { scale: 'Whole tone' }], ['balloons', { pool: 'modes' }], ['chordmatch', { chords: ['Am9', 'C9', 'E7#9', 'G13', 'Cmaj7', 'Bm7b5'] }], ['earduel', { mode: 'quality7' }], ['fretrace', { maxF: 12 }], ['strumhero', { pat: 'D-DDD-DDD-DDD-DD', bpm: 80, ch: 'E5' }], ['quickfire', { pool: 'prod' }]],
  g8: [['matchup', { pool: 'term' }], ['sortit', { sort: 'periods' }], ['ladder', {}], ['snap', {}], ['rhythmtap', {}], ['earduel', { mode: 'quality7' }], ['whack', { sort: 'periods' }], ['spotdiff', {}], ['chordmatch', { chords: ['Cmaj7', 'Dm7', 'G7', 'Am7', 'Fmaj7', 'Bm7b5'] }], ['notepop', { lo: 22, hi: 44 }], ['tempo', {}], ['sounddet', { mode: 'fx' }], ['matchup', { pool: 'prod' }]],
};
const FUN = ['balloons', 'quest', 'truefalse', 'ladder', 'whack', 'snap', 'wordwiz', 'noterain', 'countbeats', 'tempo'];
function plan(gid, n) { const p = (PLAN[gid] || [])[n - 1]; return p || ['quickfire', {}]; }
/* ---------- new arcade games (Y8 / Roblox style) ---------- */
Object.assign(G, {
  /* Flappy Pick: tap to flap, fly through the gate with the right answer. */
  flappy(ctx) { const EZ = ctx.lvl <= 3, GOAL = 12; let score = 0, lives = EZ ? 4 : 3, done = 0, combo = 0; const MAXL = lives; ctx.hearts(lives, MAXL);
    ctx.stage.innerHTML = `<div class="gm-q fp-q"></div><div class="fp-sky" tabindex="0" aria-label="Tap to flap"><div class="fp-col"></div><div class="fp-bird" aria-hidden="true">🎸</div><div class="fp-ground"></div><div class="fp-tap">Tap to flap!</div></div><p class="note" style="text-align:center">Tap the sky, click, or press Space to flap. Fly through the gate with the right answer.</p>`;
    const S = ctx.stage, sky = S.querySelector('.fp-sky'), bird = S.querySelector('.fp-bird'), col = S.querySelector('.fp-col'), qel = S.querySelector('.fp-q');
    let y = 45, vy = 0, x = 110, q = null, os = [], t0 = NOW(), last = NOW(), busy = true, started = false; const SPD = EZ ? 16 : 23;
    const flap = () => { if (!ctx.live() || PZ.since != null) return; vy = EZ ? -42 : -50; started = true; S.querySelector('.fp-tap').hidden = true; H.tone(700, 0, .05, .06, 'triangle'); };
    const next = () => { if (lives <= 0 || done >= GOAL) return ctx.finish(score, lives >= MAXL ? 3 : lives >= 2 ? 2 : lives >= 1 ? 1 : 0, `${done} gates flown.`); q = ctx.Q(14); os = shuffle([q.a, ...q.o.slice(0, 2)]);
      qel.innerHTML = `<span class="tag">Gate ${done + 1}/${GOAL}</span>` + qHTML(q); col.innerHTML = os.map((v, i) => `<div class="fp-gate" style="top:${4 + i * 31}%"><span>${esc(v)}</span></div>`).join(''); x = 110; busy = false; };
    ctx.on(sky, 'pointerdown', e => { e.preventDefault(); flap(); }); ctx.on(document, 'keydown', e => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); flap(); } });
    ctx.raf(now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (started) { vy += (EZ ? 85 : 110) * dt; y = Math.max(2, Math.min(88, y + vy * dt)); }
      bird.style.top = y + '%'; bird.style.transform = `rotate(${Math.max(-25, Math.min(40, vy))}deg)`;
      if (busy || !started) return; x -= SPD * dt; col.style.left = x + '%';
      if (x < 20 && x > 8) { busy = true; const lane = Math.min(2, Math.floor((y + 4) / 31.5)); const g = col.children[lane]; const ok = os[lane] === q.a; done++;
        if (ok) { combo++; const add = 10 + Math.min(10, combo * 2); score += add; ctx.setScore(score); ding(); g.classList.add('ok'); float(S, '+' + add); }
        else { combo = 0; lives--; ctx.hearts(lives, MAXL); buzz(); g.classList.add('no'); const r = os.indexOf(q.a); col.children[r] && col.children[r].classList.add('ok'); float(S, 'It was ' + q.a, '#e63946'); }
        ctx.later(ok ? 700 : 1500, next); } });
    ctx.later(200, next); },

  /* Note Ninja: slice the right answers as they fly up. */
  ninja(ctx) { const EZ = ctx.lvl <= 3, WAVES = 12; let score = 0, lives = EZ ? 4 : 3, wave = 0, combo = 0; const MAXL = lives; ctx.hearts(lives, MAXL);
    ctx.stage.innerHTML = `<div class="gm-q nj-q"></div><div class="nj-field"></div><p class="note" style="text-align:center">Swipe or tap the fruit with the right answer. Don't slice the wrong ones, and don't let the right one fall!</p>`;
    const S = ctx.stage, field = S.querySelector('.nj-field'), qel = S.querySelector('.nj-q'); let items = [], q = null, last = NOW(), down = false;
    const FR = ['🍉', '🍊', '🍋', '🍎', '🍇', '🍍', '🥝', '🍑'];
    const next = () => { if (lives <= 0 || wave >= WAVES) return ctx.finish(score, lives >= MAXL ? 3 : lives >= 2 ? 2 : lives >= 1 ? 1 : 0, `${wave} waves sliced.`); wave++; q = ctx.Q(12); const os = shuffle([q.a, ...q.o.slice(0, EZ ? 2 : 3)]);
      qel.innerHTML = `<span class="tag">Wave ${wave}/${WAVES}</span>` + qHTML(q); field.innerHTML = '';
      items = os.map((v, i) => { const b = document.createElement('div'); b.className = 'nj-fruit'; b.innerHTML = `<i>${pick(FR)}</i><span>${esc(v)}</span>`; field.appendChild(b);
        const it = { v, b, x: 12 + (i + .5) * 76 / os.length + (Math.random() * 6 - 3), y: 108 + i * 6, vx: (Math.random() - .5) * 10, vy: -(EZ ? 62 : 74) - Math.random() * 8, cut: false, t: NOW() + i * (EZ ? 420 : 300) };
        const hit = () => slice(it); b.addEventListener('pointerdown', e => { e.preventDefault(); hit(); }); b.addEventListener('pointerenter', () => { if (down) hit(); }); return it; }); };
    const slice = it => { if (it.cut || !ctx.live() || PZ.since != null) return; it.cut = true; it.b.classList.add('cut');
      if (it.v === q.a) { combo++; const add = 10 + Math.min(12, combo * 3); score += add; ctx.setScore(score); ding(); float(S, (combo >= 3 ? combo + ' combo! ' : '') + '+' + add); items.forEach(o => { if (o !== it) { o.cut = true; o.b.classList.add('fade'); } }); ctx.later(800, next); }
      else { combo = 0; lives--; ctx.hearts(lives, MAXL); buzz(); it.b.classList.add('bad'); float(S, 'Oops! Wrong fruit', '#e63946'); if (lives <= 0) ctx.later(800, next); } };
    ctx.on(field, 'pointerdown', () => { down = true; }); ctx.on(document, 'pointerup', () => { down = false; });
    ctx.raf(now => { const dt = Math.min(.05, (now - last) / 1000); last = now; let pending = false;
      items.forEach(it => { if (now < it.t) { it.b.style.opacity = 0; pending = true; return; } it.b.style.opacity = it.cut && !it.b.classList.contains('cut') ? .3 : 1; if (!it.cut || it.b.classList.contains('cut')) { it.vy += (EZ ? 38 : 48) * dt; it.x += it.vx * dt; it.y += it.vy * dt; }
        it.b.style.left = it.x + '%'; it.b.style.top = it.y + '%'; if (!it.cut && it.y > 110 && it.vy > 0) { it.cut = true; if (it.v === q.a) { lives--; combo = 0; ctx.hearts(lives, MAXL); buzz(); float(S, 'Missed! It was ' + q.a, '#e63946'); items.forEach(o => o.cut = true); ctx.later(1200, next); } }
        if (!(it.cut && it.y > 110)) pending = true; }); });
    ctx.later(300, next); },

  /* Tower Obby: jump up a tower on the platform with the right answer. Checkpoints every 4 floors. */
  obby(ctx) { const EZ = ctx.lvl <= 3, TOP = 16, TURN = ctx.lvl <= 1 ? 16 : EZ ? 13 : 9; let score = 0, lives = EZ ? 5 : 3, floor = 0, cp = 0; const MAXL = lives; ctx.hearts(lives, MAXL);
    ctx.stage.innerHTML = `<div class="gm-q ob-q"></div><div class="ob-tower"><div class="ob-lava"></div><div class="ob-floor ob-next"></div><div class="ob-floor ob-here"><div class="ob-hero" aria-hidden="true">🧑‍🎤</div></div><div class="ob-info"></div></div><p class="note" style="text-align:center">Tap the platform with the right answer to jump up (or press 1, 2, 3). Wrong platform? It crumbles and you fall back to the last 🚩 checkpoint. Climb before the lava gets you!</p>`;
    const S = ctx.stage, next = S.querySelector('.ob-next'), hero = S.querySelector('.ob-hero'), info = S.querySelector('.ob-info'), lava = S.querySelector('.ob-lava'), qel = S.querySelector('.ob-q'); let q = null, os = [], t0 = 0, busy = true;
    const showInfo = () => info.innerHTML = `<b>Floor ${floor}/${TOP}</b><span>🚩 Checkpoint: ${cp}</span>`;
    const ask = () => { if (lives <= 0) return ctx.finish(score, 0, `You reached floor ${floor}.`); if (floor >= TOP) { score += lives * 20; ctx.setScore(score); return ctx.finish(score, lives >= MAXL - 1 ? 3 : lives >= 2 ? 2 : 1, '🏆 You reached the top of the tower!'); }
      q = ctx.Q(14); os = shuffle([q.a, ...q.o.slice(0, 2)]); qel.innerHTML = `<span class="tag">Floor ${floor + 1}</span>` + qHTML(q);
      next.innerHTML = os.map((v, i) => `<button type="button" class="ob-plat ${(floor + 1) % 4 === 0 ? 'cp' : ''}" data-i="${i}"><span>${esc(v)}</span>${(floor + 1) % 4 === 0 ? '<em>🚩</em>' : ''}</button>`).join('');
      next.querySelectorAll('[data-i]').forEach(b => b.onclick = () => jump(+b.dataset.i)); showInfo(); t0 = NOW(); busy = false; };
    const fall = why => { lives--; ctx.hearts(lives, MAXL); buzz(); hero.classList.add('fall'); float(S, why, '#e63946'); floor = cp; ctx.later(1100, () => { hero.classList.remove('fall'); ask(); }); };
    const jump = i => { if (busy || PZ.since != null) return; busy = true; const b = next.children[i];
      if (os[i] === q.a) { b.classList.add('ok'); hero.style.left = (16.6 + i * 33.3) + '%'; hero.classList.add('jump'); H.tone(520, 0, .07, .1, 'square'); H.tone(780, .07, .1, .1, 'square'); floor++; if (floor % 4 === 0) { cp = floor; float(S, '🚩 Checkpoint!'); }
        const add = 10 + Math.max(0, Math.round((TURN * 1000 - (NOW() - t0)) / 700)); score += add; ctx.setScore(score); ctx.later(650, () => { hero.classList.remove('jump'); ask(); }); }
      else { b.classList.add('no'); const r = os.indexOf(q.a); next.children[r] && next.children[r].classList.add('ok'); fall('It crumbled! It was ' + q.a); } };
    ctx.on(document, 'keydown', e => { const k = +e.key; if (k >= 1 && k <= 3) { e.preventDefault(); jump(k - 1); } });
    ctx.raf(() => { if (busy) { lava.style.height = '6%'; return; } const p = (NOW() - t0) / (TURN * 1000); lava.style.height = (6 + Math.min(1, p) * 40) + '%'; if (p >= 1) { busy = true; fall('The lava got you!'); } });
    ctx.later(300, ask); },

  /* Band Tycoon: answer to earn cash, buy band upgrades that earn by themselves, build a stadium. */
  tycoon(ctx) { const EZ = ctx.lvl <= 3, TIME = EZ ? 150 : 120; let cash = 0, earned = 0, perQ = 10, perS = 0, q = null, streak = 0, won = false;
    const SHOP = [['mic', '🎤', 'Microphone', 30, 's', 1], ['drum', '🥁', 'Drummer', 80, 's', 3], ['amp', '🔊', 'Bigger amp', 120, 'x', 2], ['lights', '💡', 'Stage lights', 250, 's', 8], ['bus', '🚌', 'Tour bus', 500, 's', 20], ['stadium', '🏟️', 'Stadium show', EZ ? 900 : 1200, 'w', 0]];
    const own = new Set();
    ctx.stage.innerHTML = `<div class="ty-top"><div><small>Cash</small><b data-c>$0</b></div><div><small>Every second</small><b data-s>$0</b></div><div><small>Per right answer</small><b data-p>$10</b></div></div><div class="ty-stage" data-st><span class="ty-me">🧑‍🎤</span></div>
      <div class="ty-wrap"><div class="ty-q"><div class="gm-q" data-q></div><div data-o></div></div><div class="ty-shop" data-shop></div></div><p class="note" style="text-align:center">Answer questions to earn cash 💵. Buy upgrades: they earn money for you every second. Buy the 🏟️ Stadium show before time runs out to win!</p>`;
    const S = ctx.stage, $ = s => S.querySelector(s);
    const draw = () => { $('[data-c]').textContent = '$' + Math.floor(cash); $('[data-s]').textContent = '$' + perS; $('[data-p]').textContent = '$' + perQ;
      $('[data-shop]').innerHTML = SHOP.map(([id, ic, nm, cost, k, v]) => `<button type="button" class="ty-item ${own.has(id) ? 'own' : cash >= cost ? 'can' : ''}" data-b="${id}" ${own.has(id) || cash < cost ? 'disabled' : ''}><span>${ic}</span><b>${nm}</b><small>${own.has(id) ? 'Owned ✔' : '$' + cost + (k === 's' ? ' · +$' + v + '/s' : k === 'x' ? ' · ×2 per answer' : ' · WIN!')}</small></button>`).join('');
      $('[data-shop]').querySelectorAll('[data-b]').forEach(b => b.onclick = () => buy(b.dataset.b)); };
    const buy = id => { const it = SHOP.find(x => x[0] === id); if (!it || own.has(id) || cash < it[3]) return; cash -= it[3]; own.add(id); H.tone(990, 0, .08, .12, 'triangle'); H.tone(1320, .08, .1, .12, 'triangle');
      if (it[4] === 's') perS += it[5]; if (it[4] === 'x') perQ *= 2; $('[data-st]').insertAdjacentHTML('beforeend', `<span class="ty-add">${it[1]}</span>`); float(S, it[2] + '!');
      if (it[4] === 'w') { won = true; confetti(S); const left = Math.max(0, TIME - (NOW() - t0) / 1000); ctx.later(900, () => ctx.finish(Math.round(earned + left * 5), left > TIME * .35 ? 3 : left > TIME * .1 ? 2 : 1, `🏟️ Sold-out stadium show with ${Math.round(left)} seconds to spare!`)); } draw(); };
    const ask = () => { q = ctx.Q(16); $('[data-q]').innerHTML = qHTML(q); $('[data-o]').innerHTML = optsHTML(q);
      $('[data-o]').querySelectorAll('button').forEach(b => b.onclick = () => { if (PZ.since != null || won) return; const ok = b.dataset.v === q.a; flash(b, ok);
        if (ok) { streak++; const add = perQ + Math.min(10, streak * 2); cash += add; earned += add; ctx.setScore(Math.round(earned)); ding(); float(S, '+$' + add); } else { streak = 0; buzz(); float(S, 'It was ' + q.a, '#e63946'); }
        draw(); ctx.later(ok ? 350 : 1000, ask); }); };
    const t0 = NOW(); ctx.every(1000, () => { if (won) return; cash += perS; earned += perS; ctx.setScore(Math.round(earned)); draw(); const left = TIME - (NOW() - t0) / 1000; ctx.setExtra('⏳ <b>' + Math.max(0, Math.ceil(left)) + '</b>'); if (left <= 0) { won = true; ctx.finish(Math.round(earned), own.size >= 4 ? 1 : 0, `You owned ${own.size} of ${SHOP.length} upgrades. Buy the stadium faster next time!`); } });
    draw(); ask(); },

  /* Guitar Tiles: tap the tiles before they reach the bottom. Each tile plays a note. */
  tiles(ctx) { const EZ = ctx.lvl <= 3; let score = 0, lives = 3, speed = EZ ? 26 : 34, last = NOW(), spawnAt = NOW() + 600, mi = 0; ctx.hearts(lives, 3);
    const MEL = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62, 60, 55, 57, 59, 60, 62, 64, 67, 72];
    ctx.stage.innerHTML = `<div class="tl-board">${[0, 1, 2, 3].map(i => `<div class="tl-lane" data-l="${i}"><span class="tl-key">${'DFJK'[i]}</span></div>`).join('')}<div class="tl-line"></div></div><p class="note" style="text-align:center">Tap each dark tile before it falls off the bottom. Don't tap an empty lane! Keys: D F J K. It gets faster...</p>`;
    const S = ctx.stage, lanes = [...S.querySelectorAll('.tl-lane')]; let tiles = [];
    const lose = (msg) => { lives--; ctx.hearts(lives, 3); buzz(); float(S, msg, '#e63946'); if (lives <= 0) ctx.later(400, () => ctx.finish(score, score >= 60 ? 3 : score >= 35 ? 2 : score >= 15 ? 1 : 0, `${score} tiles played.`)); };
    const hit = l => { if (!ctx.live() || PZ.since != null || lives <= 0) return; const t = tiles.filter(x => x.l === l && !x.hit && x.y > -18).sort((a, b) => b.y - a.y)[0];
      if (!t) { lanes[l].classList.add('miss'); ctx.later(200, () => lanes[l].classList.remove('miss')); return lose('Empty lane!'); }
      t.hit = true; t.el.classList.add('hit'); H.pluck(t.n, 0, .5, 1); score++; ctx.setScore(score); if (score % 10 === 0) { speed += 4; float(S, 'Faster! 🔥'); } };
    lanes.forEach((ln, i) => ctx.on(ln, 'pointerdown', e => { e.preventDefault(); hit(i); }));
    ctx.on(document, 'keydown', e => { const i = 'dfjk'.indexOf((e.key || '').toLowerCase()); if (i >= 0) { e.preventDefault(); hit(i); } });
    ctx.raf(now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (lives <= 0) return false;
      if (now >= spawnAt) { const l = Math.floor(Math.random() * 4); const el = document.createElement('div'); el.className = 'tl-tile'; lanes[l].appendChild(el); tiles.push({ l, y: -25, el, hit: false, n: MEL[mi++ % MEL.length] }); spawnAt = now + Math.max(260, 26000 / speed / 1.6); }
      tiles.forEach(t => { t.y += speed * dt * (t.hit ? 1.4 : 1); t.el.style.top = t.y + '%'; if (!t.hit && t.y > 100) { t.hit = true; t.el.classList.add('gone'); lose('Missed a tile!'); } });
      tiles = tiles.filter(t => { if (t.y > 125) { t.el.remove(); return false; } return true; }); }); },

  /* Note 2048: slide and merge note values. Two the same make the next longer note. */
  merge(ctx) { const EZ = ctx.lvl <= 3; const V = ['s', 'e', 'q', 'h', 'w', 'ww']; const B = [.25, .5, 1, 2, 4, 8]; const GOAL = EZ ? 4 : 5; let g = Array(16).fill(-1), score = 0, bestV = 0, over = false;
    ctx.stage.innerHTML = `<div class="mg-goal">Goal: make a <b>${GOAL === 4 ? nm('whole note', 'semibreve') + ' (4 beats)' : 'two bars of 4 beats (8 beats)'}</b></div><div class="mg-grid" tabindex="0" aria-label="Note grid. Use arrow keys or swipe."></div><div class="mg-pad"><button data-d="u">▲</button><div><button data-d="l">◀</button><button data-d="d">▼</button><button data-d="r">▶</button></div></div><p class="note" style="text-align:center">Swipe, use the arrow keys or the buttons to slide all the notes. Two of the same note join into a longer one: two ${nm('eighth notes', 'quavers')} make a ${nm('quarter note', 'crotchet')}!</p>`;
    const S = ctx.stage, grid = S.querySelector('.mg-grid');
    const pic = v => v === 5 ? `<div class="mg-ww">${icon('w')}${icon('w')}</div>` : icon(V[v]);
    const draw = (nw = -1) => { grid.innerHTML = g.map((v, i) => `<div class="mg-cell ${v >= 0 ? 'v' + v : ''} ${i === nw ? 'new' : ''}">${v >= 0 ? pic(v) + `<small>${B[v]} beat${B[v] === 1 ? '' : 's'}</small>` : ''}</div>`).join(''); };
    const add = () => { const e = g.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0); if (!e.length) return -1; const i = pick(e); g[i] = Math.random() < (EZ ? .85 : .75) ? 0 : 1; return i; };
    const line = idx => { const vals = idx.map(i => g[i]).filter(v => v >= 0); const out = []; let gain = 0; for (let i = 0; i < vals.length; i++) { if (vals[i] === vals[i + 1] && vals[i] < 5) { out.push(vals[i] + 1); gain += B[vals[i] + 1] * 8; bestV = Math.max(bestV, vals[i] + 1); i++; } else out.push(vals[i]); } while (out.length < 4) out.push(-1); return [out, gain]; };
    const move = d => { if (over || PZ.since != null || !ctx.live()) return; let moved = false, gain = 0;
      for (let k = 0; k < 4; k++) { const idx = [0, 1, 2, 3].map(j => d === 'l' ? k * 4 + j : d === 'r' ? k * 4 + 3 - j : d === 'u' ? j * 4 + k : (3 - j) * 4 + k); const [out, gn] = line(idx); gain += gn; idx.forEach((i, j) => { if (g[i] !== out[j]) moved = true; g[i] = out[j]; }); }
      if (!moved) return; if (gain) { score += gain; ctx.setScore(Math.round(score)); ding(); } else H.tone(420, 0, .04, .05, 'triangle'); const nw = add(); draw(nw); ctx.setExtra('Longest: <b>' + (bestV >= 0 ? B[bestV] : 0) + '</b> beats');
      if (bestV >= GOAL) { over = true; confetti(S); return ctx.later(700, () => ctx.finish(Math.round(score) + 100, 3, 'You made it! Notes add up like this: ¼ + ¼ = ½, ½ + ½ = 1, 1 + 1 = 2, 2 + 2 = 4 beats.')); }
      const canMove = g.some(v => v < 0) || g.some((v, i) => (i % 4 < 3 && g[i + 1] === v) || (i < 12 && g[i + 4] === v));
      if (!canMove) { over = true; ctx.later(500, () => ctx.finish(Math.round(score), bestV >= GOAL - 1 ? 2 : bestV >= GOAL - 2 ? 1 : 0, 'No more moves! Longest note: ' + B[bestV] + ' beats.')); } };
    S.querySelectorAll('[data-d]').forEach(b => ctx.on(b, 'click', () => move(b.dataset.d)));
    ctx.on(document, 'keydown', e => { const d = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key]; if (d) { e.preventDefault(); move(d); } });
    let sx = 0, sy = 0; ctx.on(grid, 'pointerdown', e => { sx = e.clientX; sy = e.clientY; }); ctx.on(grid, 'pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); });
    grid.style.touchAction = 'none'; add(); add(); draw(); },

  /* Scale Snake: steer the snake to eat the right answer. */
  snake(ctx) { const EZ = ctx.lvl <= 3, N = 11, GOAL = 12; let score = 0, lives = EZ ? 4 : 3, eaten = 0; const MAXL = lives; ctx.hearts(lives, MAXL);
    ctx.stage.innerHTML = `<div class="gm-q sn-q"></div><div class="sn-board" style="--n:${N}" tabindex="0"></div><div class="mg-pad"><button data-d="u">▲</button><div><button data-d="l">◀</button><button data-d="d">▼</button><button data-d="r">▶</button></div></div><p class="note" style="text-align:center">Steer with the arrow keys, a swipe, or the buttons. Eat the food with the right answer to grow. Wrong food or biting yourself costs a heart. The edges wrap around!</p>`;
    const S = ctx.stage, board = S.querySelector('.sn-board'), qel = S.querySelector('.sn-q'); let snake = [[5, 5], [4, 5], [3, 5]], dir = [1, 0], nd = [1, 0], food = [], q = null, stepMs = EZ ? 330 : 240, acc = 0, last = NOW(), stunned = 0;
    const free = () => { let p; do { p = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; } while (snake.some(s => s[0] === p[0] && s[1] === p[1]) || food.some(f => f.p[0] === p[0] && f.p[1] === p[1]) || Math.abs(p[0] - snake[0][0]) + Math.abs(p[1] - snake[0][1]) < 3); return p; };
    const ask = () => { if (lives <= 0 || eaten >= GOAL) return ctx.finish(score, lives >= MAXL ? 3 : lives >= 2 ? 2 : lives >= 1 ? 1 : 0, `Your snake ate ${eaten} right answers.`); q = ctx.Q(8); food = []; shuffle([q.a, ...q.o.slice(0, 2)]).forEach(v => food.push({ v, p: free() })); qel.innerHTML = `<span class="tag">${eaten + 1}/${GOAL}</span>` + qHTML(q); };
    const draw = () => { const cells = Array(N * N).fill(''); snake.forEach((s, i) => { cells[s[1] * N + s[0]] = `<div class="sn-c sn-b ${i === 0 ? 'sn-h' : ''}">${i === 0 ? '🐍' : ''}</div>`; }); food.forEach(f => { cells[f.p[1] * N + f.p[0]] = `<div class="sn-c sn-f"><span>${esc(f.v)}</span></div>`; }); board.innerHTML = cells.map(c => c || '<div class="sn-c"></div>').join(''); };
    const turn = d => { const D = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[d]; if (D && !(D[0] === -dir[0] && D[1] === -dir[1])) nd = D; };
    const hurt = msg => { lives--; ctx.hearts(lives, MAXL); buzz(); float(S, msg, '#e63946'); stunned = NOW() + 700; if (snake.length > 3) snake = snake.slice(0, snake.length - 1); };
    const step = () => { dir = nd; const h = [(snake[0][0] + dir[0] + N) % N, (snake[0][1] + dir[1] + N) % N];
      if (snake.slice(0, -1).some(s => s[0] === h[0] && s[1] === h[1])) { hurt('Ouch, you bit your tail!'); dir = [-dir[0], -dir[1]]; nd = dir; snake.reverse(); return; }
      snake.unshift(h); const f = food.find(x => x.p[0] === h[0] && x.p[1] === h[1]);
      if (f) { if (f.v === q.a) { eaten++; score += 10 + snake.length; ctx.setScore(score); ding(); float(S, 'Yum! +' + (10 + snake.length)); stepMs = Math.max(EZ ? 220 : 150, stepMs - 8); ask(); } else { snake.pop(); hurt('Yuck! It was ' + q.a); food = food.filter(x => x !== f); } }
      else snake.pop(); };
    S.querySelectorAll('[data-d]').forEach(b => ctx.on(b, 'click', () => turn(b.dataset.d)));
    ctx.on(document, 'keydown', e => { const d = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd' }[e.key]; if (d) { e.preventDefault(); turn(d); } });
    let sx = 0, sy = 0; board.style.touchAction = 'none'; ctx.on(board, 'pointerdown', e => { sx = e.clientX; sy = e.clientY; }); ctx.on(board, 'pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); });
    ask(); draw(); ctx.raf(now => { const dt = now - last; last = now; if (now < stunned) return; acc += dt; if (acc >= stepMs) { acc = 0; step(); draw(); } }); },
});
/* ---------- How to play: goal, steps and controls for every game ---------- */
const HOW = {
  notepop: ['Name as many notes as you can.', ['A note appears on the staff.', 'Tap the letter name of that note.', 'Answer fast to build a combo for extra points.'], 'Tap or click the letter buttons.'],
  noterain: ['Stop the notes before they land.', ['Notes fall down from the top.', 'Tap the letter of the lowest note before it hits the ground.', 'If a note lands, you lose a heart.'], 'Tap the letter buttons.'],
  wordwiz: ['Read the notes to find the secret word.', ['Each note on the staff is a letter.', 'Read them from left to right.', 'Pick the word they spell.'], 'Tap the word.'],
  blaster: ['Blast the rock with the right answer.', ['Read the question at the top.', 'Rocks fall towards your ship. Each has an answer.', 'Tap the right rock (or its 🔫 button) before it hits you.'], 'Tap a rock, or press 1, 2, 3.'],
  boss: ['Beat 3 bosses with right answers.', ['Each right answer hits the boss.', 'Answer before the turn bar runs out, or the boss attacks.', 'Fill the ⚡ bar for a super strum that does big damage.'], 'Tap an answer.'],
  runner: ['Run through the right doors and grab coins.', ['A question appears. Doors with answers come towards you.', 'Move into the lane with the right door.', 'Wrong door = lose a heart.'], 'Tap a door, swipe, or use ◀ ▶ / arrow keys.'],
  balloons: ['Pop the right balloon.', ['Balloons float up, each with an answer.', 'Tap the balloon with the right answer before it floats away.'], 'Tap a balloon.'],
  fretrace: ['Find notes on the fretboard fast.', ['The game names a note.', 'Tap that note on the fretboard before the timer ends.'], 'Tap the fretboard.'],
  simon: ['Copy the pattern.', ['Watch and listen to the strings light up.', 'Tap them in the same order.', 'Each round adds one more note.'], 'Tap the strings.'],
  scaleclimb: ['Climb the scale.', ['Tap the notes of the scale in order, going up the neck.', 'A wrong note stops the climb.'], 'Tap the fretboard.'],
  chordmatch: ['Match every pair.', ['Flip two cards.', 'Match each chord name with its chord box.', 'Remember where the cards are!'], 'Tap cards.'],
  chordbuild: ['Build the chord.', ['Read the chord name.', 'Tap the notes that are in it.', 'Press Check.'], 'Tap notes, then Check.'],
  chorddetective: ['Name the chord you hear.', ['Press play and listen.', 'Pick the chord box that made that sound.'], 'Tap ▶ then an answer.'],
  rhythmtap: ['Tap the rhythm back.', ['Listen to the rhythm.', 'Tap it back on the big button in time.'], 'Tap the big button or press Space.'],
  strumhero: ['Strum on time.', ['Arrows slide towards the line.', 'Tap Down or Up exactly when an arrow reaches the line.', 'Perfect timing scores the most.'], 'Tap ↓ / ↑, or press J and K.'],
  beatbuild: ['Fill the bar exactly.', ['Add notes and rests to the bar.', 'They must add up to the right number of beats.', 'Press Check.'], 'Tap notes to add them.'],
  rhythmmatch: ['Find the rhythm you hear.', ['Listen to the rhythm.', 'Pick the bar that matches it.'], 'Tap ▶ then a bar.'],
  countbeats: ['Count the beats fast.', ['Look at the bar.', 'Add up the beats and pick the total.'], 'Tap the number.'],
  earduel: ['Win with your ears.', ['Listen to the sound.', 'Choose the right answer.', 'You have 3 lives.'], 'Tap ▶ then an answer.'],
  tuneup: ['Tune the string.', ['Play the reference note.', 'Slide the peg until your string sounds the same.', 'Smooth sound = in tune. Wobbly "wah-wah" = not yet.'], 'Drag the slider.'],
  tempo: ['Guess the speed.', ['Listen to the click.', 'Is it slow, medium or fast?'], 'Tap an answer.'],
  sounddet: ['Find what changed the sound.', ['Listen to the before and after.', 'Pick the effect or change you heard.'], 'Tap ▶ then an answer.'],
  spotdiff: ['Find the wrong note.', ['Listen to the music.', 'One note is wrong. Which one?'], 'Tap ▶ then an answer.'],
  quickfire: ['Answer as many as you can in 60 seconds.', ['Read the question.', 'Tap the answer. Right answers add points.', 'Keep going until time is up.'], 'Tap an answer.'],
  matchup: ['Match every pair.', ['Tap a word on the left.', 'Then tap its partner on the right.'], 'Tap left, then right.'],
  truefalse: ['Build a long streak.', ['Read the sentence.', 'Is it true or false? Answer fast.'], 'Tap True or False.'],
  sortit: ['Sort every card.', ['Read the card.', 'Put it in the right box.'], 'Tap a box for each card.'],
  whack: ['Whack only the matching ones.', ['Read the target at the top.', 'Things pop up. Whack the ones that match.', 'Leave the others alone!'], 'Tap to whack.'],
  quest: ['Reach the finish of the board.', ['Answer a question to roll the dice.', 'Stars jump you ahead. Snakes slide you back.'], 'Tap an answer, then roll.'],
  ladder: ['Climb from busker to rock legend.', ['Answer 10 questions to climb 10 steps.', 'Stuck? Use a lifeline (50:50, hint or skip). Each works once.'], 'Tap an answer or a lifeline.'],
  snap: ['Guess the hidden word.', ['Guess one letter at a time.', 'Each wrong guess snaps a string. 6 snaps and it is over!'], 'Tap letters.'],
  flappy: ['Fly through 12 gates.', ['Read the question at the top.', 'Tap to flap your guitar up. Stop tapping to drop.', 'Fly through the gate with the right answer.'], 'Tap the sky, click, or press Space.'],
  ninja: ['Slice the right fruit.', ['Fruit fly up, each with an answer.', 'Slice (tap or swipe) only the fruit with the right answer.', 'Slicing a wrong fruit, or letting the right one fall, costs a heart.'], 'Tap or swipe over the fruit.'],
  obby: ['Climb to the top of the tower (16 floors).', ['Read the question.', 'Tap the platform with the right answer to jump up.', 'Wrong platform crumbles: you fall to the last 🚩 checkpoint (every 4 floors).', 'Be quick: the lava rises!'], 'Tap a platform, or press 1, 2, 3.'],
  tycoon: ['Build a stadium show before time runs out.', ['Answer questions to earn 💵 cash.', 'Spend cash in the shop. Drummers, lights and the tour bus earn money every second.', 'The 🔊 Bigger amp doubles the cash for each answer.', 'Save up and buy the 🏟️ Stadium show to win!'], 'Tap answers and shop items.'],
  tiles: ['Play as many tiles as you can.', ['Dark tiles fall down 4 lanes.', 'Tap each tile before it falls off the bottom. Each one plays a note of a tune.', 'Tapping an empty lane or missing a tile costs a heart. It gets faster!'], 'Tap the lanes, or press D F J K.'],
  merge: ['Join notes to make a long note.', ['Slide all the notes up, down, left or right.', 'Two of the same note join into the next longer one: ¼ + ¼ = ½ beat, ½ + ½ = 1 beat, and so on.', 'Make the goal note before the grid fills up.'], 'Swipe, arrow keys, or the ▲ ▼ ◀ ▶ buttons.'],
  snake: ['Eat 12 right answers.', ['Read the question.', 'Steer the snake to the food with the right answer.', 'Wrong food or biting your own tail costs a heart. The edges wrap around.'], 'Arrow keys, swipe, or the ▲ ▼ ◀ ▶ buttons.'],
};
const howHTML = m => { const h = HOW[m.id]; if (!h) return `<p class="note">${esc(m.how)}</p>`; return `<div class="gm-how"><b>🎯 Goal:</b> ${esc(h[0])}<ol>${h[1].map(s => `<li>${esc(s)}</li>`).join('')}</ol><p><b>🎮 Controls:</b> ${esc(h[2])}</p><p class="muted">⏸ Press Pause (or P) any time.</p></div>`; };

function bonusType(gid, n, main) { const g = GN.indexOf(gid); if (g <= 3) { const A = ['blaster', 'flappy', 'boss', 'obby', 'runner', 'ninja', 'balloons', 'snake', 'whack', 'tycoon']; return A[(n - 1 + g) % A.length]; } let i = (g * 5 + n * 3) % FUN.length; let t = FUN[i]; while (t === main || (g >= 4 && (t === 'wordwiz' || t === 'countbeats'))) { i = (i + 1) % FUN.length; t = FUN[i]; } return t; }
function pkg(gid, n, lesson, extra) { const g = GN.indexOf(gid); const ov = (window.GTH_CONTENT && GTH_CONTENT.pkgGame && GTH_CONTENT.pkgGame[gid + '-' + n]) || null; const [t, o] = ov && META[ov.type] ? [ov.type, ov.opts || {}] : plan(gid, n); const qs = (lesson && lesson.q || []).concat(extra || []);
  const b = bonusType(gid, n, t); return card(t, { ...o, level: g, qs, only: qs.length >= 3 ? 1 : 0 }, gid + '-' + n + '-a', 'Lesson game') + card(b, { level: g, qs, only: 1 }, gid + '-' + n + '-b', 'Bonus game'); }

/* ---------- arcade (all games, any level) ---------- */
const arc = { lvl: 1, skill: 'All' };
function arcade(h) { H = h; const skills = ['All', ...new Set(LIST.map(x => x[3]))];
  return `<h2>Games arcade</h2><p class="lead">${LIST.length} games for reading, rhythm, ear, chords, theory and studio skills. Pick a level, then a game.</p><div class="kid">Pick your grade, then tap a game to play!</div>
  <div class="card w"><div><b>Level</b> <div class="chips" id="arLv">${GNAME.map((n, i) => `<button class="chip ${arc.lvl === i ? 'on' : ''}" data-v="${i}">${n}</button>`).join('')}</div></div><div style="margin-top:8px"><b>Skill</b> <div class="chips" id="arSk">${skills.map(s => `<button class="chip ${arc.skill === s ? 'on' : ''}" data-v="${s}">${s}</button>`).join('')}</div></div></div>
  <div id="arPlay"></div><div class="gm-arcade" id="arGrid"></div>`; }
/* Picture for each game tile, chosen by what the game practises. */
const GART = new Proxy({}, { get: (_, k) => { const n = (LIST.find(x => x[0] === k) || [])[1] || ''; const r = LIST.find(x => x[0] === k) || []; const t = (r[3] || '') + ' ' + (r[4] || ''); const s = (n + ' ' + t).toLowerCase();
  return /fret|scale/.test(s) ? 'scales' : /rhythm|beat|tempo|metronome|drum/.test(s) ? 'rhythm' : /chord/.test(s) ? 'chords' : /note|staff|read|clef/.test(s) ? 'reading' : /ear|listen|sound|pitch|interval/.test(s) ? 'ear' : /symbol|sign|term|key|theory/.test(s) ? 'theory' : /tab|technique/.test(s) ? 'tech' : 'games'; } });
function arcadeInit(h) { H = h; const grid = H.$('#arGrid'); const draw = () => { grid.innerHTML = LIST.filter(x => arc.skill === 'All' || x[3] === arc.skill).map(x => `<button class="gm-tile" data-t="${x[0]}"><span class="gm-art">${window.ART ? ART.scene(GART[x[0]] || 'games', x[0].length + x[1].length, x[1]) : ''}<span class="gm-ic">${x[2]}</span></span><b>${x[1]}</b><small class="tag">${x[3]}</small><span class="note">${x[4]}</span><span class="muted">Best: ${best(x[0] + '-' + arc.lvl)[0]}</span></button>`).join(''); };
  H.$('#arLv').onclick = e => { const b = e.target.closest('button'); if (!b) return; arc.lvl = +b.dataset.v; H.$$('#arLv button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  H.$('#arSk').onclick = e => { const b = e.target.closest('button'); if (!b) return; arc.skill = b.dataset.v; H.$$('#arSk button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  grid.onclick = e => { const b = e.target.closest('.gm-tile'); if (!b) return; const box = H.$('#arPlay'); play(box, b.dataset.t, { level: arc.lvl, label: GNAME[arc.lvl] }, () => draw()); box.insertAdjacentHTML('beforeend', '<div class="row" style="justify-content:center"><button class="btn g" id="arClose">✕ Close game</button></div>'); H.$('#arClose').onclick = () => { const gm = box.querySelector('.game'); gm && gm._stop && gm._stop(); box.innerHTML = ''; }; box.scrollIntoView({ behavior: 'smooth', block: 'start' }); const go = box.querySelector('.gm-go'); go && go.focus({ preventScroll: true }); };
  draw(); }

/* ---------- simple quiz player (for assigned quizzes) ---------- */
function quiz(el, items, onDone, h) { if (h) H = h; const qs = items.map(fromItem).filter(q => q && q.q && q.a); let i = 0, s = 0; const wrong = [];
  const draw = () => { if (i >= qs.length) { const pct = qs.length ? Math.round(s / qs.length * 100) : 0; el.innerHTML = `<div class="gm-end"><div class="gm-stars">${'★'.repeat(pct >= 85 ? 3 : pct >= 65 ? 2 : pct >= 40 ? 1 : 0)}</div><div class="big" style="font-size:44px">${s} / ${qs.length}</div><p>${pct}%${pct >= 85 ? ' · Distinction!' : pct >= 75 ? ' · Merit' : pct >= 60 ? ' · Pass' : ' · Keep practising'}</p>${wrong.length ? `<details><summary>Review ${wrong.length} mistake${wrong.length > 1 ? 's' : ''}</summary>${wrong.map(w => `<p><b>${esc(w.q)}</b><br>Answer: ${esc(w.a)}${w.e ? '<br><span class="muted">' + esc(w.e) + '</span>' : ''}</p>`).join('')}</details>` : ''}</div>`; if (pct >= 65) confetti(el); onDone && onDone(s, qs.length); return; }
    const q = qs[i]; el.innerHTML = `<div class="gm-qbox"><div class="muted">Question ${i + 1} of ${qs.length} · Score ${s}</div>${qHTML(q)}${optsHTML(q)}<p class="gm-fb note"></p></div>`; let done = false;
    el.querySelector('.gm-opts').onclick = e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = b.dataset.v === q.a; el.querySelectorAll('.gm-opts button').forEach(x => x.classList.add(x.dataset.v === q.a ? 'ok' : x === b ? 'no' : 'x')); if (ok) { s++; ding(); } else { buzz(); wrong.push(q); } el.querySelector('.gm-fb').innerHTML = (ok ? '<b>Correct!</b> ' : '<b>Not quite.</b> ') + esc(q.e || ''); const nx = document.createElement('button'); nx.className = 'btn'; nx.textContent = i + 1 < qs.length ? 'Next →' : 'See my score'; nx.onclick = () => { i++; draw(); }; el.querySelector('.gm-qbox').appendChild(nx); }; };
  draw(); }

return { LIST, META, POOLS, SORTS, GEN, genQ, bonus, plan, pkg, card, init, play, arcade, arcadeInit, quiz, bar, icon, RH, rname, fromItem, setH: h => { H = h; } };
})();
