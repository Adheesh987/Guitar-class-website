/* Backing tracks: piano, rhythm guitar, bass and drums in many styles and keys, at any speed.
   Everything is synthesised live in the browser, so the speed can change while it plays. */
window.BACKING = (() => {
let H, timer = null, st = null;
const NOTE_S = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], NOTE_F = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const KEYPC = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 5: [0, 7, 12], sus4: [0, 5, 7], sus2: [0, 2, 7], dim: [0, 3, 6] };
const DEG = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
/* Roman numeral -> { pc, q }. Uppercase major, lowercase minor, b = flat, then 7 / maj7 / 5 */
function roman(r, keyPc) { const m = r.match(/^(b|#)?([ivIV]+)(maj7|7|5|sus4|sus2|dim)?$/); if (!m) return { pc: keyPc, q: '' };
  const up = m[2] === m[2].toUpperCase(); let pc = (keyPc + DEG[m[2].toUpperCase()] + (m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0) + 12) % 12;
  let q = m[3] === '5' ? '5' : m[3] === 'maj7' ? 'maj7' : m[3] === '7' ? (up ? '7' : 'm7') : m[3] || (up ? '' : 'm'); return { pc, q, flat: m[1] === 'b' }; }
const flatKeys = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb'];
const chordName = (c, key) => (c.flat || flatKeys.includes(key) || /b/.test(key) ? NOTE_F : NOTE_S)[c.pc] + c.q;

/* ---------- styles ---------- */
// piano: [step, volume, beats held]; arp: arpeggio on every step; guitar: pattern per step (D down, U up, x chop, P palm-muted power, - rest) or 'boogie'; bass: [step, semitones above root]
const STYLES = [
  { id: 'pop', n: '🎹 Pop ballad', mode: 'maj', b: 4, u: 2, bpm: 76, prog: 'I V vi IV', groove: 'pop', piano: { arp: 1 }, guitar: null, bass: [[0, 0], [4, 0], [6, 7]], scale: 'Major pentatonic', kid: 'Soft piano picking out the notes. Great for chords or a gentle solo.' },
  { id: 'folk', n: '🔥 Campfire strum', mode: 'maj', b: 4, u: 2, bpm: 92, prog: 'I IV I V', groove: 'pop', piano: null, guitar: 'D-DU-UDU', bass: [[0, 0], [4, 7]], scale: 'Major pentatonic', kid: 'Acoustic guitar strumming. Strum along or pick the melody.' },
  { id: 'rock', n: '🤘 Rock', mode: 'maj', b: 4, u: 2, bpm: 112, prog: 'I bVII IV I', groove: 'rock', piano: null, guitar: 'PPPPPPPP', power: 1, bass: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]], scale: 'Minor pentatonic', kid: 'Chunky power chords and drums. Try your riffs or a pentatonic solo.' },
  { id: 'blues', n: '🎷 12-bar blues shuffle', mode: 'maj', b: 4, u: 3, bpm: 90, prog: 'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', groove: 'shuffle', piano: { c: [[3, .6, .6], [9, .6, .6]] }, guitar: 'boogie', bass: [[0, 0], [3, 4], [6, 7], [9, 9]], scale: 'Blues', kid: 'The classic 12 bars. Solo with the blues scale.' },
  { id: 'minor', n: '🌙 Minor pop', mode: 'min', b: 4, u: 2, bpm: 84, prog: 'i bVI bIII bVII', groove: 'hiphop', piano: { arp: 1 }, guitar: 'D---D-DU', bass: [[0, 0], [3, 0], [6, 0]], scale: 'Natural minor', kid: 'Moody and modern. Lovely with the natural minor scale.' },
  { id: 'funk', n: '🕺 Funk', mode: 'min', b: 4, u: 4, bpm: 98, prog: 'i7 i7 IV7 IV7', groove: 'funk', piano: null, guitar: 'x-xUx-xUx-xU-UxU', bass: [[0, 0], [3, 12], [6, 0], [8, 10], [10, 7], [14, 12]], scale: 'Dorian', kid: 'Tight chops on the 16ths. Try short, punchy notes with Dorian.' },
  { id: 'reggae', n: '🌴 Reggae', mode: 'maj', b: 4, u: 4, bpm: 76, prog: 'I IV V IV', groove: 'reggae', piano: { c: [[2, .5, .4], [6, .5, .4], [10, .5, .4], [14, .5, .4]] }, guitar: '--x---x---x---x-', bass: [[0, 0], [6, 7], [8, 0], [11, 4]], scale: 'Major pentatonic', kid: 'The "skank" is on the off-beats. Feel the space!' },
  { id: 'jazz', n: '🎺 Jazz ii–V–I', mode: 'maj', b: 4, u: 3, bpm: 110, prog: 'ii7 V7 Imaj7 Imaj7', groove: 'shuffle', drumVol: .55, piano: { c: [[0, .55, 1], [5, .5, .7]] }, guitar: null, bass: [[0, 0], [3, 4], [6, 7], [9, 10]], scale: 'Major', kid: 'Walking bass and jazzy chords. Try arpeggios of each chord.' },
  { id: 'bossa', n: '🌊 Bossa nova', mode: 'maj', b: 4, u: 4, bpm: 120, prog: 'Imaj7 Imaj7 ii7 V7', groove: 'bossa', drumVol: .6, piano: null, guitar: 'D--D--D---D--D--', soft: 1, bass: [[0, 0], [6, 7], [8, 7], [14, 0]], scale: 'Major', kid: 'Soft Brazilian groove. Play gently and smoothly.' },
  { id: 'waltz', n: '💃 Waltz (3/4)', mode: 'maj', b: 3, u: 2, bpm: 96, prog: 'I IV V I', groove: 'waltz', piano: { c: [[2, .5, .9], [4, .5, .9]] }, guitar: null, bass: [[0, 0]], scale: 'Major', kid: 'Count ONE two three. Bass on 1, chords on 2 and 3.' },
  { id: 'ballad68', n: '🕯️ 6/8 slow ballad', mode: 'maj', b: 6, u: 1, bpm: 120, prog: 'I vi IV V', groove: 'six8', piano: { arp: 1 }, guitar: null, bass: [[0, 0], [3, 7]], scale: 'Major', kid: 'Count 6 in each bar, rocking like a boat.' },
  { id: 'metal', n: '🔥 Metal', mode: 'min', b: 4, u: 4, bpm: 140, prog: 'i5 i5 bVI5 bVII5', groove: 'metal', piano: null, guitar: 'PPPPPPPPPPPPPPPP', power: 1, bass: [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0], [10, 0], [12, 0], [14, 0]], scale: 'Natural minor', kid: 'Fast palm-muted power chords. Keep it tight!' }];
const KEYS_MAJ = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb'], KEYS_MIN = ['A', 'E', 'D', 'B', 'G', 'C', 'F#'];

/* ---------- instruments ---------- */
let bus = null;
function buses() { const a = H.ac(); if (bus && bus.a === a) return bus; const mk = () => { const g = a.createGain(); g.connect(a.destination); return g; }; bus = { a, piano: mk(), guitar: mk(), bass: mk() }; return bus; }
function piano(midi, t, beats, vol) { const a = H.ac(), b = buses(); const f = 440 * Math.pow(2, (midi - 69) / 12); const dur = Math.max(.25, beats);
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * .32, t + .006); g.gain.exponentialRampToValueAtTime(vol * .12, t + .35); g.gain.exponentialRampToValueAtTime(.0008, t + dur + .5); lp.connect(g).connect(b.piano);
  [[1, 'triangle', 1], [2, 'sine', .35], [3, 'sine', .12]].forEach(([m, ty, v]) => { const o = a.createOscillator(); o.type = ty; o.frequency.value = f * m; const og = a.createGain(); og.gain.value = v; o.connect(og).connect(lp); o.start(t); o.stop(t + dur + .6); }); }
function bass(midi, t, beats, vol) { const a = H.ac(), b = buses(); const f = 440 * Math.pow(2, (midi - 69) / 12); const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * .55, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + Math.max(.2, beats * .9)); g.connect(b.bass);
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(g); ['sine', 'triangle'].forEach((ty, i) => { const o = a.createOscillator(); o.type = ty; o.frequency.value = f; const og = a.createGain(); og.gain.value = i ? .4 : 1; o.connect(og).connect(lp); o.start(t); o.stop(t + beats + .2); }); }
const voicing = c => { const iv = QUAL[c.q] || QUAL['']; let r = 48 + c.pc; if (r > 54) r -= 12; return iv.map(x => r + 12 + x).map(n => n > 74 ? n - 12 : n).sort((x, y) => x - y); };
function guitarFrets(c, power) { const nm = (c.flat ? NOTE_F : NOTE_S)[c.pc] + (power ? '5' : c.q); try { const ch = H.getChord(nm) || H.getChord(NOTE_F[c.pc] + (power ? '5' : c.q)) || H.getChord(NOTE_S[c.pc] + (c.q.startsWith('m') ? 'm' : '')); if (ch) return H.chordFrets(ch); } catch (e) {} return null; }

/* ---------- player ---------- */
function stop() { if (timer) { clearInterval(timer); timer = null; } if (st && st.onStop) st.onStop(); st = null; }
function start(cfg, ui) { stop(); const a = H.ac(); if (!a) return; const S = cfg.style; const keyPc = KEYPC[cfg.key]; const chords = S.prog.split(' ').map(r => roman(r, keyPc)); const steps = S.b * S.u;
  st = { cfg, ui, onStop: ui.stopped }; let next = a.currentTime + .12, step = -(cfg.countIn ? steps : 0), arpI = 0;
  const vol = k => cfg.on[k] ? cfg.vol[k] : 0;
  timer = setInterval(() => { if (!st) return; const bpm = cfg.bpm(); const sd = 60 / bpm / S.u; buses();
    bus.piano.gain.value = vol('piano'); bus.guitar.gain.value = vol('guitar') * 1.6; bus.bass.gain.value = vol('bass');
    if (next < a.currentTime - .06) next = a.currentTime + .03; /* skip beats missed while the device was busy */
    while (next < a.currentTime + .15) { const t = next, w = Math.max(0, t - a.currentTime);
      if (step < 0) { const s = steps + step; if (s % S.u === 0) H.click(t, s === 0); const n = (steps + step) / S.u; ui.at(t, { count: (steps + step) / S.u + 1 }); }
      else { const total = chords.length * steps; const pos = step % total, bar = Math.floor(pos / steps), s = pos % steps, c = chords[bar], nc = chords[(bar + 1) % chords.length];
        if (s === 0) ui.at(t, { bar, chord: chordName(c, cfg.key), next: chordName(nc, cfg.key), round: Math.floor(step / total) + 1 });
        if (s % S.u === 0) ui.at(t, { beat: s / S.u });
        // drums
        const G = (H.GROOVES || []).find(g => g.id === S.groove); const dv = vol('drums') * (S.drumVol || 1);
        if (G && G.b && dv > 0) { const gs = Math.round(s * (G.b * G.u) / steps); if (Math.abs(s * (G.b * G.u) / steps - gs) < .01) ['k', 's', 'g', 'h', 'o', 'c', 'r'].forEach(k => (G[k] || []).includes(gs) && H.drumHit(k, t, dv)); }
        // piano
        if (S.piano && vol('piano') > 0) { const v = voicing(c); if (S.piano.arp) { const pat = [0, 1, 2, 1, 3 % v.length, 2, 1, 2]; const n = v[pat[s % pat.length] % v.length] + (s === 0 ? -12 : 0); piano(n, t, S.u === 1 ? 1.2 : .9, s === 0 ? .9 : .6); }
          (S.piano.c || []).forEach(([cs, pv, pb]) => { if (cs === s) v.forEach(n => piano(n, t, pb * 60 / bpm, pv)); });
          if (S.piano.arp && s === 0) v.forEach(n => piano(n, t, 60 / bpm * S.b * .9, .28)); }
        // guitar
        if (S.guitar && vol('guitar') > 0) { if (S.guitar === 'boogie') { const r = 40 + ((c.pc - 4 + 12) % 12); const six = [0, 3, 6, 9].indexOf(s); if (six >= 0) { H.pluck(r, w, .5, sd * 2.4, bus.guitar); H.pluck(r + (six % 2 ? 9 : 7), w, .45, sd * 2.4, bus.guitar); } }
          else { const ch = S.guitar[s]; const fr = guitarFrets(c, S.power); if (ch && ch !== '-') { if (fr) { if (ch === 'x') H.strum(fr.map((f, i) => i < 2 || f < 0 ? -1 : f), w, 'D', .22, bus.guitar); else if (ch === 'P') H.strum(fr.map((f, i) => i > 2 ? -1 : f), w, 'D', .32, bus.guitar); else H.strum(fr, w, ch, S.soft ? .16 : ch === 'U' ? .2 : .28, bus.guitar); }
              else voicing(c).forEach(n => H.pluck(n - 12, w, .2, sd * 1.5, bus.guitar)); } } }
        // bass
        if (vol('bass') > 0) (S.bass || []).forEach(([bs, iv]) => { if (bs === s) bass(28 + ((c.pc - 4 + 12) % 12) + iv + 12, t, 60 / bpm * .9, .9); });
      }
      next += sd; step++; } }, 25);
}

/* ---------- page ---------- */
function render(h) { H = h;
  return `<h2>Backing tracks</h2><p class="lead">Piano, guitar, bass and drums that play along with you, in any key and at any speed. Pick a style, press Play, and jam!</p>
  <div class="bk-styles" id="bkStyles">${STYLES.map((s, i) => `<button type="button" class="bk-style ${i ? '' : 'on'}" data-s="${s.id}"><b>${s.n}</b><small>${s.b === 4 ? '4/4' : s.b === 3 ? '3/4' : '6/8'} · ${s.bpm} BPM</small></button>`).join('')}</div>
  <div class="card w bk-player"><div class="bk-top"><div class="bk-now"><small>Now</small><b id="bkNow">–</b></div><div class="bk-next"><small>Next</small><b id="bkNext">–</b></div><div class="bk-beats" id="bkBeats"></div></div>
   <div class="bk-chart" id="bkChart"></div>
   <div class="bk-ctl"><button class="btn bk-play" id="bkPlay" type="button">▶ Play</button>
    <label>Key<select id="bkKey"></select></label>
    <div class="bk-speed"><span>Speed</span><button class="btn sm g" type="button" data-sp="-5">−</button><input type="range" id="bkBpm" min="40" max="220" value="76"><button class="btn sm g" type="button" data-sp="5">+</button><b id="bkBpmV">76 BPM</b><span class="note" id="bkPct"></span></div>
    <div class="chips" id="bkQuick"><button class="chip" data-pct="50">🐢 50%</button><button class="chip" data-pct="75">🚶 75%</button><button class="chip on" data-pct="100">100%</button><button class="chip" data-pct="120">🚀 120%</button></div></div>
   <div class="bk-mix">${[['piano', '🎹 Piano'], ['guitar', '🎸 Guitar'], ['bass', '🎻 Bass'], ['drums', '🥁 Drums']].map(([k, n]) => `<div class="bk-ch"><label class="row" style="gap:6px"><input type="checkbox" data-on="${k}" checked> <b>${n}</b></label><input type="range" min="0" max="100" value="${k === 'drums' ? 70 : 80}" data-vol="${k}" aria-label="${n} volume"></div>`).join('')}
    <label class="row" style="gap:6px"><input type="checkbox" id="bkCount" checked> Count-in bar</label></div>
   <p class="note" id="bkKid"></p></div>
  <div class="g2"><div class="card"><h3>Chords in this track</h3><div id="bkChords"></div></div><div class="card"><h3>Scale to solo with</h3><div id="bkScale"></div></div></div>`; }
function init(h) { H = h; if (window.COURSE && COURSE.useH) COURSE.useH(h); let S = STYLES[0], key = 'C';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const cfg = () => ({ style: S, key, bpm: () => +$('#bkBpm').value, countIn: $('#bkCount').checked, on: Object.fromEntries($$('[data-on]').map(x => [x.dataset.on, x.checked])), vol: Object.fromEntries($$('[data-vol]').map(x => [x.dataset.vol, +x.value / 100])) });
  const live = () => { if (st) { st.cfg.on = cfg().on; st.cfg.vol = cfg().vol; } };
  const setBpm = v => { v = Math.max(40, Math.min(220, Math.round(v))); $('#bkBpm').value = v; $('#bkBpmV').textContent = v + ' BPM'; const pct = Math.round(v / S.bpm * 100); $('#bkPct').textContent = pct === 100 ? 'normal speed' : pct + '% of normal'; $$('#bkQuick .chip').forEach(c => c.classList.toggle('on', +c.dataset.pct === pct)); };
  const chordsNow = () => { const kp = KEYPC[key]; return S.prog.split(' ').map(r => chordName(roman(r, kp), key)); };
  const drawStyle = () => { const keys = S.mode === 'min' ? KEYS_MIN : KEYS_MAJ; if (!keys.includes(key)) key = keys[0];
    $('#bkKey').innerHTML = keys.map(k => `<option value="${k}" ${k === key ? 'selected' : ''}>${k.replace('#', '♯').replace(/^([A-G])b/, '$1♭')} ${S.mode === 'min' ? 'minor' : 'major'}</option>`).join('');
    const cs = chordsNow(); $('#bkChart').innerHTML = cs.map((c, i) => `<div data-bar="${i}"><small>${i + 1}</small><b>${c.replace('#', '♯')}</b></div>`).join('');
    $('#bkBeats').innerHTML = Array.from({ length: S.b }, (_, i) => `<span>${i + 1}</span>`).join('');
    $('#bkKid').textContent = S.kid; const uniq = [...new Set(cs)].map(c => c.replace(/maj7$/, 'maj7'));
    $('#bkChords').innerHTML = window.COURSE ? COURSE.block(['ch', uniq.join(' ')]) : uniq.join(' · ');
    const root = (S.mode === 'min' ? key : key).replace('Bb', 'A#').replace('Db', 'C#'); $('#bkScale').innerHTML = window.COURSE ? COURSE.block(['sc', root, S.scale, 12]) : S.scale;
    if (window.COURSE) COURSE.bindBlocks(document.querySelector('#main')); setBpm(S.bpm); };
  const ui = { at: (t, e) => { const d = Math.max(0, (t - H.ac().currentTime) * 1000); setTimeout(() => { if (!st) return;
      if (e.count) { $('#bkNow').textContent = 'Count ' + e.count; }
      if (e.chord) { $('#bkNow').textContent = e.chord.replace('#', '♯'); $('#bkNext').textContent = e.next.replace('#', '♯'); $$('#bkChart > div').forEach((x, i) => x.classList.toggle('on', i === e.bar)); }
      if (e.beat != null) $$('#bkBeats span').forEach((x, i) => x.classList.toggle('on', i === e.beat)); }, d); },
    stopped: () => { $('#bkPlay') && ($('#bkPlay').textContent = '▶ Play'); $$('#bkChart > div,#bkBeats span').forEach(x => x.classList.remove('on')); if ($('#bkNow')) { $('#bkNow').textContent = '–'; $('#bkNext').textContent = '–'; } } };
  $('#bkStyles').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const was = !!st; stop(); S = STYLES.find(x => x.id === b.dataset.s); $$('.bk-style').forEach(x => x.classList.toggle('on', x === b)); drawStyle(); if (was) $('#bkPlay').click(); };
  $('#bkKey').onchange = e => { key = e.target.value; const was = !!st; stop(); drawStyle(); if (was) $('#bkPlay').click(); };
  $('#bkPlay').onclick = () => { if (st) return stop(); start(cfg(), ui); $('#bkPlay').textContent = '■ Stop'; };
  $('#bkBpm').oninput = e => setBpm(+e.target.value);
  document.querySelector('.bk-speed').onclick = e => { const b = e.target.closest('[data-sp]'); if (b) setBpm(+$('#bkBpm').value + +b.dataset.sp); };
  $('#bkQuick').onclick = e => { const b = e.target.closest('[data-pct]'); if (b) setBpm(S.bpm * +b.dataset.pct / 100); };
  document.querySelector('.bk-mix').addEventListener('input', live); document.querySelector('.bk-mix').addEventListener('change', live);
  drawStyle(); }
return { render, init, stop, STYLES, _roman: roman, _name: chordName };
})();
