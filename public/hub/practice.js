/* Practice and exam-prep stations. Uses helpers passed in as H from app.js */
window.PRACTICE = (() => {
const LV = { easy: 'Easy (Debut to Grade 2)', med: 'Medium (Grades 3 to 5)', hard: 'Hard (Grades 6 to 8)' };
const STATIONS = [
 ['note','Draw the note','Tap the staff to place a note.','Reading / sight reading'],
 ['sight','Play what you see','Read the notes and play them on the fretboard.','RSL sight reading, Trinity playback'],
 ['chord','Build the chord','Press the strings to make a chord shape.','Technical exercises (chords)'],
 ['scale','Build the scale','Spell a scale note by note.','Technical exercises (scales)'],
 ['bar','Fill the bar','Add note values to fill one bar exactly.','Rhythm reading'],
 ['ear','Ear tests','Listen, then choose what you heard.','RSL ear tests, Trinity playback'],
 ['gmq','Musicianship questions','Five exam-style questions about a short piece.','RSL general musicianship questions'],
 ['impro','Improvise','Tap notes over a backing loop and get live feedback.','RSL improvisation, Trinity improvising'],
 ['neck','Find it on the neck','Press the right fret on the right string.','Fretboard knowledge'],
];
let H, lvl = 'easy', st = 'note', score = {}, pre = {};
const ord = n => n + (['th','st','nd','rd'][(n % 100 - 20) % 10] || ['th','st','nd','rd'][n % 100] || 'th');
const pc = n => { const L = 'CDEFGAB'.indexOf(n[0]); return ([0,2,4,5,7,9,11][L] + (n.includes('♯') ? 1 : 0) - (n.includes('♭') ? 1 : 0) + (n.includes('\u{1D12A}') ? 2 : 0) - (n.includes('\u{1D12B}') ? 2 : 0) + 24) % 12; };
const uni = s => s.replace('#', '♯').replace(/^([A-G])b/, '$1♭');
const fb = (ok, html) => { const el = H.$('#pxFb'); el.innerHTML = `<div class="card" style="border:2px solid ${ok === true ? 'var(--good)' : ok === false ? 'var(--bad)' : 'var(--line)'};margin-top:12px"><b style="color:${ok === true ? 'var(--good)' : ok === false ? 'var(--bad)' : 'inherit'}">${ok === true ? '✔ Correct!' : ok === false ? '✘ Not quite.' : ''}</b> ${html}</div>`; if (ok !== null) { score[st] = score[st] || [0, 0]; score[st][1]++; if (ok) score[st][0]++; H.$('#pxScore').textContent = `This station: ${score[st][0]} / ${score[st][1]}`; if (score[st][1] % 10 === 0 && window.GTH) GTH.result('practice', 'Practice: ' + st + ' (' + lvl + ')', score[st][0] - (score[st]._s || 0), 10), score[st]._s = score[st][0]; } };
const posDesc = d => {
  if (d >= 30 && d <= 38) return (d - 30) % 2 === 0 ? `the ${ord((d - 30) / 2 + 1)} line` : `the ${ord((d - 31) / 2 + 1)} space`;
  if (d === 29) return 'the space just below the staff'; if (d === 39) return 'the space just above the staff';
  if (d < 30) return (30 - d) % 2 === 0 ? `ledger line ${(30 - d) / 2} below the staff` : `the space under ledger line ${(29 - d) / 2}`;
  return (d - 38) % 2 === 0 ? `ledger line ${(d - 38) / 2} above the staff` : `the space above ledger line ${(d - 39) / 2}`;
};
const mnem = d => d >= 30 && d <= 38 ? ((d - 30) % 2 === 0 ? 'Lines from the bottom: E G B D F, "Every Good Boy Deserves Fruit".' : 'Spaces from the bottom spell F A C E.') : 'Count up or down from a note you know on the staff: every line and every space is the next letter.';

/* ---------- 1 Draw the note ---------- */
function note() {
  const pool = pre.notes || (lvl === 'easy' ? [30,31,32,33,34,35,36,37,38] : [25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42]);
  const tgt = { d: H.pick(pool), acc: lvl === 'hard' ? H.pick(['', '♯', '♭']) : '' };
  let placed = null, acc = '';
  const name = H.LET[tgt.d % 7] + tgt.acc;
  const draw = () => { let s = H.staffSVG(placed == null ? [] : [{ d: placed, acc, dur: 4, hl: 1 }], { w: 260 });
    let ov = ''; for (let d = 22; d <= 46; d++) { const y = 46 + 48 - (d - 30) * 6; ov += `<rect data-d="${d}" x="60" y="${y - 3}" width="200" height="6" fill="transparent" style="cursor:pointer"/>`; }
    H.$('#nStaff').innerHTML = s.replace('</svg>', ov + '</svg>'); };
  H.$('#pxBody').innerHTML = `<p class="lead">Place <b style="font-size:28px">${name}</b> on the staff${lvl === 'easy' ? ' (inside the five lines)' : ''}.</p>${H.kid('Tap a line or a space. Then press Check.')}
  <div id="nStaff" style="max-width:420px;touch-action:manipulation"></div>
  ${lvl === 'hard' ? `<div class="chips" id="nAcc"><button class="chip on" data-a="">♮ none</button><button class="chip" data-a="♯">♯ sharp</button><button class="chip" data-a="♭">♭ flat</button></div>` : ''}
  <div class="row" style="margin-top:10px"><button class="btn" id="nChk">Check</button><button class="btn g" id="nNew">New note</button></div>`;
  draw();
  H.$('#nStaff').addEventListener('click', e => { const r = e.target.closest('[data-d]'); if (!r) return; placed = +r.dataset.d; draw(); H.pluck(H.writtenToMidi(placed, acc) - 12, 0, .45); });
  if (lvl === 'hard') H.$('#nAcc').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; acc = b.dataset.a; H.$$('#nAcc .chip').forEach(c => c.classList.toggle('on', c === b)); draw(); });
  H.$('#nNew').onclick = note;
  H.$('#nChk').onclick = () => { if (placed == null) return fb(null, 'Tap the staff first to place your note.');
    const got = H.LET[placed % 7] + acc; H.pluck(H.writtenToMidi(tgt.d, tgt.acc) - 12, 0, .5);
    if (placed === tgt.d && acc === tgt.acc) return fb(true, `${name} sits on ${posDesc(tgt.d)}. ${mnem(tgt.d)}${tgt.acc ? ` The ${tgt.acc === '♯' ? 'sharp raises it one fret' : 'flat lowers it one fret'}.` : ''}`);
    if (placed === tgt.d) return fb(false, `Right place on the staff (${posDesc(tgt.d)}), but ${tgt.acc ? `${name} needs a ${tgt.acc === '♯' ? 'sharp (♯), which raises the note by one semitone' : 'flat (♭), which lowers the note by one semitone'}` : 'this note has no sharp or flat, so leave the accidental off'}.`);
    const diff = tgt.d - placed;
    fb(false, `You placed <b>${got}</b> on ${posDesc(placed)}. ${name} sits on <b>${posDesc(tgt.d)}</b>, which is ${Math.abs(diff)} step${Math.abs(diff) > 1 ? 's' : ''} ${diff > 0 ? 'higher' : 'lower'}. ${mnem(tgt.d)}`); };
}

/* ---------- 2 Sight reading on the fretboard ---------- */
function sight() {
  const pool = pre.midis || (lvl === 'easy' ? [60,62,64,65,67] : lvl === 'med' ? [55,57,59,60,62,64,65,67,69] : [52,54,55,57,59,60,62,64,66,67,69,70,71]);
  const len = lvl === 'easy' ? 4 : lvl === 'med' ? 6 : 8; const mel = []; let prev = H.pick(pool);
  for (let i = 0; i < len; i++) { const near = pool.filter(m => Math.abs(m - prev) <= (lvl === 'hard' ? 9 : 4) && (i === 0 || m !== prev)); prev = H.pick(near.length ? near : pool); mel.push(prev); }
  const toW = m => { const w = m + 12; const nm = H.SH[w % 12]; const oct = Math.floor(w / 12) - 1; const flatKey = lvl === 'hard' && nm === 'A♯'; const L = flatKey ? 'B' : nm[0]; return { d: H.dia(L, oct), acc: flatKey ? '♭' : nm.includes('♯') ? '♯' : '' }; };
  let pos = 0, errs = 0;
  const draw = () => { H.$('#sStaff').innerHTML = H.staffSVG(mel.map((m, i) => ({ ...toW(m), dur: 1, hl: i === pos, lab: i < pos ? '✓' : '' })), { ts: ['4', '4'], sp: 48 }); };
  H.$('#pxBody').innerHTML = `<p class="lead">Play these ${len} notes in order on the fretboard below. The orange note is next.</p>${H.kid(lvl === 'easy' ? 'These notes all live on the top two strings near the nut.' : 'Read each note, find it, press it. Take your time!')}
  <div id="sStaff" style="max-width:640px"></div><div class="fbwrap" id="sFB"></div>
  <div class="row" style="margin-top:10px"><button class="btn g" id="sHear">Hear it (after trying)</button><button class="btn g" id="sNew">New exercise</button></div>`;
  H.$('#sFB').innerHTML = H.fretboard({ frets: lvl === 'easy' ? 5 : 12, minw: lvl === 'easy' ? 520 : 760 });
  draw(); H.$('#sNew').onclick = sight;
  H.$('#sHear').onclick = () => mel.forEach((m, i) => H.pluck(m, i * .6, .5));
  H.bindBoard(H.$('#sFB'), (s, f, m) => { if (pos >= mel.length) return; const t = mel[pos]; const w = toW(t); const tn = H.LET[w.d % 7] + w.acc;
    if (m === t) { pos++; draw(); if (pos === mel.length) fb(errs === 0, errs === 0 ? 'You read every note first time. Great sight reading!' : `Finished with ${errs} slip${errs > 1 ? 's' : ''}. Try another to get a clean run.`); else fb(null, `Yes, that is ${tn} (${posDesc(w.d)}). Next note!`); return; }
    errs++; const gotN = H.SH[m % 12]; let where = '', bf = 99; for (let i = 0; i < 6; i++) { const ff = t - H.OPEN[i]; if (ff >= 0 && ff <= 12 && ff < bf) { bf = ff; where = `string ${i + 1} (${H.SNAME[i]}), fret ${ff}`; } }
    const oct = (m % 12) === (t % 12);
    fb(false, oct ? `That is ${tn} but in the wrong octave. Guitar sounds an octave lower than written, so the note on ${posDesc(w.d)} is played on ${where}.` : `You played <b>${gotN}</b>. The note on ${posDesc(w.d)} is <b>${tn}</b>. Try ${where}. ${mnem(w.d)}`); });
}

/* ---------- 3 Build the chord ---------- */
const SUF = { '': 0, 'm': 1, 'dim': 2, 'aug': 3, '5': 4, 'sus2': 5, 'sus4': 6, '7': 9, 'maj7': 10, 'm7': 11, 'm7♭5': 12, 'dim7': 13, 'add9': 14, '9': 15 };
const ROLE = { 0: 'root (the home note)', 1: '♭9', 2: '2nd / 9th', 3: 'minor 3rd (makes it sad/minor)', 4: 'major 3rd (makes it happy/major)', 5: '4th (the "sus" note)', 6: '♭5 (diminished 5th)', 7: '5th (gives strength)', 8: '♯5 (augmented 5th)', 9: '6th (or ♭♭7 in dim7)', 10: '♭7 (minor 7th)', 11: 'major 7th' };
function chord() {
  let name, root, ty;
  if (lvl === 'hard' && !pre.pool) { root = H.pick(H.ROOTS); const opts = [0,1,2,3,6,9,10,11,12,13]; ty = H.CTYPES[H.pick(opts)]; name = root + ty[1]; }
  else { const pool = pre.pool || (lvl === 'easy' ? ['Em','Am','E','A','D','C','G','E5','A5'] : ['Dm','A7','D7','E7','G7','B7','Am7','Cmaj7','Fmaj7','Asus4','Dsus2','Esus4','F','Bm','F#m','Bb','Cm']); name = H.pick(pool); const mm = name.match(/^([A-G][#b]?)(.*)$/); root = uni(mm[1]); ty = H.CTYPES[SUF[mm[2]]]; name = uni(name); }
  const rp = H.rootPc(root); const tones = ty[2].map(s => (rp + s) % 12); const names = H.chordNotes(root, ty);
  const lib = H.CHORDS.find(c => uni(c.n) === name);
  const sel = [-1, -1, -1, -1, -1, -1]; // index by string 0..5 (high e .. low E)
  const draw = () => { H.$('#cFB').innerHTML = H.fretboard({ frets: lvl === 'easy' ? 5 : 12, minw: lvl === 'easy' ? 520 : 760, mark: (s, f) => sel[s] === f ? { l: H.SH[(H.OPEN[s] + f) % 12], c: '#c9a227' } : null }); H.$('#cSel').innerHTML = sel.map((f, s) => `<span class="tag">${H.SNAME[s]}: ${f < 0 ? '×' : f}</span>`).reverse().join(' '); };
  H.$('#pxBody').innerHTML = `<p class="lead">Build <b style="font-size:28px">${name}</b> on the fretboard.</p>
  <p class="adult">${name} contains <b>${names.join(' · ')}</b> (${ty[4]}). ${lvl === 'hard' ? 'Any voicing is fine as long as every chord tone is there (the 5th may be left out of 7th chords) and nothing else.' : 'Tap one spot per string. Tap fret 0 for an open string. Strings with nothing pressed count as not played (×).'}</p>
  ${H.kid('Tap a fret to put a finger there. Tap it again to lift it off. Then press Check.')}
  <div class="fbwrap" id="cFB"></div><p id="cSel" style="margin-top:6px"></p>
  <div class="row"><button class="btn" id="cChk">Check</button><button class="btn g" id="cHear">Hear my chord</button>${lib ? '<button class="btn g" id="cShow">Show the common shape</button>' : ''}<button class="btn g" id="cNew">New chord</button></div><div id="cAns"></div>`;
  draw();
  H.$('#cFB').addEventListener('click', e => { const g = e.target.closest('.note-dot'); if (!g) return; const s = +g.dataset.s, f = +g.dataset.f; sel[s] = sel[s] === f ? -1 : f; draw(); H.pluck(H.OPEN[s] + f, 0, .45); });
  const fr = () => [5,4,3,2,1,0].map(s => sel[s]);
  H.$('#cHear').onclick = () => H.strum(fr(), 0, 'D', .4);
  if (lib) H.$('#cShow').onclick = () => { H.$('#cAns').innerHTML = `<div class="chordcard" style="max-width:180px;margin-top:10px"><b>${name}</b>${H.chordSVG(lib)}</div>`; };
  H.$('#cNew').onclick = chord;
  H.$('#cChk').onclick = () => { const played = sel.map((f, s) => f < 0 ? null : { s, f, m: H.OPEN[s] + f }).filter(Boolean);
    if (played.length < 2) return fb(false, 'A chord needs at least two notes (power chords) and usually three or more strings. Tap more frets.');
    H.strum(fr(), 0, 'D', .4);
    const wrong = played.filter(p => !tones.includes(p.m % 12)); const have = new Set(played.map(p => p.m % 12));
    const optional5 = ty[2].length >= 4 ? (rp + 7) % 12 : -1;
    const missing = ty[2].map((s, i) => ({ s, pc: (rp + s) % 12, n: names[i] })).filter(x => !have.has(x.pc) && x.pc !== optional5);
    let msg = '';
    if (wrong.length) msg += wrong.map(p => `String ${p.s + 1} fret ${p.f} plays <b>${H.SH[p.m % 12]}</b>, which is not in ${name} (${names.join(' ')}).`).join(' ') + ' ';
    if (missing.length) msg += missing.map(x => `Missing <b>${x.n}</b>, the ${ROLE[x.s % 12]}.`).join(' ') + ' ';
    if (!wrong.length && !missing.length) { const low = played.reduce((a, b) => a.m < b.m ? a : b); const inv = low.m % 12 !== rp;
      fb(true, `Every note belongs to ${name}: ${names.filter((n, i) => have.has(tones[i])).join(', ')}.${inv ? ` Your lowest note is ${names[tones.indexOf(low.m % 12)]}, not the root, so this is an inversion (${name}/${names[tones.indexOf(low.m % 12)]}). Try putting ${names[0]} at the bottom for root position.` : ' The root is in the bass: root position.'}`); }
    else fb(false, msg + (lib ? 'Tip: press "Show the common shape" if you are stuck.' : 'Tip: find the root first, then add the 3rd and 5th nearby.')); };
}

/* ---------- 4 Build the scale ---------- */
const SCL = { maj: [[0,2,4,5,7,9,11], 'major'], nmin: [[0,2,3,5,7,8,10], 'natural minor'], hmin: [[0,2,3,5,7,8,11], 'harmonic minor'], mmin: [[0,2,3,5,7,9,11], 'melodic minor (ascending)'], dor: [[0,2,3,5,7,9,10], 'Dorian'], mix: [[0,2,4,5,7,9,10], 'Mixolydian'] };
function scale() {
  const P = pre.pool ? pre.pool.map(x => [x[0].replace('#', '\u266F').replace(/^([A-G])b/, '$1\u266D'), x[1]]) : lvl === 'easy' ? [['C','maj'],['G','maj'],['F','maj'],['D','maj']] : lvl === 'med' ? [['A','maj'],['B♭','maj'],['E♭','maj'],['A','nmin'],['E','nmin'],['D','nmin'],['A','hmin'],['E','hmin']] : [['E','maj'],['A♭','maj'],['B','maj'],['D♭','maj'],['G','hmin'],['C','hmin'],['D','mmin'],['F♯','nmin'],['D','dor'],['G','mix'],['B♭','nmin']];
  const [root, k] = H.pick(P); const semis = SCL[k][0]; const degs = H.degreesFor(semis); const exp = semis.map((s, i) => H.spell(root, s, degs[i][0]));
  const pat = semis.map((s, i) => ((i < 6 ? semis[i + 1] : 12) - s)).map(x => x === 1 ? 'S' : x === 2 ? 'T' : 'T+S');
  let got = [], acc = '';
  const draw = () => { H.$('#scGot').innerHTML = got.length ? got.map((n, i) => `<span class="chip on" style="cursor:default">${i + 1}. ${n}</span>`).join('') : '<span class="muted">Your scale will appear here.</span>'; };
  H.$('#pxBody').innerHTML = `<p class="lead">Spell the <b style="font-size:26px">${root} ${SCL[k][1]}</b> scale, 7 notes going up from ${root}.</p>
  <p class="adult">Pattern of steps: <b>${pat.join(' ')}</b> (T = tone = 2 frets, S = semitone = 1 fret, T+S = 3 frets). Use each letter once, in order.</p>${H.kid('Pick a sharp or flat first if you need one, then tap the letter.')}
  <div class="chips" id="scAcc"><button class="chip on" data-a="">♮</button><button class="chip" data-a="♯">♯</button><button class="chip" data-a="♭">♭</button></div>
  <div class="row" id="scLet" style="margin:10px 0">${'CDEFGAB'.split('').map(l => `<button class="btn g" style="min-width:56px;font-size:20px" data-l="${l}">${l}</button>`).join('')}</div>
  <div class="chips" id="scGot"></div>
  <div class="row" style="margin-top:10px"><button class="btn" id="scChk">Check</button><button class="btn g" id="scUndo">Undo</button><button class="btn g" id="scHear">Hear the scale</button><button class="btn g" id="scNew">New scale</button></div>`;
  draw();
  H.$('#scAcc').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; acc = b.dataset.a; H.$$('#scAcc .chip').forEach(c => c.classList.toggle('on', c === b)); });
  H.$('#scLet').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b || got.length >= 7) return; const n = b.dataset.l + acc; got.push(n); H.pluck(48 + ((pc(n) - H.rootPc(root) + 12) % 12) + H.rootPc(root), 0, .45); draw(); acc = ''; H.$$('#scAcc .chip').forEach((c, i) => c.classList.toggle('on', i === 0)); });
  H.$('#scUndo').onclick = () => { got.pop(); draw(); }; H.$('#scNew').onclick = scale;
  H.$('#scHear').onclick = () => { const b = 48 + H.rootPc(root); [...semis, 12].forEach((s, i) => H.pluck(b + s, i * .28, .5, .5)); };
  H.$('#scChk').onclick = () => { if (got.length < 7) return fb(null, `You have ${got.length} of 7 notes. Keep going!`);
    const errs = []; for (let i = 0; i < 7; i++) if (got[i] !== exp[i]) {
      if (i === 0) errs.push(`Note 1 must be the root, <b>${exp[0]}</b>: a scale starts on its key note.`);
      else if (got[i][0] !== exp[i][0]) errs.push(`Note ${i + 1}: use the letter <b>${exp[i][0]}</b> here. A scale uses each letter once in order, so after ${exp[i - 1]} comes ${exp[i][0]}.`);
      else { const prev = i === 0 ? null : exp[i - 1]; const need = i === 0 ? 0 : semis[i] - semis[i - 1]; errs.push(i === 0 ? `Note 1 must be the root, <b>${exp[0]}</b>.` : `Note ${i + 1} should be <b>${exp[i]}</b>, not ${got[i]}. From ${prev} the pattern needs a ${need === 1 ? 'semitone (1 fret)' : need === 2 ? 'tone (2 frets)' : 'tone and a half (3 frets)'}, and ${prev} to ${exp[i]} is exactly that.`); } }
    if (!errs.length) fb(true, `${exp.join(' ')}. ${k === 'maj' ? `Its key signature: ${exp.filter(n => n.length > 1).join(' ') || 'no sharps or flats'}.` : ''} Every letter used once, and the steps follow ${pat.join(' ')}.`);
    else fb(false, errs.slice(0, 3).join('<br>') + (errs.length > 3 ? `<br>And ${errs.length - 3} more to fix.` : '')); };
}

/* ---------- 5 Fill the bar ---------- */
const VALS = [['Semibreve','\u{1D15D}',4],['Dotted minim','\u{1D15E}.',3],['Minim','\u{1D15E}',2],['Dotted crotchet','\u{1D15F}.',1.5],['Crotchet','\u{1D15F}',1],['Dotted quaver','\u{1D160}.',.75],['Quaver','\u{1D160}',.5],['Semiquaver','\u{1D161}',.25],['Minim rest','\u{1D13C}',2,1],['Crotchet rest','\u{1D13D}',1,1],['Quaver rest','\u{1D13E}',.5,1],['Semiquaver rest','\u{1D13F}',.25,1]];
function bar() {
  const TS = pre.ts || (lvl === 'easy' ? [[4,4]] : lvl === 'med' ? [[4,4],[3,4],[2,4]] : [[6,8],[5,4],[12,8],[9,8],[7,8]]);
  const ts = H.pick(TS); const need = ts[0] * 4 / ts[1];
  const pal = VALS.filter(v => lvl === 'easy' ? ['Semibreve','Minim','Crotchet','Crotchet rest','Minim rest'].includes(v[0]) : lvl === 'med' ? !['Semiquaver rest','Dotted quaver'].includes(v[0]) : true).filter(v => v[2] <= need);
  let got = [];
  const sum = () => got.reduce((a, v) => a + v[2], 0);
  const fmt = n => { const w = Math.floor(n), f = n - w; const fr = { .25: '¼', .5: '½', .75: '¾' }[f] || ''; return (w || !fr ? w : '') + fr; };
  const draw = () => { const s = sum(); H.$('#bBar').innerHTML = `<span class="mus" style="font-size:44px;letter-spacing:6px">\u{1D100}${got.map(v => v[1]).join(' ')}\u{1D100}</span>`;
    H.$('#bMeter').innerHTML = `<div style="height:16px;border-radius:8px;background:var(--panel);overflow:hidden;border:1px solid var(--line)"><div style="height:100%;width:${Math.min(100, s / need * 100)}%;background:${s > need ? 'var(--bad)' : s === need ? 'var(--good)' : 'var(--acc)'}"></div></div><p class="note">${fmt(s)} of ${fmt(need)} crotchet beats${ts[1] === 8 ? ` (= ${s * 2} of ${ts[0]} quavers)` : ''}</p>`; };
  H.$('#pxBody').innerHTML = `<p class="lead">Fill one bar of <b style="font-size:28px">${ts[0]}/${ts[1]}</b> exactly.</p>
  <p class="adult">${ts[1] === 8 ? `${ts[0]}/8 = ${ts[0]} quavers per bar = ${fmt(need)} crotchet beats.${[6, 9, 12].includes(ts[0]) ? ` This is compound time: ${ts[0] / 3} dotted-crotchet beats.` : ' This is irregular time: group the quavers in 2s and 3s.'}` : `${ts[0]}/4 = ${ts[0]} crotchet beats per bar.`}</p>${H.kid('Tap notes and rests to add them to the bar. The bar line fills up green when it is exactly full.')}
  <div class="row" id="bPal">${pal.map((v, i) => `<button class="btn g" data-i="${i}" title="${v[0]}" style="min-width:110px"><span class="mus" style="font-size:30px">${v[1]}</span><br><small>${v[0]} (${fmt(v[2])})</small></button>`).join('')}</div>
  <div id="bBar" style="margin-top:14px;min-height:70px"></div><div id="bMeter"></div>
  <div class="row"><button class="btn" id="bChk">Check</button><button class="btn g" id="bUndo">Undo</button><button class="btn g" id="bPlay">Play my bar</button><button class="btn g" id="bNew">New bar</button></div>`;
  draw();
  H.$('#bPal').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; got.push(pal[+b.dataset.i]); draw(); });
  H.$('#bUndo').onclick = () => { got.pop(); draw(); }; H.$('#bNew').onclick = bar;
  H.$('#bPlay').onclick = () => { const bt = 60 / 80; let t = 0; const a = H.ac(); const n = Math.ceil(need); for (let i = 0; i < n; i++) H.click(a.currentTime + .05 + i * bt, i === 0); got.forEach(v => { if (!v[3]) H.tone(392, t + .05, v[2] * bt * .9); t += v[2]; }); };
  H.$('#bChk').onclick = () => { const s = sum(); const parts = got.map(v => fmt(v[2])).join(' + ');
    if (s === need) { let tip = ''; if ([6, 9, 12].includes(ts[0])) { let c = 0; for (const v of got) { const e = c + v[2]; const bnd = Math.ceil((c + .001) / 1.5) * 1.5; if (e > bnd + .001 && c % 1.5 !== 0) { tip = ` Tip: in compound time, write notes so each dotted-crotchet beat is clear. Your ${v[0].toLowerCase()} crosses the middle of a beat; examiners prefer tied notes there.`; break; } c = e; } }
      return fb(true, `${parts} = ${fmt(s)} beats, exactly one bar of ${ts[0]}/${ts[1]}.${tip}`); }
    const diff = Math.abs(need - s); const fill = VALS.find(v => v[2] === diff && !v[3]);
    fb(false, s < need ? `${parts || 'Nothing yet'} = ${fmt(s)} beats. The bar needs ${fmt(need)}, so ${fmt(diff)} beat${diff > 1 ? 's are' : ' is'} missing.${fill ? ` A ${fill[0].toLowerCase()} would fill it.` : ''}` : `${parts} = ${fmt(s)} beats. That is ${fmt(diff)} too many for ${ts[0]}/${ts[1]}. Remove or shorten a note.`); };
}

/* ---------- 6 Ear tests ---------- */
const RH = { cr: ['\u{1D15F}', 1], mi: ['\u{1D15E}', 2], qq: ['\u{1D160}\u{1D160}', 1], dm: ['\u{1D15E}.', 3], sb: ['\u{1D15D}', 4], dcq: ['\u{1D15F}.\u{1D160}', 2], ssss: ['\u{1D161}\u{1D161}\u{1D161}\u{1D161}', 1], qr: ['\u{1D13D}', 1, 1] };
function rhythmBar(lv) { const keys = lv === 'easy' ? ['cr','mi','qq','qr'] : lv === 'med' ? ['cr','mi','qq','dm','dcq','qr'] : ['cr','qq','dcq','ssss','qr','mi']; let r = [], t = 0; while (t < 4) { const k = H.pick(keys.filter(x => RH[x][1] <= 4 - t)); r.push(k); t += RH[k][1]; } return r; }
function playRhythm(r) { const bt = 60 / 90; const a = H.ac(); for (let i = 0; i < 4; i++) H.click(a.currentTime + .05 + i * bt, i === 0); let t = 4 * bt; for (let i = 0; i < 4; i++) H.click(a.currentTime + .05 + t + i * bt, i === 0);
  r.forEach(k => { const v = RH[k]; const sub = k === 'qq' ? [.5, .5] : k === 'dcq' ? [1.5, .5] : k === 'ssss' ? [.25, .25, .25, .25] : [v[1]]; sub.forEach(d => { if (!v[2]) H.pluck(64, t + .05, .55, d * bt * .9); t += d * bt; }); }); }
function ear() {
  const types = pre.types || (lvl === 'easy' ? ['hilo','majmin','rhythm','melody'] : lvl === 'med' ? ['interval','chordq','cadence','melody','rhythm'] : ['interval','chordq','cadence','melody']);
  const t = H.pick(types); let play, opts, ans, why, title;
  if (t === 'hilo') { const a = 55 + Math.floor(Math.random() * 12); let b = a + H.pick([-5, -4, -3, -2, 2, 3, 4, 5]); title = 'Is the second note higher or lower than the first?'; opts = ['Higher', 'Lower']; ans = b > a ? 'Higher' : 'Lower'; play = () => { H.pluck(a, 0, .55); H.pluck(b, .8, .55); }; why = `The second note was ${Math.abs(b - a)} frets ${b > a ? 'above' : 'below'} the first. Sing both notes to feel whether your voice goes up or down.`; }
  if (t === 'majmin') { const r = 48 + Math.floor(Math.random() * 7); const q = H.pick(['', 'm']); title = 'Is this chord major or minor?'; opts = ['Major', 'Minor']; ans = q ? 'Minor' : 'Major'; play = () => { H.triadPlay(r, q, 0); H.triadPlay(r, q, 1.4); }; why = q ? 'Minor chords have a minor 3rd (3 frets above the root), which sounds sadder or darker.' : 'Major chords have a major 3rd (4 frets above the root), which sounds bright and happy.'; }
  if (t === 'interval') { const set = lvl === 'med' ? [3, 4, 5, 7, 12] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; const i = H.pick(set); const r = 50 + Math.floor(Math.random() * 8); title = 'Name the interval (played melodically, then together).'; const pool = H.shuffle(set.filter(x => x !== i)).slice(0, 3); opts = H.shuffle([i, ...pool]).map(x => H.INTERVALS[x][0]); ans = H.INTERVALS[i][0]; play = () => { H.pluck(r, 0, .5); H.pluck(r + i, .7, .5); H.pluck(r, 1.5, .4); H.pluck(r + i, 1.5, .4); }; why = `It was a ${H.INTERVALS[i][0].toLowerCase()} (${i} semitones). Song hook: ${H.INTERVALS[i][2]}.`; }
  if (t === 'chordq') { const set = lvl === 'med' ? [[0, 'Major'], [1, 'Minor'], [9, 'Dominant 7']] : [[0, 'Major'], [1, 'Minor'], [9, 'Dominant 7'], [10, 'Major 7'], [11, 'Minor 7'], [2, 'Diminished'], [3, 'Augmented']]; const [ci, lab] = H.pick(set); const ty = H.CTYPES[ci]; const r = 48 + Math.floor(Math.random() * 6); title = 'What type of chord is this?'; opts = H.shuffle(set.map(x => x[1])).slice(0, 4); if (!opts.includes(lab)) opts[0] = lab; opts = H.shuffle(opts); ans = lab;
    play = () => { [0, 1.6].forEach(w => { H.pluck(r - 12, w, .35); ty[2].forEach((s, i) => H.pluck(r + s, w + .03 * (i + 1), .32)); }); ty[2].forEach((s, i) => H.pluck(r + s, 3.2 + i * .3, .4)); };
    why = { Major: 'Bright and stable: root, major 3rd, 5th.', Minor: 'Darker: the 3rd is lowered by one fret.', 'Dominant 7': 'Bluesy, restless: a major chord plus a ♭7 that wants to resolve.', 'Major 7': 'Dreamy and soft: the 7th sits just one fret below the octave.', 'Minor 7': 'Mellow, smooth minor sound with a ♭7.', Diminished: 'Tense and spooky: two minor 3rds stacked.', Augmented: 'Floaty and unresolved: two major 3rds stacked.' }[lab]; }
  if (t === 'cadence') { const set = lvl === 'med' ? [['Perfect', [4, 0]], ['Imperfect', [0, 4]]] : [['Perfect', [4, 0]], ['Plagal', [3, 0]], ['Imperfect', [0, 4]], ['Interrupted', [4, 5]]]; const [lab, pr] = H.pick(set); const kc = H.keyChords('C', 'maj'); title = 'Which cadence ends this phrase?'; opts = set.map(x => x[0]); ans = lab;
    play = () => { [0, 3, 4].forEach((c, n) => H.triadPlay(kc[c].m, kc[c].q, n * .8, .3)); pr.forEach((c, n) => H.triadPlay(kc[c].m, kc[c].q, 2.6 + n * .9, .34)); };
    why = { Perfect: 'V to I: it sounds finished, like a full stop.', Plagal: 'IV to I: the soft "Amen" ending.', Imperfect: 'Ends on V: it sounds unfinished, like a question.', Interrupted: 'V to vi: you expect home but land on a minor chord. Surprise!' }[lab]; }
  if (t === 'melody') { const n = lvl === 'easy' ? 3 : lvl === 'med' ? 4 : 6; const strs = lvl === 'easy' ? [0] : lvl === 'med' ? [0, 1] : [0, 1, 2]; const frs = lvl === 'easy' ? [0, 1, 3] : [0, 1, 2, 3, 5];
    const mk = () => Array.from({ length: n }, () => [H.pick(strs), H.pick(frs)]); const real = mk(); const fake = () => { const c = real.map(x => [...x]); const i = 1 + Math.floor(Math.random() * (n - 1)); let nf; do nf = H.pick(frs); while (nf === c[i][1]); c[i][1] = nf; return c; };
    const tabTxt = mel => strs.map(s => `${H.SNAME[s]}|${mel.map(x => x[0] === s ? String(x[1]).padEnd(3, '-') : '---').join('')}|`).join('\n');
    const opArr = H.shuffle([real, fake(), fake()]); title = 'Melodic recall: which TAB matches the melody?'; opts = opArr.map(tabTxt); ans = tabTxt(real);
    play = () => real.forEach((x, i) => H.pluck(H.OPEN[x[0]] + x[1], i * .55, .55)); why = 'Follow the shape: does each note go up, down or stay the same? Then check the size of each jump.'; }
  if (t === 'rhythm') { const r = rhythmBar(lvl); let r2; do r2 = rhythmBar(lvl); while (r2.join() === r.join()); title = 'Rhythm recall: after the 4 count-in clicks, which rhythm did you hear?'; const txt = rr => rr.map(k => RH[k][0]).join('  '); opts = H.shuffle([txt(r), txt(r2)]); ans = txt(r); play = () => playRhythm(r); why = 'Clap along while counting "1 2 3 4". Long notes (minims) last 2 counts; pairs of quavers split one count.'; }
  let done = false;
  H.$('#pxBody').innerHTML = `<p class="lead">${title}</p>${H.kid('Press Play. You can listen as many times as you like (in the exam you hear it twice).')}
  <button class="btn" id="eP" style="font-size:20px">▶ Play</button><div class="qopt" id="eO" style="${t === 'melody' || t === 'rhythm' ? 'grid-template-columns:repeat(auto-fit,minmax(220px,1fr))' : ''}">${opts.map(o => `<button style="${t === 'melody' ? 'font-family:ui-monospace,monospace;white-space:pre;font-size:15px;text-align:left;padding:10px' : t === 'rhythm' ? 'font-family:Noto Music;font-size:30px' : ''}">${H.esc(o)}</button>`).join('')}</div>
  <button class="btn g" id="eN" style="margin-top:10px">Next test</button>`;
  H.$('#eP').onclick = play; H.$('#eN').onclick = ear;
  H.$('#eO').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = b.textContent === ans; H.$$('#eO button').forEach(x => { if (x.textContent === ans) x.classList.add('ok'); else if (x === b) x.classList.add('no'); }); fb(ok, (ok ? '' : `The answer was highlighted in green. `) + why); });
}

/* ---------- 7 General musicianship questions ---------- */
const INSTR = {
 easy: [['Which string is the thickest?', 'String 6 (low E)', ['String 1 (high e)', 'String 3 (G)', 'String 2 (B)'], 'String 6 is the fattest and lowest. String 1 is the thinnest.'], ['What do you turn to tune a string?', 'The tuning peg (machine head)', ['The bridge', 'The volume knob', 'The fret'], 'Tuning pegs tighten (higher) or loosen (lower) the string.'], ['What does a "0" mean in TAB?', 'Play the open string', ['Rest for one beat', 'Mute the string', 'Play fret 10'], '0 means no fret: let the open string ring.'], ['Where should your fretting finger press?', 'Just behind the fret wire', ['Right on top of the fret wire', 'In the middle between frets', 'On the headstock'], 'Just behind the fret needs the least pressure and buzzes least.']],
 med: [['How would you get a brighter tone on an electric guitar?', 'Select the bridge pickup', ['Select the neck pickup', 'Turn the tone knob down', 'Use a capo'], 'The bridge pickup sits where the string moves less, catching more treble.'], ['What is palm muting?', 'Resting the picking hand on the strings by the bridge', ['Pressing all strings with the fretting hand', 'Using a capo', 'Turning the amp off'], 'The palm lightly damps the strings for a chunky, short sound.'], ['What does a capo on fret 2 do to a G chord shape?', 'It sounds as A', ['It sounds as F', 'It stays G', 'It sounds as G♯'], 'Each fret raises the pitch by a semitone: G up two semitones = A.'], ['What is the difference between a hammer-on and a pull-off?', 'Hammer-on goes up in pitch, pull-off goes down', ['They are the same', 'Hammer-on uses the pick', 'Pull-off needs a bend'], 'Both avoid picking the second note: hammer-ons go to a higher fret, pull-offs to a lower one.']],
 hard: [['What is an artificial harmonic?', 'Fretting a note and touching the string 12 frets higher while plucking', ['Touching the 12th fret without fretting', 'Bending a note a tone', 'Using a pinch with the pick only'], 'Fretting moves the "nut", so the harmonic point moves too, 12 frets above the fretted note.'], ['Why do players use rest strokes (apoyando)?', 'For a fuller, stronger melody tone', ['To play chords faster', 'To mute bass strings only', 'To tune the guitar'], 'The finger pushes into the string and rests on the next one, giving a rounder, louder tone.'], ['What does a noise gate do?', 'Silences the signal below a threshold to cut hum', ['Adds distortion', 'Changes pitch', 'Adds echo'], 'It closes when you are not playing, removing hiss and hum from high-gain sounds.'], ['What causes a note to sound out of tune higher up the neck, even when the open strings are in tune?', 'Poor intonation (saddle position)', ['The volume knob', 'Old picks', 'The strap height'], 'Intonation is set by moving the saddles so the 12th-fret note matches the 12th-fret harmonic.']],
};
function gmq() {
  const ts = lvl === 'easy' ? H.pick([[4, 4], [3, 4]]) : H.pick([[4, 4], [3, 4], [2, 4], [6, 8]]);
  const notesPool = lvl === 'easy' ? [30,31,32,33,34,35,36] : [27,28,29,30,31,32,33,34,35,36,37,38,39];
  const durs = ts[1] === 8 ? [[1.5], [1, .5], [.5, .5, .5], [3]] : lvl === 'easy' ? [[1], [2], [1, 1]] : [[1], [2], [.5, .5], [3], [1.5, .5]];
  const beats = ts[0] * 4 / ts[1]; const music = []; for (let b = 0; b < 2; b++) { let t = 0; while (t < beats - 1e-6) { const g = H.pick(durs.filter(d => d.reduce((a, x) => a + x, 0) <= beats - t + 1e-6)); g.forEach(d => { music.push({ d: H.pick(notesPool), dur: d }); t += d; }); } if (b === 0) music.push({ bar: 1 }); }
  const real = music.filter(x => !x.bar); const hi = H.pick(real); hi.hl = 1;
  const dynSym = H.pick(H.SYMBOLS.filter(s => s.c.startsWith('Dynamics') && (lvl !== 'easy' || ['Debut', 'Grade 1'].includes(s.gr))));
  const valName = d => ({ 4: 'semibreve (4 beats)', 3: 'dotted minim (3 beats)', 2: 'minim (2 beats)', 1.5: 'dotted crotchet (1½ beats)', 1: 'crotchet (1 beat)', .5: 'quaver (½ beat)' })[d];
  const symPool = H.SYMBOLS.filter(s => lvl === 'easy' ? ['Debut', 'Grade 1', 'Grade 2'].includes(s.gr) : lvl === 'med' ? ['Grade 2', 'Grade 3', 'Grade 4', 'Grade 5'].includes(s.gr) : true);
  const sym = H.pick(symPool); const term = H.pick(H.TERMS);
  const hiName = H.LET[hi.d % 7];
  const Q = [
    { q: `What does the time signature ${ts[0]}/${ts[1]} mean?`, a: ts[1] === 8 ? `${ts[0]} quaver beats per bar, felt as ${ts[0] / 3} dotted-crotchet beats` : `${ts[0]} crotchet beats per bar`, o: ts[1] === 8 ? ['6 crotchet beats per bar', '8 beats per bar', '3 minim beats per bar'] : [`${ts[0] + 1} crotchet beats per bar`, `${ts[0]} quaver beats per bar`, `${ts[0]} minim beats per bar`], why: 'The top number counts the beats; the bottom number says which note is one beat (4 = crotchet, 8 = quaver).' },
    { q: 'Name the orange note.', a: hiName, o: H.shuffle(H.LET.filter(l => l !== hiName)).slice(0, 3), why: `It sits on ${posDesc(hi.d)}. ${mnem(hi.d)}` },
    { q: 'What is the orange note\'s value?', a: valName(hi.dur), o: H.shuffle(Object.values({ 4: 'semibreve (4 beats)', 3: 'dotted minim (3 beats)', 2: 'minim (2 beats)', 1.5: 'dotted crotchet (1½ beats)', 1: 'crotchet (1 beat)', .5: 'quaver (½ beat)' }).filter(x => x !== valName(hi.dur))).slice(0, 3), why: 'Open notehead = minim or semibreve; filled with a stem = crotchet; with a flag = quaver; a dot adds half again.' },
    { q: `The piece is marked ${dynSym.n.split(':')[0]}. What does it mean?`, a: dynSym.d, o: H.shuffle(H.SYMBOLS.filter(s => s.c.startsWith('Dynamics') && s.n !== dynSym.n)).slice(0, 3).map(s => s.d), why: dynSym.k, glyph: dynSym.g, defs: Object.fromEntries(H.SYMBOLS.filter(s => s.c.startsWith('Dynamics')).map(s => [s.d, s.n])) },
    lvl === 'easy' ? { q: 'What is this symbol?', a: sym.n, o: H.shuffle(symPool.filter(s => s.n !== sym.n)).slice(0, 3).map(s => s.n), why: sym.d, glyph: sym.g, defs: Object.fromEntries(symPool.map(s => [s.n, s.d])) } : H.pick([{ q: 'What is this symbol?', a: sym.n, o: H.shuffle(symPool.filter(s => s.n !== sym.n)).slice(0, 3).map(s => s.n), why: sym.d, glyph: sym.g, defs: Object.fromEntries(symPool.map(s => [s.n, s.d])) }, { q: `What does "${term[0]}" mean?`, a: term[2], o: H.shuffle(H.TERMS.filter(x => x[0] !== term[0])).slice(0, 3).map(x => x[2]), why: term[3], defs: Object.fromEntries(H.TERMS.map(x => [x[2], x[0]])) }]),
  ];
  const iq = H.pick(INSTR[lvl]); Q.push({ q: iq[0], a: iq[1], o: iq[2], why: iq[3] });
  const five = [Q[0], Q[1], Q[2], H.pick([Q[3], Q[4]]), Q[5]]; let i = 0, right = 0;
  H.$('#pxBody').innerHTML = `<p class="lead">Look at this short piece, then answer five questions, like the end of a Rockschool exam (four about the music, one about your instrument).</p><div class="card w" style="max-width:720px">${H.staffSVG(music, { ts: [String(ts[0]), String(ts[1])], sp: 44, end: 1 })}<p class="note">Marked: <span style="font-size:28px">${dynSym.g}</span> at the start.</p><button class="btn sm g" id="gHear">Hear the piece</button></div><div id="gQ" style="margin-top:12px"></div>`;
  H.$('#gHear').onclick = () => { let t = 0; real.forEach(n => { H.pluck(H.writtenToMidi(n.d) - 12, t, .5, n.dur * .6); t += n.dur * .6; }); };
  const show = () => { const q = five[i]; const opts = H.shuffle([q.a, ...q.o.slice(0, 3)]); let done = false;
    H.$('#gQ').innerHTML = `<p><span class="tag o">Question ${i + 1} of 5</span></p>${q.glyph && q.q.startsWith('What is this') ? `<div class="symbox" style="width:110px;height:90px;font-size:44px">${q.glyph}</div>` : ''}<h4>${q.q}</h4><div class="qopt">${opts.map(o => `<button>${H.esc(o)}</button>`).join('')}</div>`;
    H.$('#gQ .qopt').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || done) return; done = true; const ok = b.textContent === q.a; if (ok) right++;
      H.$$('#gQ .qopt button').forEach(x => { if (x.textContent === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
      const chosen = q.defs && q.defs[b.textContent] ? ` You chose "${H.esc(b.textContent)}", which is ${H.esc(q.defs[b.textContent])}.` : '';
      fb(ok, (ok ? '' : `The answer is "${H.esc(q.a)}".${chosen} `) + q.why + `<div class="row" style="margin-top:8px"><button class="btn sm" id="gNext">${i < 4 ? 'Next question' : 'See result'}</button></div>`);
      H.$('#gNext').onclick = () => { i++; H.$('#pxFb').innerHTML = ''; if (i < 5) show(); else { H.$('#gQ').innerHTML = `<div class="card"><h3>${right} / 5</h3><p>${right === 5 ? 'Full marks! Distinction-level musicianship.' : right >= 3 ? 'Good work. Read the explanations for the ones you missed.' : 'Keep practising: try the Symbols and Grades chapters, then have another go.'}</p><button class="btn" id="gAgain">New piece</button></div>`; H.$('#gAgain').onclick = gmq; } }; }); };
  show();
}

/* ---------- 8 Improvise ---------- */
const PROGS = {
 easy: { name: 'A minor groove', scale: [0, 3, 5, 7, 10], root: 9, sname: 'A minor pentatonic', chords: [['Am', 'x02210', [9, 0, 4]], ['G', '320003', [7, 11, 2]], ['Am', 'x02210', [9, 0, 4]], ['G', '320003', [7, 11, 2]]] },
 med: { name: '12-bar blues in A', scale: [0, 3, 5, 6, 7, 10], root: 9, sname: 'A blues scale', chords: [['A7', 'x02020', [9, 1, 4, 7]], ['A7', 'x02020', [9, 1, 4, 7]], ['A7', 'x02020', [9, 1, 4, 7]], ['A7', 'x02020', [9, 1, 4, 7]], ['D7', 'xx0212', [2, 6, 9, 0]], ['D7', 'xx0212', [2, 6, 9, 0]], ['A7', 'x02020', [9, 1, 4, 7]], ['A7', 'x02020', [9, 1, 4, 7]], ['E7', '020100', [4, 8, 11, 2]], ['D7', 'xx0212', [2, 6, 9, 0]], ['A7', 'x02020', [9, 1, 4, 7]], ['E7', '020100', [4, 8, 11, 2]]] },
 hard: { name: 'ii V I in C (jazz)', scale: [0, 2, 4, 5, 7, 9, 11], root: 0, sname: 'C major scale', chords: [['Dm7', 'xx0211', [2, 5, 9, 0]], ['G7', '320001', [7, 11, 2, 5]], ['Cmaj7', 'x32000', [0, 4, 7, 11]], ['Cmaj7', 'x32000', [0, 4, 7, 11]]] },
};
function impro() {
  const P = PROGS[pre.prog || lvl]; let cur = 0, stats = [0, 0, 0];
  const scalePcs = P.scale.map(s => (P.root + s) % 12);
  H.$('#pxBody').innerHTML = `<p class="lead"><b>${P.name}</b>: press Start, then tap notes on the fretboard to make up a solo. ${lvl === 'hard' ? 'The scale is hidden: listen and aim for chord tones!' : `Orange dots show the ${P.sname}.`}</p>${H.kid('Green = chord note (super safe). Orange = scale note (good for moving). Red = outside note (move it one fret!).')}
  <div class="row"><button class="btn" id="iGo">Start backing</button><span class="big" id="iCh" style="font-size:40px">${P.chords[0][0]}</span><span class="tag" style="background:var(--good)" id="iS0">Chord tones 0</span><span class="tag o" id="iS1">Scale notes 0</span><span class="tag" style="background:var(--bad)" id="iS2">Outside 0</span></div>
  <div class="fbwrap" id="iFB" style="margin-top:10px"></div>`;
  H.$('#iFB').innerHTML = H.fretboard({ frets: 12, minw: 760, mark: lvl === 'hard' ? null : (s, f, m) => scalePcs.includes(m % 12) ? { l: H.SH[m % 12], c: m % 12 === P.root ? '#b3261e' : '#c9a227' } : null });
  H.$('#iGo').onclick = () => { if (H.loopKind() === 'impro') { H.stopLoop(); return; } const bt = () => 60 / 92;
    H.startLoop(bt, () => P.chords.length * 4, (stp, t) => { const ci = Math.floor(stp / 4); const w = t - H.ac().currentTime; if (stp % 4 === 0) { H.pluck(H.OPEN[5 - [...P.chords[ci][1]].findIndex(c => c !== 'x')] + parseInt([...P.chords[ci][1]].find(c => c !== 'x'), 36) - 0, w, .4); } if (stp % 2 === 0) H.strum(H.parseFrets(P.chords[ci][1]), w + (stp % 4 === 2 ? 0 : .02), 'D', .18); H.click(t, stp % 4 === 0); }, () => { H.$('#iGo').textContent = 'Start backing'; }, 'impro', st2 => { cur = Math.floor(st2 / 4); H.$('#iCh').textContent = P.chords[cur][0]; });
    H.$('#iGo').textContent = 'Stop'; };
  H.bindBoard(H.$('#iFB'), (s, f, m) => { const ch = P.chords[cur]; const p = m % 12; const n = H.SH[p];
    const roleIdx = ch[2].indexOf(p); const roles = ['root', '3rd', '5th', '7th'];
    if (roleIdx >= 0) { stats[0]++; fb(null, `<b style="color:var(--good)">${n} is the ${roles[roleIdx]} of ${ch[0]}.</b> Chord tones sound strong: great notes to start or end a phrase on.`); }
    else if (scalePcs.includes(p)) { stats[1]++; fb(null, `<b style="color:var(--acc)">${n} is in the ${P.sname} but not in ${ch[0]}.</b> A passing note: lovely when you move on to a chord tone next.`); }
    else { stats[2]++; const up = (p + 1) % 12, dn = (p + 11) % 12; const fix = ch[2].includes(up) || scalePcs.includes(up) ? H.SH[up] + ' (one fret up)' : H.SH[dn] + ' (one fret down)'; fb(null, `<b style="color:var(--bad)">${n} is outside the ${P.sname}.</b> It clashes with ${ch[0]}. Outside notes can sound cool if you slide off them quickly, e.g. to ${fix}.`); }
    H.$('#iS0').textContent = 'Chord tones ' + stats[0]; H.$('#iS1').textContent = 'Scale notes ' + stats[1]; H.$('#iS2').textContent = 'Outside ' + stats[2]; });
}

/* ---------- 9 Find it on the neck ---------- */
function neck() {
  const nat = n => !n.includes('♯');
  let s, f, task, check;
  const strs = pre.strs || (lvl === 'easy' ? [0, 1, 2] : [0, 1, 2, 3, 4, 5]); const maxF = pre.maxF || (lvl === 'easy' ? 5 : 12);
  const mode = pre.mode || (lvl === 'hard' ? H.pick(['note', 'fifth', 'octave']) : lvl === 'med' ? H.pick(['note', 'octave']) : 'note');
  s = H.pick(strs);
  const cands = []; for (let ff = 0; ff <= maxF; ff++) { const n = H.SH[(H.OPEN[s] + ff) % 12]; if (lvl === 'hard' || nat(n)) cands.push(ff); } f = H.pick(cands); const m0 = H.OPEN[s] + f; const n0 = H.SH[m0 % 12];
  if (mode === 'note') { task = `Find <b>${n0}</b> on string ${s + 1} (${H.SNAME[s]})`; check = (ss, ff, m) => ss === s && m === m0; }
  if (mode === 'octave') { task = `The orange dot is ${n0}. Find the same note one octave higher or lower.`; check = (ss, ff, m) => Math.abs(m - m0) === 12; }
  if (mode === 'fifth') { task = `The orange dot is ${n0}. Find a note a perfect 5th higher (the power chord partner).`; check = (ss, ff, m) => m - m0 === 7; }
  H.$('#pxBody').innerHTML = `<p class="lead">${task}</p>${H.kid(mode === 'note' ? 'Count up from the open string: remember B to C and E to F have no fret in between.' : mode === 'octave' ? 'Octave shapes: two strings over and two frets up (or three frets on the B string).' : 'A perfect 5th is the power chord shape: one string over, two frets up.')}<div class="fbwrap" id="kFB"></div><button class="btn g" id="kNew" style="margin-top:10px">New task</button>`;
  H.$('#kFB').innerHTML = H.fretboard({ frets: maxF, minw: maxF === 5 ? 520 : 760, mark: mode === 'note' ? null : (ss, ff) => ss === s && ff === f ? { l: n0, c: '#c9a227' } : null });
  H.$('#kNew').onclick = neck; let done = false;
  H.bindBoard(H.$('#kFB'), (ss, ff, m) => { if (done) return; const gotN = H.SH[m % 12];
    if (check(ss, ff, m)) { done = true; fb(true, mode === 'note' ? `${n0} is at fret ${f} on string ${s + 1}. ${f >= 12 ? '' : `It also appears 12 frets higher.`}` : mode === 'octave' ? `${gotN} is 12 semitones ${m > m0 ? 'above' : 'below'} the dot: same letter, double ${m > m0 ? '' : 'or half '}the frequency.` : `${gotN} is 7 semitones above ${n0}: a perfect 5th. Together they make ${n0}5.`); setTimeout(neck, 2200); return; }
    if (mode === 'note') { if (ss !== s) return fb(false, `That is on string ${ss + 1}. The task asks for string ${s + 1} (${H.SNAME[s]}).`); const d = f - ff; return fb(false, `You pressed <b>${gotN}</b> at fret ${ff}. ${n0} is ${Math.abs(d)} fret${Math.abs(d) > 1 ? 's' : ''} ${d > 0 ? 'higher' : 'lower'}, because ${gotN} to ${n0} is ${Math.abs(d)} semitone${Math.abs(d) > 1 ? 's' : ''}.`); }
    const iv = m - m0; fb(false, `You pressed ${gotN}, which is ${Math.abs(iv)} semitones ${iv >= 0 ? 'above' : 'below'} ${n0}${Math.abs(iv) <= 12 ? ` (${H.INTERVALS[Math.abs(iv)][0].toLowerCase()})` : ''}. ${mode === 'octave' ? 'An octave is 12 semitones and has the same letter name.' : 'A perfect 5th is 7 semitones.'}`); });
}

const RUN = { note, sight, chord, scale, bar, ear, gmq, impro, neck };
const mount = (h, el, s, l, opts) => { H = h; pre = opts || {}; lvl = l || 'easy'; st = s; const S = STATIONS.find(x => x[0] === s);
  el.innerHTML = `<div class="card w" style="margin-top:16px;border:3px solid var(--acc)"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Try it: ${S[1]}</h3><span class="tag o" id="pxScore">Score: 0 / 0</span></div><div id="pxBody" style="margin-top:10px"></div><div id="pxFb"></div></div>`; RUN[s](); };
return {
 mount,
 render(h) { H = h; return `<p class="lead">Hands-on exercises that check your answer and explain why it is right or wrong. Choose a level, then a station.</p>
 <div class="g2"><div class="card"><h4>Rockschool (RSL) graded exams</h4><p class="adult">Three pieces, technical exercises, then unseen tests: sight reading or improvisation and interpretation (Debut to Grade 5), a quick study piece (Grades 6 to 8), two ear tests (such as melodic recall and rhythm or harmony recognition) and five general musicianship questions (four on music knowledge, one on your instrument).</p>${H.kid('Play your pieces, show your scales, then do some listening and answer five questions.')}</div>
 <div class="card"><h4>Trinity Rock & Pop and classical exams</h4><p class="adult">Rock & Pop: three songs (one a Technical Focus song) plus session skills: either playback (copying phrases heard over a backing track) or improvising over a chord chart. Trinity classical guitar adds technical work and supporting tests such as sight reading, aural and musical knowledge.</p>${H.kid('Play three songs, then copy or make up music over a backing track.')}</div></div>
 <p class="note">These are practice exercises in the style of the boards' tests, not official papers. Always check your board's current syllabus.</p>
 <h3 class="sec">1. Choose a level</h3><div class="chips" id="pxLv">${Object.entries(LV).map(([k, v]) => `<button class="chip ${k === lvl ? 'on' : ''}" data-l="${k}">${v}</button>`).join('')}</div>
 <h3 class="sec">2. Choose a station</h3><div class="grid" id="pxSt" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr))">${STATIONS.map(s => `<button class="card" data-s="${s[0]}" style="text-align:left;cursor:pointer;font:inherit;color:inherit"><h4 style="margin-bottom:2px">${s[1]}</h4><span class="note">${s[2]}</span><br><span class="tag" style="margin-top:6px">${s[3]}</span></button>`).join('')}</div>
 <div class="card w" style="margin-top:16px" id="pxPanel"><div class="row" style="justify-content:space-between"><h3 id="pxTitle" style="margin:0"></h3><span class="tag o" id="pxScore">This station: 0 / 0</span></div><div id="pxBody" style="margin-top:10px"></div><div id="pxFb"></div></div>`; },
 init(h) { H = h; pre = {};
  const go = () => { H.stopLoop(); const S = STATIONS.find(x => x[0] === st); H.$('#pxTitle').textContent = `${S[1]} · ${LV[lvl].split(' (')[0]}`; H.$('#pxFb').innerHTML = ''; const sc = score[st] || [0, 0]; H.$('#pxScore').textContent = `This station: ${sc[0]} / ${sc[1]}`; H.$$('#pxSt [data-s]').forEach(b => b.style.borderColor = b.dataset.s === st ? 'var(--acc)' : ''); H.$$('#pxSt [data-s]').forEach(b => b.style.borderWidth = b.dataset.s === st ? '3px' : ''); RUN[st](); };
  H.$('#pxLv').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; lvl = b.dataset.l; H.$$('#pxLv .chip').forEach(c => c.classList.toggle('on', c === b)); go(); });
  H.$('#pxSt').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; st = b.dataset.s; go(); H.$('#pxPanel').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  go(); }
};
})();
