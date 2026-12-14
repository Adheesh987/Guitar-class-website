/* Course engine: grades, lesson packages, lesson renderer, quizzes, grade checks */
window.LESSONS = window.LESSONS || {};
window.COURSE = (() => {
let H;
const GR = [['debut','Debut','#2bb673'],['g1','Grade 1','#3a86ff'],['g2','Grade 2','#9b5de5'],['g3','Grade 3','#e63946'],['g4','Grade 4','#ff8c1a'],['g5','Grade 5','#0f9d8a'],['g6','Grade 6','#c2185b'],['g7','Grade 7','#1e2d52'],['g8','Grade 8','#b8860b']];
const prog = (() => { try { return JSON.parse(localStorage.getItem('gth-prog') || '{}'); } catch (e) { return {}; } })();
const save = () => { try { localStorage.setItem('gth-prog', JSON.stringify(prog)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- package art ---------- */
/* Package card artwork: an illustrated scene for the topic, with the package number and a tick when done. */
function artBox(topic, n, seed, done, label) { const art = window.ART ? ART.pkg(topic, seed, label) : boxSVG('#1e2d52', n, '♪', done);
  return `<span class="pkg-art">${art}<span class="pkg-num">${n}</span>${done ? '<span class="pkg-done" aria-label="Done">✓</span>' : ''}</span>`; }
function boxSVG(col, n, icon, done, gold) {
  const c = gold ? '#d4a017' : col;
  return `<svg viewBox="0 0 160 150" class="pkg-svg" aria-hidden="true">
  <ellipse cx="80" cy="140" rx="58" ry="7" fill="#000" opacity=".15"/>
  <rect x="24" y="58" width="112" height="80" rx="8" fill="${c}"/><rect x="24" y="58" width="112" height="80" rx="8" fill="url(#shade)"/>
  <rect x="72" y="58" width="16" height="80" fill="#fff8ec" opacity=".92"/>
  <g class="lid"><rect x="16" y="40" width="128" height="24" rx="7" fill="${c}"/><rect x="16" y="40" width="128" height="24" rx="7" fill="#fff" opacity=".18"/><rect x="72" y="40" width="16" height="24" fill="#fff8ec"/>
  <path d="M80 40 C 60 14, 38 22, 52 38 Z M80 40 C 100 14, 122 22, 108 38 Z" fill="#fff8ec" stroke="${c}" stroke-width="2"/><circle cx="80" cy="38" r="6" fill="#fff8ec" stroke="${c}" stroke-width="2"/></g>
  <circle cx="48" cy="100" r="19" fill="#fff8ec"/><text x="48" y="108" text-anchor="middle" font-size="${icon.length > 2 ? 13 : 22}" font-weight="800" fill="${c}" style="font-family:'Noto Music',Fraunces,sans-serif">${icon}</text>
  <text x="112" y="110" text-anchor="middle" font-size="30" font-weight="800" fill="#fff8ec" style="font-family:Fraunces,sans-serif">${n}</text>
  ${done ? `<g transform="translate(128 50)"><circle r="17" fill="#ffd23f" stroke="#fff" stroke-width="3"/><path d="M-8 0 L-2 7 L9 -6" fill="none" stroke="#131b2e" stroke-width="4" stroke-linecap="round"/></g>` : ''}
  <defs><linearGradient id="shade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs></svg>`;
}

/* ---------- pictures ---------- */
function keysSVG(hl = [], steps) {
  const W = ['C','D','E','F','G','A','B'], B = { 0: 'C♯', 1: 'D♯', 3: 'F♯', 4: 'G♯', 5: 'A♯' };
  const hs = hl.map(x => x.replace('#', '♯'));
  let s = `<svg viewBox="0 0 ${14 * 44 + 4} 190" width="100%" style="max-width:640px" role="img" aria-label="Piano keyboard">`;
  for (let o = 0; o < 2; o++) W.forEach((w, i) => { const x = 2 + (o * 7 + i) * 44; const on = hs.includes(w); s += `<rect x="${x}" y="2" width="42" height="150" rx="5" fill="${on ? '#c9a227' : '#f7f6f2'}" stroke="#131b2e" stroke-width="2"/><text x="${x + 21}" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="${on ? '#fff' : '#131b2e'}">${w}</text>`; });
  for (let o = 0; o < 2; o++) Object.entries(B).forEach(([i, n]) => { const x = 2 + (o * 7 + +i) * 44 + 30; const on = hs.includes(n) || hs.includes(n.replace('♯', '')) && false; s += `<rect x="${x}" y="2" width="26" height="92" rx="4" fill="${hs.includes(n) ? '#c9a227' : '#131b2e'}"/>`; });
  if (steps) { const seq = steps.split(' '); let x = 2 + 21; seq.forEach((t, i) => { const w = t === 'S' ? 44 : 88; s += `<path d="M${x} 166 q ${w / 2} 18 ${w} 0" fill="none" stroke="#c9a227" stroke-width="2.5"/><text x="${x + w / 2}" y="186" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${t}</text>`; x += t === 'S' ? 44 : 88; }); }
  return s + '</svg>';
}
function handSVG(t) {
  const fin = (x, y, h, lab, rot = 0, col = '#e9b98e') => `<g transform="rotate(${rot} ${x} ${y + h})"><rect x="${x - 13}" y="${y}" width="26" height="${h}" rx="13" fill="${col}" stroke="#8a5a3c" stroke-width="2"/><circle cx="${x}" cy="${y + 15}" r="12" fill="#fff" stroke="#c9a227" stroke-width="3"/><text x="${x}" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="800" fill="#131b2e">${lab}</text></g>`;
  if (t === 'pick') return `<svg viewBox="0 0 320 200" width="100%" style="max-width:360px" role="img" aria-label="Holding a pick"><rect x="60" y="70" width="150" height="100" rx="40" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/><path d="M200 120 q 60 -10 70 20 q -20 20 -70 10z" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/><path d="M240 112 L 290 128 L 248 150 Z" fill="#c9a227" stroke="#131b2e" stroke-width="2"/><path d="M150 70 q 60 -20 80 40" fill="none" stroke="#8a5a3c" stroke-width="2"/><text x="20" y="30" font-size="15" font-weight="800" fill="currentColor">Thumb pad on top, side of index finger below,</text><text x="20" y="50" font-size="15" font-weight="800" fill="currentColor">only the tip of the pick showing</text></svg>`;
  if (t === 'pima') return `<svg viewBox="0 0 320 240" width="100%" style="max-width:360px" role="img" aria-label="p i m a fingers"><rect x="90" y="130" width="150" height="100" rx="40" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/>${fin(115, 50, 95, 'i')}${fin(150, 30, 110, 'm')}${fin(185, 40, 100, 'a')}${fin(218, 70, 75, 'c')}${fin(80, 120, 70, 'p', -50)}<text x="160" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">p thumb · i index · m middle · a ring · c little</text></svg>`;
  return `<svg viewBox="0 0 320 240" width="100%" style="max-width:360px" role="img" aria-label="Fretting hand finger numbers"><rect x="90" y="130" width="150" height="100" rx="40" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/>${fin(115, 50, 95, '1')}${fin(150, 30, 110, '2')}${fin(185, 40, 100, '3')}${fin(218, 70, 75, '4')}${fin(80, 120, 70, 'T', -50)}<text x="160" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">1 index · 2 middle · 3 ring · 4 little · T thumb</text></svg>`;
}
function poseSVG(t) {
  const cl = t === 'classical';
  return `<svg viewBox="0 0 340 260" width="100%" style="max-width:380px" role="img" aria-label="${cl ? 'Classical' : 'Casual'} sitting position">
  <rect x="60" y="150" width="110" height="12" rx="4" fill="#8a5a3c"/><rect x="66" y="162" width="8" height="80" fill="#8a5a3c"/><rect x="156" y="162" width="8" height="80" fill="#8a5a3c"/><rect x="60" y="70" width="10" height="90" fill="#8a5a3c"/>
  <circle cx="110" cy="40" r="22" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/><path d="M110 62 L 108 145" stroke="#3a86ff" stroke-width="26" stroke-linecap="round"/>
  <path d="M108 148 L 175 150 L ${cl ? '178 215' : '180 240'}" stroke="#131b2e" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  ${cl ? '<rect x="160" y="216" width="46" height="24" rx="3" fill="#c9a227"/><text x="183" y="254" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">footstool</text>' : ''}
  <g transform="rotate(${cl ? -40 : -12} 175 135)"><ellipse cx="160" cy="135" rx="38" ry="30" fill="#d0611a"/><ellipse cx="200" cy="135" rx="28" ry="23" fill="#d0611a"/><circle cx="196" cy="135" r="8" fill="#131b2e"/><rect x="220" y="129" width="105" height="12" fill="#1b2540"/><rect x="322" y="124" width="22" height="22" rx="4" fill="#1b2540"/></g>
  <path d="M110 80 L 165 130" stroke="#e9b98e" stroke-width="12" stroke-linecap="round"/><path d="M112 78 L ${cl ? '230 70' : '255 115'}" stroke="#e9b98e" stroke-width="12" stroke-linecap="round"/>
  <text x="200" y="24" font-size="14" font-weight="800" fill="currentColor">${cl ? 'Guitar on LEFT leg' : 'Guitar on RIGHT leg'}</text><text x="200" y="42" font-size="14" font-weight="800" fill="currentColor">${cl ? 'neck raised to eye level' : 'neck slightly raised'}</text><text x="200" y="60" font-size="14" font-weight="800" fill="currentColor">back straight</text></svg>`;
}
function waveSVG(t) {
  const W = 600, Hh = 140, m = Hh / 2; let d = '';
  for (let x = 0; x <= W; x += 3) { let y = Math.sin(x / 600 * Math.PI * 2 * 4); if (t === 'clip') y = Math.max(-.6, Math.min(.6, y * 1.6)); if (t === 'comp') y = y * (x < 300 ? 1 : .5) ; if (t === 'loud') y = y * (x < 300 ? .35 : 1); if (t === 'dist') y = Math.tanh(y * 4) * .8; d += (x ? 'L' : 'M') + x + ' ' + (m - y * 55); }
  const lab = { sine: 'A clean sound wave: smooth and round', clip: 'Clipping: the tops are chopped off (harsh distortion)', comp: 'After compression: loud parts turned down to match', loud: 'Quiet then loud: the size of the wave is the volume', dist: 'Distortion: the wave is squared off on purpose for a rock sound' }[t];
  let s = `<svg viewBox="0 0 ${W} ${Hh + 30}" width="100%" style="max-width:620px" role="img" aria-label="${lab}"><line x1="0" x2="${W}" y1="${m}" y2="${m}" stroke="var(--line)"/>`;
  if (t === 'clip') s += `<line x1="0" x2="${W}" y1="${m - 33}" y2="${m - 33}" stroke="var(--bad)" stroke-dasharray="5 4"/><line x1="0" x2="${W}" y1="${m + 33}" y2="${m + 33}" stroke="var(--bad)" stroke-dasharray="5 4"/>`;
  return s + `<path d="${d}" fill="none" stroke="#c9a227" stroke-width="3"/><text x="0" y="${Hh + 24}" font-size="15" font-weight="700" fill="currentColor">${lab}</text></svg>`;
}
function ladderSVG() {
  const nm = ['Root','m2','M2','m3','M3','P4','Tritone','P5','m6','M6','m7','M7','Octave'];
  let s = `<svg viewBox="0 0 900 120" width="100%" style="min-width:640px" role="img" aria-label="Intervals on one string">`;
  s += `<line x1="20" x2="880" y1="50" y2="50" stroke="#e63946" stroke-width="4"/>`;
  nm.forEach((n, i) => { const x = 30 + i * 70; s += `<line x1="${x + 35}" x2="${x + 35}" y1="30" y2="70" stroke="#cfc6b6" stroke-width="3"/><circle cx="${x}" cy="50" r="16" fill="${[0, 7, 12].includes(i) ? '#c9a227' : '#1b2540'}"/><text x="${x}" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${i}</text><text x="${x}" y="96" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">${n}</text>`; });
  return s + `<text x="20" y="18" font-size="13" fill="currentColor">Fret number on one string = number of semitones from the open note</text></svg>`;
}
function cofSVG(sel = 'C') { sel = sel.replace('#', '\u266F');
  const K = H.COF; let s = `<svg viewBox="0 0 300 300" width="100%" style="max-width:320px" role="img" aria-label="Circle of fifths">`;
  K.forEach((k, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; const on = k[0] === sel; s += `<circle cx="${150 + 115 * Math.cos(a)}" cy="${150 + 115 * Math.sin(a)}" r="22" fill="${on ? '#c9a227' : 'var(--panel)'}" stroke="var(--line)"/><text x="${150 + 115 * Math.cos(a)}" y="${156 + 115 * Math.sin(a)}" text-anchor="middle" font-size="17" font-weight="800" fill="${on ? '#fff' : 'currentColor'}">${k[0]}</text><text x="${150 + 70 * Math.cos(a)}" y="${154 + 70 * Math.sin(a)}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${k[2] > 0 ? k[2] + '♯' : k[2] < 0 ? -k[2] + '♭' : '0'}</text>`; });
  return s + `<text x="150" y="146" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">clockwise</text><text x="150" y="162" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">adds a sharp</text></svg>`;
}

/* ---------- parsers ---------- */
const parseStaff = str => str.trim().split(/\s+/).map(t => { if (t === '|') return { bar: 1 }; const m = t.match(/^([A-G])(#|b|n)?(\d)(?:\/([\d.]+))?$/); if (!m) return null; return { d: H.dia(m[1], +m[3]), acc: m[2] === '#' ? '♯' : m[2] === 'b' ? '♭' : m[2] === 'n' ? '♮' : '', dur: m[4] ? +m[4] : 1, lab: m[1] + (m[2] === '#' ? '♯' : m[2] === 'b' ? '♭' : '') }; }).filter(Boolean);
const staffMidi = n => H.writtenToMidi(n.d, n.acc) - 12;
const parseTab = str => str.trim().split(/\s+/).map(t => t === '|' ? null : t.split('+').map(p => p.split(':').map(Number)));

/* ---------- strum player ---------- */
function strumWidget(id, pat, chord) {
  return `<div class="card w"><div class="row"><b>Pattern:</b><span class="tag o">${chord}</span><button class="btn sm" data-strum="${id}" data-pat="${pat}" data-ch="${chord}">▶ Play</button><label class="row" style="gap:6px">BPM <input type="number" value="80" min="40" max="160" id="${id}b" style="width:84px"></label></div>
  <div class="strum" id="${id}" style="margin-top:10px;grid-template-columns:repeat(${pat.length},minmax(0,1fr))">${[...pat].map((c, i) => `<div><div class="ar">${c === 'D' ? '↓' : c === 'U' ? '↑' : c === 'x' ? '×' : ' '}</div><div class="muted">${pat.length === 6 ? ['1','&','2','&','3','&'][i] : ['1','&','2','&','3','&','4','&'][i] || ''}</div></div>`).join('')}</div></div>`;
}

/* ---------- block renderer ---------- */
let wid = 0;
function block(b) {
  const [t, a, c, d] = b; const id = 'w' + (wid++);
  switch (t) {
    case 'p': return `<p class="adult">${a}</p>`;
    case 'k': return H.kid(a);
    case 'h': return `<h3 class="sec">${a}</h3>`;
    case 'tip': return `<div class="card" style="border-left:6px solid var(--acc)"><b>Teacher tip:</b> ${a}</div>`;
    case 'list': return `<ul>${a.map(x => `<li style="margin:4px 0">${x}</li>`).join('')}</ul>`;
    case 'steps': return `<ol>${a.map(x => `<li style="margin:6px 0">${x}</li>`).join('')}</ol>`;
    case 'fb': { const marks = {}; (a || '').trim().split(/\s+/).filter(Boolean).forEach(tk => { const [s, f, l] = tk.split(':'); marks[(+s - 1) + ',' + f] = { l: (l || '').replace('*', '').replace('#', '♯'), c: (l || '').includes('*') ? '#c9a227' : '#1b2540' }; });
      return `<figure class="card w" style="margin:10px 0"><div class="fbwrap" data-fb>${H.fretboard({ frets: c || 12, minw: (c || 12) <= 5 ? 520 : 760, mark: (s, f) => marks[s + ',' + f] || null })}</div>${d ? `<figcaption class="note">${d}</figcaption>` : ''}</figure>`; }
    case 'ch': return `<div class="chordgrid" style="margin:10px 0" data-chs>${a.split(' ').map(n => { const ch = H.CHORDS.find(x => x.n === n); return ch ? `<div class="chordcard" data-n="${esc(n)}" tabindex="0" role="button"><b>${n.replace('#', '♯')}</b>${H.chordSVG(ch)}<div class="note">Tap to hear</div></div>` : ''; }).join('')}</div>`;
    case 'st': { const notes = parseStaff(a); return `<figure class="card w" style="margin:10px 0"><div class="scroll"><div style="min-width:${Math.min(900, 120 + notes.length * 46)}px">${H.staffSVG(notes.map(n => n.bar ? n : { ...n, lab: c === 'nolab' ? '' : n.lab }), { ts: d ? d.split('/') : null, sp: 46, end: 1 })}</div></div><button class="btn sm g" data-play-staff="${esc(a)}">▶ Hear it</button></figure>`; }
    case 'tab': { const ev = parseTab(a); let x = 70; const g = 16; let s = `<svg viewBox="0 0 ${Math.max(300, 90 + ev.length * 46)} 120" width="100%" style="max-width:${Math.max(300, 90 + ev.length * 46) * 1.4}px">`; for (let i = 0; i < 6; i++) s += `<line x1="6" x2="${Math.max(300, 90 + ev.length * 46) - 6}" y1="${14 + i * g}" y2="${14 + i * g}" stroke="currentColor"/>`; s += `<text x="12" y="${14 + g * 1.3}" font-size="15" font-weight="800" fill="currentColor">T</text><text x="12" y="${14 + g * 2.8}" font-size="15" font-weight="800" fill="currentColor">A</text><text x="12" y="${14 + g * 4.3}" font-size="15" font-weight="800" fill="currentColor">B</text>`;
      ev.forEach(e => { if (!e) { s += `<line x1="${x - 18}" x2="${x - 18}" y1="14" y2="${14 + g * 5}" stroke="currentColor"/>`; return; } e.forEach(([st, f]) => { const y = 14 + (st - 1) * g; s += `<rect x="${x - 10}" y="${y - 9}" width="20" height="18" fill="var(--panel2)"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">${f}</text>`; }); x += 46; });
      return `<figure class="card w" style="margin:10px 0"><div class="scroll">${s}</svg></div>${c ? `<figcaption class="note">${c}</figcaption>` : ''}<button class="btn sm g" data-play-tab="${esc(a)}">▶ Hear it</button></figure>`; }
    case 'strum': return strumWidget(id, a, c || 'G');
    case 'sc': return `<figure class="card w" style="margin:10px 0"><h4>${a.replace('#', '♯')} ${c}</h4><div class="fbwrap" data-scale="${esc(a)}|${esc(c)}|${d || 12}"></div><button class="btn sm g" data-play-scale="${esc(a)}|${esc(c)}">▶ Hear it</button></figure>`;
    case 'keys': return `<figure class="card w" style="margin:10px 0">${keysSVG(a ? a.split(' ') : [], c)}${d ? `<figcaption class="note">${d}</figcaption>` : ''}</figure>`;
    case 'hand': return `<figure class="card w" style="margin:10px 0;text-align:center">${handSVG(a)}</figure>`;
    case 'pose': return `<figure class="card w" style="margin:10px 0;text-align:center">${poseSVG(a)}</figure>`;
    case 'gtr': { const g = H.guitarSVG(a); return `<figure class="card w" style="margin:10px 0"><div class="scroll">${g.svg}</div><ol style="columns:2 200px;padding-left:0;list-style:none;margin:10px 0 0">${g.key}</ol></figure>`; }
    case 'rh': { const R = Object.fromEntries(H.RHYTHM.map(r => [r[0], r])); const items = a.split(',').map(x => x.replace('_', ' ')); return `<figure class="card w" style="margin:10px 0"><div class="row" style="gap:18px">${items.map(n => { const r = R[n]; const gk = { Semibreve: 'w', 'Dotted minim': 'dh', Minim: 'h', 'Dotted crotchet': 'dq', Crotchet: 'q', Quaver: 'e', Semiquaver: 's' }[r[0]]; return r ? `<div style="text-align:center"><div style="min-width:60px">${gk && window.GAMES ? GAMES.icon(gk) : `<span class="mus" style="font-size:46px;line-height:1.2">${r[2]}</span>`}</div><div class="note"><b>${r[0]}</b><br>${r[4]} beat${r[4] === 1 ? '' : 's'}</div></div>` : ''; }).join('')}</div><button class="btn sm g" data-play-rh="${esc(a)}">▶ Hear the rhythm</button></figure>`; }
    case 'sym': return `<div class="grid" style="margin:10px 0">${a.split('|').map(n => { const s = H.SYMBOLS.find(x => x.n.toLowerCase().startsWith(n.toLowerCase())); return s ? `<div class="card"><div class="symcard"><div class="symbox">${s.g}</div><div><h4>${PLAIN && s.pn ? s.pn : s.n}</h4><p class="adult">${PLAIN && s.pd ? s.pd : s.d}</p>${H.kid(s.k)}</div></div></div>` : ''; }).join('')}</div>`;
    case 'flow': return `<div class="flow" style="margin:10px 0">${a.split('>').map(x => `<span class="box">${x}</span>`).join('<span class="ar">→</span>')}</div>`;
    case 'wave': return `<figure class="card w" style="margin:10px 0">${waveSVG(a)}</figure>`;
    case 'ladder': return `<figure class="card w scroll" style="margin:10px 0">${ladderSVG()}</figure>`;
    case 'cof': return `<figure class="card w" style="margin:10px 0;text-align:center">${cofSVG(a)}</figure>`;
    case 'tbl': return `<div class="card w scroll" style="margin:10px 0"><table class="stack"><thead><tr>${a[0].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${a.slice(1).map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'met': return `<div class="card w row"><b>Metronome</b><input type="range" min="20" max="1200" value="${a || 70}" id="${id}r" style="max-width:240px"><b id="${id}v">${a || 70}</b> BPM<button class="btn sm" data-met="${id}">Start</button></div>`;
    case 'chords2': return block(['ch', a]);
    case 'try': return `<div data-try="${a}" data-lv="${c || 'easy'}" data-pre='${esc(JSON.stringify(d || {}))}'></div>`;
    case 'link': return `<a class="btn sm g" href="#${a}" style="text-decoration:none;display:inline-flex;align-items:center;margin:4px 0">${c || 'Open tool'}</a>`;
    case 'studio': return window.STUDIO ? `<div class="card w studioMod" style="margin:10px 0;border:3px solid #9b5de5"><span class="tag" style="background:#9b5de5">Live studio tool</span>${STUDIO.render(H, a.split(','))}</div>` : '';
    case 'rhg': return window.GAMES ? `<div style="max-width:130px;margin:8px 0">${GAMES.icon(a)}</div>` : '';
    case 'url': return /^https:\/\//.test(a) ? `<img src="${esc(a)}" alt="" style="max-width:100%;max-height:240px;border-radius:10px;margin:8px 0">` : '';
    case 'symg': { const s = H.SYMBOLS.find(x => x.n === a); return s ? `<div class="symbox" style="width:110px;height:90px;font-size:44px;margin:8px 0">${s.g}</div>` : ''; }
    case 'img': return `<figure class="card w" style="margin:10px 0;text-align:center">${a}</figure>`;
  }
  return '';
}
function bindBlocks(root) {
  H.$$('[data-fb]', root).forEach(el => H.bindBoard(el));
  H.$$('[data-chs]', root).forEach(el => el.addEventListener('click', e => { const c = e.target.closest('.chordcard'); if (!c) return; const ch = H.CHORDS.find(x => x.n === c.dataset.n); H.strum(H.chordFrets(ch), 0, 'D', .4); H.strum(H.chordFrets(ch), .9, 'D', .3); }));
  H.$$('[data-play-staff]', root).forEach(b => b.onclick = () => { let t = 0; parseStaff(b.dataset.playStaff).filter(n => !n.bar).forEach(n => { H.pluck(staffMidi(n), t, .5, n.dur * .6 + .1); t += n.dur * .6; }); });
  H.$$('[data-play-tab]', root).forEach(b => b.onclick = () => { let t = 0; parseTab(b.dataset.playTab).filter(Boolean).forEach(e => { e.forEach(([s, f]) => H.pluck(H.OPEN[s - 1] + f, t, .45)); t += .5; }); });
  H.$$('[data-play-rh]', root).forEach(b => b.onclick = () => { const R = Object.fromEntries(H.RHYTHM.map(r => [r[0], r])); const bt = 60 / 80; let t = .05; const a = H.ac(); for (let i = 0; i < 4; i++) H.click(a.currentTime + .05 + i * bt, i === 0); t = 4 * bt + .05; b.dataset.playRh.split(',').map(x => x.replace('_', ' ')).forEach(n => { H.tone(392, t, R[n][4] * bt * .9); t += R[n][4] * bt; }); });
  H.$$('[data-scale]', root).forEach(el => { const [r, n, fr] = el.dataset.scale.split('|'); const root = r.replace('#', '♯').replace(/^([A-G])b/, '$1♭'); const sc = H.SCALES.find(x => x.n === n) || H.SCALES.find(x => x.n.startsWith(n)); if (!sc) return; const rp = H.rootPc(root); const degs = H.degreesFor(sc.s); const names = sc.s.length === 12 ? sc.s.map(s => H.nn(rp + s)) : sc.s.map((s, i) => H.spell(root, s, degs[i][0])); const pcs = sc.s.map(s => (rp + s) % 12);
    el.innerHTML = H.fretboard({ frets: +fr, minw: +fr <= 5 ? 520 : 760, mark: (s, f, m) => { const i = pcs.indexOf(m % 12); return i < 0 ? null : { l: names[i], c: i === 0 ? '#c9a227' : '#1b2540' }; } }); H.bindBoard(el); });
  H.$$('[data-play-scale]', root).forEach(b => b.onclick = () => { const [r, n] = b.dataset.playScale.split('|'); const sc = H.SCALES.find(x => x.n === n) || H.SCALES.find(x => x.n.startsWith(n)); const root = r.replace('#', '♯').replace(/^([A-G])b/, '$1♭'); let base = 40 + ((H.rootPc(root) - 4 + 12) % 12); if (base < 45) base += 12; const up = [...sc.s.map(s => base + s), base + 12]; [...up, ...up.slice(0, -1).reverse()].forEach((m, i) => H.pluck(m, i * .26, .5, .5)); });
  H.$$('[data-strum]', root).forEach(b => b.onclick = () => { if (H.loopKind() === 'ls' + b.dataset.strum) { H.stopLoop(); return; } const pat = b.dataset.pat; const ch = H.CHORDS.find(c => c.n === b.dataset.ch); const fr = H.chordFrets(ch); const grid = H.$('#' + b.dataset.strum);
    H.startLoop(() => 60 / (+H.$('#' + b.dataset.strum + 'b').value || 80) / (pat.length === 6 && b.dataset.six ? 3 : 2), () => pat.length, (st, t) => { const c = pat[st]; const w = t - H.ac().currentTime; if (st === 0) H.click(t, true); if (c === 'D') H.strum(fr, w, 'D', .34); else if (c === 'U') H.strum(fr.map((f, i) => i < 2 ? -1 : f), w, 'U', .24); else if (c === 'x') [0, 1, 2].forEach(i => H.tone(200 + i * 50, w + i * .006, .03, .08, 'square')); }, () => { b.textContent = '▶ Play'; H.$$('div', grid).forEach(d => d.classList.remove('hit')); }, 'ls' + b.dataset.strum, st => [...grid.children].forEach((d, i) => d.classList.toggle('hit', i === st)));
    b.textContent = '■ Stop'; });
  H.$$('[data-met]', root).forEach(b => { const id = b.dataset.met; const r = H.$('#' + id + 'r'); r.oninput = () => H.$('#' + id + 'v').textContent = r.value; b.onclick = () => { if (H.loopKind() === 'm' + id) { H.stopLoop(); return; } H.startLoop(() => 60 / +r.value, () => 4, (st, t) => H.click(t, st === 0), () => b.textContent = 'Start', 'm' + id, () => {}); b.textContent = 'Stop'; }; });
  if (H.$('.studioMod', root)) STUDIO.init(H);
  const tr = H.$('[data-try]', root); if (tr && window.PRACTICE) PRACTICE.mount(H, tr, tr.dataset.try, tr.dataset.lv, JSON.parse(tr.dataset.pre || '{}'));
}

/* ---------- quiz ---------- */
/* a question's picture must not give the answer away: no chord names, scale titles, sign names or note letters */
function qPic(b) { const t = b[0];
  if (t === 'ch') return `<div class="chordgrid" style="margin:10px 0">${String(b[1]).split(' ').map(n => { const ch = H.CHORDS.find(x => x.n === n); return ch ? `<div class="chordcard">${H.chordSVG(ch)}</div>` : ''; }).join('')}</div>`;
  if (t === 'sym') { const s = H.SYMBOLS.find(x => x.n.toLowerCase().startsWith(String(b[1]).split('|')[0].toLowerCase())); return s ? `<div class="symbox" style="width:120px;height:96px;font-size:46px;margin:8px auto">${s.g}</div>` : ''; }
  if (t === 'sc') return `<figure class="card w" style="margin:10px 0"><div class="fbwrap" data-scale="${esc(b[1])}|${esc(b[2])}|${b[3] || 12}"></div><button class="btn sm g" data-play-scale="${esc(b[1])}|${esc(b[2])}">▶ Hear it</button></figure>`;
  if (t === 'st') return block(['st', b[1], 'nolab', b[3]]);
  return block(b); }
function quizHTML(qs, key) {
  return `<div id="quiz" data-key="${key}">${qs.map((q, i) => `<div class="card" style="margin:10px 0" data-qi="${i}"><p><span class="tag o">Q${i + 1}</span> <span class="tag">1 mark</span> <b>${q[0]}</b></p>${q[4] ? qPic(q[4]) : ''}<div class="qopt">${H.shuffle([q[1], ...q[2].split('|')]).map(o => `<button>${o}</button>`).join('')}</div><div class="qfb"></div></div>`).join('')}<div class="card w" id="qsum"><b>Answer every question to finish this package.</b></div></div>`;
}
function bindQuiz(root, qs, onDone) {
  const res = {};
  H.$$('[data-qi]', root).forEach(card => { const q = qs[+card.dataset.qi]; card.querySelector('.qopt').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || res[card.dataset.qi] != null) return; const ok = b.innerHTML === q[1] || b.textContent === q[1].replace(/<[^>]+>/g, ''); res[card.dataset.qi] = ok;
    card.querySelectorAll('.qopt button').forEach(x => { if (x.innerHTML === q[1] || x.textContent === q[1].replace(/<[^>]+>/g, '')) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
    card.querySelector('.qfb').innerHTML = `<p style="margin-top:10px"><b style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? '✔ Correct!' : `✘ Not quite. You chose "${b.innerHTML}". The answer is "${q[1]}".`}</b> ${q[3]}</p>`;
    const n = Object.keys(res).length; if (n === qs.length) { const sc = Object.values(res).filter(Boolean).length; onDone(sc, qs.length); } }); });
}
const stars = (s, t) => s / t >= .9 ? 3 : s / t >= .6 ? 2 : s ? 1 : 0;

/* ---------- views ---------- */

/* ---------- topics (instead of weeks) ---------- */
const TOPICS = [
  ['studio', '🎛', 'Studio', /^Studio/],
  ['review', '⭐', 'Review', /review|Grade Check/i],
  ['basics', '🎸', 'Guitar basics', /meet your guitar|hold it|hands and fingers|strings and tuning|capo|stagecraft|performance|tone production|tone colours/i],
  ['rhythm', '🥁', 'Rhythm', /pulse|beat|quaver|semiquaver|rests|compound|triplet|syncopation|swing|shuffle|odd time|polyrhythm|hemiola|metric|rubato/i],
  ['reading', '📖', 'Reading music', /staff|TAB|ledger|clef|sight reading|road map|first notes|music words|loud, soft|feeling/i],
  ['chords', '🎼', 'Chords & strumming', /chord|strum|power|barre|palm mut|fingerpick|travis|CAGED|voicing|inversion|triad|rasgueado/i],
  ['scales', '🎵', 'Scales & soloing', /scale|pentatonic|mode|arpeggio|improvis|blues|bebop|whole tone|riff/i],
  ['tech', '✋', 'Techniques', /hammer|pull-off|picking|bend|vibrato|slide|harmonic|legato|tapping|pinch|rake|sweep|tremolo|ghost|whammy|campanella|ornament|extended/i],
  ['theory', '🧠', 'Theory', /.*/]];
const topicOf = l => TOPICS.find(t => t[3].test(l.t)) || TOPICS[TOPICS.length - 1];

/* ---------- tap-to-explain words ---------- */
const TIPS = (() => { const m = new Map(); const add = (w, d) => { if (w && d && !m.has(w.toLowerCase())) m.set(w.toLowerCase(), [w, d]); };
  [['semitone', 'The smallest step in music: one fret on the guitar.'], ['tone', 'Two semitones: a jump of two frets.'], ['octave', 'The same note, higher or lower: 12 frets up sounds like the same note.'],
   ['chord', 'Three or more notes played together.'], ['scale', 'A ladder of notes going up or down in order.'], ['root', 'The home note a chord or scale is named after.'],
   ['interval', 'The distance between two notes.'], ['key signature', 'The sharps or flats at the start of the music that tell you the key.'], ['sharp', 'Raises a note by one fret (one semitone).'],
   ['flat', 'Lowers a note by one fret (one semitone).'], ['natural', 'Cancels a sharp or flat.'], ['bar', 'A small box of beats in the music, split by bar lines.'],
   ['beat', 'The steady pulse you tap your foot to.'], ['time signature', 'Two numbers at the start: top = beats in a bar, bottom = what kind of note gets one beat.'], ['tempo', 'How fast the music goes.'],
   ['riff', 'A short catchy pattern that repeats.'], ['power chord', 'A strong 2-note chord (root and 5th) used in rock.'], ['barre', 'One finger presses several strings at once, like a moving capo.'],
   ['fret', 'The metal strips on the neck. Press just behind one to make a note.'], ['strum', 'Brush the pick or fingers across the strings.'], ['TAB', 'Six lines for the six strings, with numbers telling you which fret to press.'],
   ['staff', 'Five lines where notes are written. Higher on the staff = higher sound.'], ['ledger line', 'A tiny extra line for notes above or below the staff.'], ['rest', 'A sign that means stay silent for a while.'],
   ['tie', 'A curved line joining two same notes: play once, hold for both.'], ['triplet', 'Three notes squeezed into the time of two.'], ['syncopation', 'Playing on the off-beat, between the main beats.'],
   ['swing', 'Playing pairs of notes long-short, like a bouncy walk.'], ['shuffle', 'A swung, bouncy blues rhythm.'], ['pentatonic', 'A five-note scale that sounds good for solos.'],
   ['major', 'A bright, happy sound.'], ['minor', 'A darker, sadder sound.'], ['relative minor', 'The minor key that shares the same notes as a major key.'],
   ['harmonic', 'A bell-like note made by touching the string lightly over a fret wire.'], ['vibrato', 'Wobbling a note a little to make it sing.'], ['bend', 'Pushing a string sideways to make the note higher.'],
   ['hammer-on', 'Making a note by hammering a finger down, without picking.'], ['pull-off', 'Making a note by flicking a finger off the string.'], ['palm muting', 'Resting the side of your picking hand on the strings for a chunky, muted sound.'],
   ['capo', 'A clip that presses all the strings at one fret so songs go higher.'], ['cadence', 'Two chords that end a musical sentence, like a full stop or comma.'], ['tonic', 'The home note or home chord of a key.'],
   ['dominant', 'The 5th chord of a key. It wants to go home to the tonic.'], ['inversion', 'A chord with a different note at the bottom.'], ['triad', 'A 3-note chord: root, 3rd and 5th.'],
   ['dynamics', 'How loud or soft to play.'], ['accent', 'Play this note stronger.'], ['melody', 'The tune you could sing.'], ['rhythm', 'The pattern of long and short sounds.'],
   ['pitch', 'How high or low a sound is.'], ['amplifier', 'The box that makes an electric guitar loud.'], ['pickup', 'The magnets under the strings that turn vibration into a signal.'],
   ['nut', 'The small strip at the top of the neck where the strings sit.'], ['bridge', 'Where the strings are held on the body.'], ['soundhole', 'The round hole in an acoustic guitar body.'],
   ['open string', 'A string played without pressing any fret.'], ['metronome', 'A clicking machine that keeps a steady beat.'], ['chromatic', 'Moving one fret at a time.'],
   ['anacrusis', 'A pickup: a note or two before the first full bar.'], ['broken chord', 'Playing the notes of a chord one at a time.'], ['transpose', 'Move music higher or lower into a new key.']].forEach(([w, d]) => add(w, d));
  try { (typeof GLOSS !== 'undefined' ? GLOSS : []).forEach(g => add(g[0], g[3])); } catch (e) {}
  return m; })();
function addTips(root) { if (!root) return; const words = [...TIPS.keys()].sort((a, b) => b.length - a.length); if (!words.length) return;
  const re = new RegExp('\\b(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(s|es)?\\b', 'i'); const used = new Set();
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest('h2,h3,h4,button,a,.tw,.kid,table,svg,label,.quiz,.game,select,option,code') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(n => { let t = n.nodeValue; const frag = document.createDocumentFragment(); let changed = false; let m;
    while ((m = re.exec(t))) { const key = m[1].toLowerCase(); if (used.has(key)) { frag.appendChild(document.createTextNode(t.slice(0, m.index + m[0].length))); t = t.slice(m.index + m[0].length); continue; }
      used.add(key); changed = true; frag.appendChild(document.createTextNode(t.slice(0, m.index))); const sp = document.createElement('span'); sp.className = 'tw'; sp.tabIndex = 0; sp.setAttribute('role', 'button'); sp.dataset.tip = TIPS.get(key)[1]; sp.textContent = m[0]; frag.appendChild(sp); t = t.slice(m.index + m[0].length); }
    if (!changed) return; frag.appendChild(document.createTextNode(t)); n.parentNode.replaceChild(frag, n); }); }

let PLAIN = false; const LOW = ['debut', 'g1', 'g2', 'g3']; const namesFor = gid => LOW.includes(gid) ? 'us' : 'both';
function gradeOf(id) { return GR.find(g => g[0] === id) || GR[0]; }
function landing(gid) {
  const g = gradeOf(gid); const L = LESSONS[g[0]] || [];
  const done = L.filter((_, i) => prog[g[0] + '-' + (i + 1)]).length;
  return `<h2>Lesson packages</h2><p class="lead">Pick a topic, then tap a lesson. Each one has a simple lesson, games and a quiz. Finish the grade with the gold Final Test.</p>
  <div class="chips" id="cgChips">${GR.map(x => `<a class="chip ${x[0] === g[0] ? 'on' : ''}" href="#course-${x[0]}" style="text-decoration:none;color:inherit;${x[0] === g[0] ? `background:${x[2]};border-color:${x[2]};color:#fff` : ''}">${x[1]}</a>`).join('')}</div>
  <div class="card w" style="margin:14px 0;border-left:8px solid ${g[2]}"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${g[1]}</h3><span class="tag o">${done} of ${L.length} packages done</span></div>${H.kid(H.GRADES.find(x => x.id === g[0]).kid)}<div style="height:12px;border-radius:6px;background:var(--panel);overflow:hidden"><div style="height:100%;width:${L.length ? done / L.length * 100 : 0}%;background:${g[2]}"></div></div></div>
  ${window.VIDEOS ? VIDEOS.gradeBox(H, g[0]) : ''}
  <div class="lib-filters"><div class="chips" id="stChips" role="group" aria-label="Show"><button class="chip on" data-st="all" type="button">All</button><button class="chip" data-st="todo" type="button">To do</button><button class="chip" data-st="done" type="button">✔ Done</button></div><div class="chips" id="dfChips" role="group" aria-label="Difficulty"><button class="chip on" data-df="all" type="button">Any level</button><button class="chip" data-df="1" type="button">🟢 Starter</button><button class="chip" data-df="2" type="button">🟡 Core</button><button class="chip" data-df="3" type="button">🔴 Stretch</button></div></div>
  <div class="chips topic-chips" id="tpChips" role="group" aria-label="Pick a topic"><button class="chip on" data-tp="all" type="button">All topics</button>${['basics', 'rhythm', 'reading', 'chords', 'scales', 'tech', 'theory', 'review', 'studio'].map(id => TOPICS.find(t => t[0] === id)).filter(t => L.some(l => topicOf(l) === t)).map(t => `<button class="chip" data-tp="${t[0]}" type="button">${t[1]} ${t[2]}</button>`).join('')}</div>
  <div class="pkgs">${L.map((l, i) => { const k = g[0] + '-' + (i + 1); const tp = topicOf(l); const df = l.studio ? 2 : 1 + Math.min(2, Math.floor(i / Math.max(1, L.length / 3))); return `<a class="pkg" data-tp="${tp[0]}" data-st="${prog[k] ? 'done' : 'todo'}" data-df="${df}" href="#course-${k}" aria-label="${tp[2]}: ${esc(l.t)}"><span class="pkg-df d${df}">${['', 'Starter', 'Core', 'Stretch'][df]}</span>${artBox(tp[0], l.studio ? 'S' : i + 1, i + GR.indexOf(g) * 3, !!prog[k], tp[2])}<span class="pkg-w">${tp[1]} ${tp[2]}</span><b>${l.t}</b>${prog[k] ? `<span class="pkg-s">${'★'.repeat(prog[k])}${'☆'.repeat(3 - prog[k])}</span>` : ''}</a>`; }).join('')}
  <a class="pkg" href="#course-${g[0]}-check" aria-label="Final Test">${artBox('review', '★', GR.indexOf(g), !!prog[g[0] + '-check'], 'Final Test')}<span class="pkg-w">⭐ Final Test</span><b>${g[1]} Final Test</b>${prog[g[0] + '-check'] ? `<span class="pkg-s">${'★'.repeat(prog[g[0] + '-check'])}${'☆'.repeat(3 - prog[g[0] + '-check'])}</span>` : ''}</a>
  <a class="pkg" href="#course-${g[0]}-exam" aria-label="Exam practice room">${artBox('exam', '🎓', GR.indexOf(g), false, 'Exam practice')}<span class="pkg-w">🎓 Exam practice</span><b>Sight reading, ear tests & more</b></a></div>
  <p class="note">Progress is saved. Tip for class: tap a topic above to see only those lessons. Words with a dotted line can be tapped for a simple explanation.</p>`;
}
const CX = () => window.GTH_CONTENT || {};
const nl2br = t => esc(t).replace(/\n/g, '<br>');
function bankQs(gid, n, all) { const B = (window.QBANK || {})[gid] || []; const hid = new Set(CX().hidden || []); const idx = all ? B.map((_, i) => i) : B.length ? [((n - 1) * 2) % B.length, ((n - 1) * 2 + 1) % B.length] : []; return [...new Set(idx)].filter(i => !hid.has(`b:x-${gid}-${i}`)).map(i => B[i]); }
function pkgQs(gid, n, l) { const hid = new Set(CX().hidden || []); return l.q.filter((q, i) => !hid.has(`b:${gid}-${n}-${i}`)).concat((CX().questions || []).filter(q => q.pkg === gid + '-' + n).map(q => q.item)); }
/* Extra questions made only from what is shown in this package (its tables, signs, chords, scales, TAB and notes).
   Lesson quizzes and lesson games never use other topics: mixing topics is kept for the Final Test. */
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const txt = x => String(x == null ? '' : x).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function pkgExtra(gid, l) { const out = [], low = LOW.includes(gid); const B = l.b || []; const add = (q, a, o, e, blk) => { o = [...new Set(o.map(txt))].filter(x => x && x !== a).slice(0, 3); if (a && o.length >= 2) out.push([q, a, o.join('|'), e, blk].filter(x => x !== undefined)); };
  B.forEach(b => { const t = b[0];
    if (t === 'tbl' && Array.isArray(b[1]) && b[1].length >= 4) { const [hd, ...rows] = b[1]; const R = rows.map(r => r.map(txt)).filter(r => r[0] && r[1] && r[0].length <= 40 && r[1].length <= 70);
      shuf(R).slice(0, 2).forEach(r => { add(`From the lesson: "${r[0]}" goes with...`, r[1], R.filter(x => x !== r).map(x => x[1]), `${r[0]}: ${r[1]}.`); });
      shuf(R).slice(0, 1).forEach(r => { if (r[1].length <= 50) add(`From the lesson: which ${txt(hd[0]).toLowerCase() || 'one'} goes with "${r[1]}"?`, r[0], R.filter(x => x !== r).map(x => x[0]), `${r[1]} goes with ${r[0]}.`); }); }
    if (t === 'sym') { const names = String(b[1]).split('|'); const S = names.map(nm => H.SYMBOLS.find(x => x.n === nm)).filter(Boolean); const nm = x => low && x.pn ? x.pn : x.n;
      S.forEach(x => { const others = S.filter(y => y !== x).map(nm).concat(H.SYMBOLS.filter(y => y.c === x.c && y !== x && (!low || !/dynamic/i.test(y.c))).map(nm)); add('Which sign is this?', nm(x), shuf(others), low && x.pd ? x.pd : txt(x.d).slice(0, 140), ['sym', x.n]); }); }
    if (t === 'ch') { const cs = String(b[1]).split(/\s+/).filter(Boolean); const pool = ['C', 'G', 'D', 'A', 'E', 'Am', 'Em', 'Dm', 'F', 'E5', 'A5', 'D5', 'G5', 'A7', 'E7', 'D7', 'B7', 'Bm', 'C7', 'G7'];
      shuf(cs).slice(0, 2).forEach(c => add('Which chord is this?', c, shuf(cs.filter(x => x !== c).concat(pool.filter(x => x !== c && x[0] !== c[0]))), `Look at the dots: this is ${c}.`, ['ch', c])); }
    if (t === 'sc') { const names = ['Major (Ionian)', 'Natural minor', 'Minor pentatonic', 'Major pentatonic', 'Blues']; add('Which scale is shown on the fretboard?', `${b[1]} ${b[2]}`, shuf(names.filter(x => x !== b[2]).map(x => `${b[1]} ${x}`)), `This is the ${b[1]} ${b[2]} scale.`, ['sc', b[1], b[2], b[3] || 5]); }
    if (t === 'tab') { const tok = String(b[1]).split(/\s+/).find(x => /^\d:\d+$/.test(x)); if (tok) { const [st, fr] = tok.split(':').map(Number); const lab = (s2, f2) => `String ${s2}, ${f2 ? 'fret ' + f2 : 'open (no fret)'}`;
        add('What does the first number in this TAB tell you to play?', lab(st, fr), [lab(st, fr + 1), lab(7 - st === st ? (st % 6) + 1 : 7 - st, fr), lab(st === 1 ? 2 : st - 1, fr)], `The line is the string (top line = string 1), the number is the fret.`, ['tab', String(b[1]).split('|')[0].trim()]); } }
    if (t === 'st') { const notes = String(b[1]).replace(/\|/g, ' ').split(/\s+/).map(x => x.split('/')[0]).filter(x => /^[A-G]\d$/.test(x)); if (notes.length) { const x = notes[Math.floor(Math.random() * notes.length)]; const nm = x[0];
        add('What is the name of this note?', nm, shuf(['C', 'D', 'E', 'F', 'G', 'A', 'B'].filter(y => y !== nm[0])), `Count the lines and spaces: it is ${nm}.`, ['st', x]); } } });
  // at most 2 questions of the same kind, so the quiz covers the whole package
  const seen = {}; return shuf(out).filter(q => (seen[q[0]] = (seen[q[0]] || 0) + 1) <= 2); }
function pkgAll(gid, n, l) { const own = pkgQs(gid, n, l); const ex = pkgExtra(gid, l); return own.concat(ex.slice(0, Math.max(3, 8 - own.length))); }
function teacherBits(gid, n) { const note = (CX().notes || {})[gid + '-' + n]; const vids = (CX().videos || []).filter(v => v.pkg === gid + '-' + n);
  return (note ? `<div class="card w tnote"><h3>\uD83D\uDCCC Teacher's note</h3><p>${nl2br(note)}</p></div>` : '') + (vids.length ? `<div class="card w"><h3>\uD83C\uDFAC Your teacher's videos for this lesson</h3>${vids.map(v => { const m = String(v.url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{11})/); return m ? `<figure class="tvid"><div class="tvid-f"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0" title="${esc(v.title)}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div><figcaption><b>${esc(v.title)}</b>${v.note ? ' <span class="muted">' + esc(v.note) + '</span>' : ''}</figcaption></figure>` : `<p><a href="${esc(v.url)}" target="_blank" rel="noopener">\u25B6 ${esc(v.title)}</a>${v.note ? ' <span class="muted">' + esc(v.note) + '</span>' : ''}</p>`; }).join('')}</div>` : ''); }
function ytQuery(l, gid) { const t = l.t.replace(/[:,]/g, ' ').replace(/\s+/g, ' ').trim(); const low = ['debut', 'g1', 'g2'].includes(gid);
  return (l.studio ? t + ' music production tutorial for beginners' : t + ' guitar lesson' + (low ? ' for beginners' : ' explained')); }
function lessonView(gid, n) {
  const g = gradeOf(gid); const L = LESSONS[g[0]]; const l = L[n - 1]; const key = g[0] + '-' + n;
  return `<div class="row" style="justify-content:space-between"><a href="#course-${g[0]}" class="btn sm g" style="text-decoration:none;display:inline-flex;align-items:center">← All ${g[1]} packages</a><span class="tag" style="background:${g[2]}">${g[1]} · ${topicOf(l)[1]} ${topicOf(l)[2]}</span></div>
  <div class="lhead"><div class="lbox">${artBox(topicOf(l)[0], l.studio ? 'S' : n, n - 1 + GR.indexOf(g) * 3, !!prog[key], topicOf(l)[2])}</div><div><h2 style="margin-top:8px">${l.t}</h2><p class="lead"><b>You will learn to:</b> ${l.goal}</p>${l.kid ? H.kid(l.kid) : ''}</div></div>
  ${window.LVID ? LVID.html(l, g, { ytq: ytQuery(l, g[0]), topic: topicOf(l)[0], seed: n - 1 + GR.indexOf(g) * 3 }) : ''}
  <div class="lesson">${l.b.map(block).join('')}</div>
  ${teacherBits(g[0], n)}${window.GAMES ? `<h3 class="sec">\uD83C\uDFAE Game time</h3><p class="note">Two games for this lesson, using only what you learned in this package.</p><div class="gm-pair">${GAMES.pkg(g[0], n, { q: l._all = pkgAll(g[0], n, l) }, [])}</div>` : ''}<h3 class="sec">Package quiz</h3>${quizHTML(l._qs = l._all || pkgAll(g[0], n, l), key)}
  <div class="row" style="margin-top:16px">${n > 1 ? `<a class="btn g" href="#course-${g[0]}-${n - 1}" style="text-decoration:none">← ${esc(L[n - 2].t)}</a>` : ''}${n < L.length ? `<a class="btn" href="#course-${g[0]}-${n + 1}" style="text-decoration:none">Next: ${esc(L[n].t)} →</a>` : `<a class="btn" href="#course-${g[0]}-check" style="text-decoration:none">Take the Final Test →</a>`}</div>`;
}
function finalPool(gid) { const g = gradeOf(gid); const L = LESSONS[g[0]] || [];
  // at least one question from every lesson, so the test covers the whole grade
  const per = L.map((l, i) => H.shuffle(pkgAll(g[0], i + 1, l))).filter(a => a.length); const pick = per.map(a => a[0]);
  const rest = H.shuffle(per.flatMap(a => a.slice(1)).concat(bankQs(g[0], 0, true)).concat((CX().questions || []).filter(q => q.grade === g[0] && !q.pkg).map(q => q.item)));
  let pool = pick.concat(rest).slice(0, 20); if (pool.length < 20 && window.GAMES) pool = pool.concat(GAMES.bonus(g[0], null, H, 20 - pool.length));
  return H.shuffle(pool).slice(0, 20); }
function checkView(gid) {
  const g = gradeOf(gid); const pool = finalPool(g[0]); const tasks = (window.FINAL_PLAY || {})[g[0]] || [];
  return { html: `<div class="row" style="justify-content:space-between"><a href="#course-${g[0]}" class="btn sm g" style="text-decoration:none;display:inline-flex;align-items:center">← All ${g[1]} lessons</a></div>
  <div class="lhead"><div class="lbox">${artBox('review', '★', GR.indexOf(g), false, 'Final Test')}</div><div><h2>${g[1]} Final Test</h2><p class="lead">Two parts: <b>A.</b> 20 questions covering every lesson in ${g[1]}. <b>B.</b> Playing tasks you record for your teacher to check.</p></div></div>
  <div class="ft-steps"><a href="#ftA" class="chip">A. 20 questions</a><a href="#ftB" class="chip">B. Playing tasks (${tasks.length})</a><a href="#course-${g[0]}-exam" class="chip">🎓 Practise sight reading & ear tests</a></div>
  <h3 class="sec" id="ftA">Part A: 20 questions</h3><p class="note">60% to pass, 75% for merit, 87% for distinction (the same bands as Trinity; Rockschool uses Merit 74% and Distinction 90%). This is practice, not an official exam.</p>
  ${quizHTML(pool, g[0] + '-check')}<div class="row"><a class="btn g" href="#course-${g[0]}-check" id="ckAgain" style="text-decoration:none">New set of questions</a></div>
  <h3 class="sec" id="ftB">Part B: Playing tasks</h3><p class="note">For each task: look at the music, press <b>Record</b>, play, then <b>Stop</b>. Listen back, and if you are happy press <b>Send to teacher</b>. Your teacher listens and gives you a mark.</p>
  <div class="ft-tasks">${tasks.map((t, i) => `<div class="card w ft-task" data-ti="${i}"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${i + 1}. ${esc(t.t)}</h3><span class="tag" data-ftstate>Not recorded</span></div><p>${esc(t.d)}</p>${(t.b || []).map(block).join('')}
    <div class="row ft-rec"><button class="btn" type="button" data-ftrec>🎙 Record</button><span class="note" data-fttime>Up to ${Math.round(t.s / 60 * 10) / 10 >= 1 ? Math.round(t.s / 60) + ' min' : t.s + ' s'}</span><div class="lp-meter" style="max-width:160px"><div data-ftlvl></div></div></div>
    <div data-ftplay></div></div>`).join('')}</div>`, pool };
}

/* ---------- Final Test: record playing tasks and send them to the teacher ---------- */
function bindFinal(root, gid, tasksIn, label = 'Final Test') { const g = gradeOf(gid); const tasks = tasksIn || (window.FINAL_PLAY || {})[g[0]] || []; let live = null;
  const stopLive = () => { if (!live) return; live.done(); };
  root.querySelectorAll('.ft-task').forEach(card => { const i = +card.dataset.ti, t = tasks[i]; const recBtn = card.querySelector('[data-ftrec]'), timeEl = card.querySelector('[data-fttime]'), lvl = card.querySelector('[data-ftlvl]'), play = card.querySelector('[data-ftplay]'), state = card.querySelector('[data-ftstate]');
    recBtn.onclick = async () => { if (live && live.card === card) return stopLive(); stopLive();
      if (!window.LOOPER || !navigator.mediaDevices) { play.innerHTML = '<p class="note">Recording is not available on this device. Play it for your teacher in class instead.</p>'; return; }
      let stream, ctx; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); try { ctx.resume(); } catch (e) {} stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); try { await ctx.resume(); } catch (e) {} }
      catch (e) { try { ctx && ctx.close(); } catch (x) {} play.innerHTML = '<p class="note">' + (window.TUNER ? TUNER.micHelp(e, location.hash.slice(1) || 'course') : '<b>Microphone not available.</b>') + '</p>'; return; }
      const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain(); mute.gain.value = 0; src.connect(proc); proc.connect(mute).connect(ctx.destination);
      const chunks = []; const t0 = performance.now(); proc.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); chunks.push(new Float32Array(d)); let pk = 0; for (let k = 0; k < d.length; k += 16) pk = Math.max(pk, Math.abs(d[k])); lvl.style.width = Math.min(100, pk * 140) + '%'; };
      recBtn.textContent = '■ Stop'; recBtn.classList.add('rec-on'); state.textContent = 'Recording...'; play.innerHTML = '';
      const tick = setInterval(() => { const sec = (performance.now() - t0) / 1000; timeEl.textContent = `Recording ${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')} of ${Math.floor(t.s / 60)}:${String(t.s % 60).padStart(2, '0')}`; if (sec >= t.s) live && live.done(); }, 250);
      live = { card, done: async () => { const L = live; live = null; clearInterval(tick); proc.disconnect(); src.disconnect(); stream.getTracks().forEach(x => x.stop()); recBtn.textContent = '🎙 Record again'; recBtn.classList.remove('rec-on'); lvl.style.width = '0'; const sr = ctx.sampleRate; try { ctx.close(); } catch (e) {}
        const n = chunks.reduce((a, c) => a + c.length, 0); if (n < sr * 1) { state.textContent = 'Too short'; timeEl.textContent = 'Recording was too short. Try again.'; return; }
        const all = new Float32Array(n); let o = 0; chunks.forEach(c => { all.set(c, o); o += c.length; });
        state.textContent = 'Preparing...'; const R = LOOPER.MP3_RATE; const off = new OfflineAudioContext(1, Math.ceil(n * R / sr), R); const buf = off.createBuffer(1, n, sr); buf.copyToChannel(all, 0); const bs = off.createBufferSource(); bs.buffer = buf; bs.connect(off.destination); bs.start(); const out = (await off.startRendering()).getChannelData(0);
        const blob = await LOOPER.mp3(out, out); const secs = +(n / sr).toFixed(1); const url = URL.createObjectURL(blob);
        state.textContent = 'Recorded, not sent'; timeEl.textContent = `${secs} s recorded`;
        play.innerHTML = `<audio controls src="${url}" style="width:100%;margin:6px 0"></audio><div class="row"><button class="btn" type="button" data-ftsend>📤 Send to teacher</button><span class="note">Not happy? Press Record again.</span></div>`;
        play.querySelector('[data-ftsend]').onclick = async e => { const b = e.target; b.disabled = true; b.textContent = 'Sending...';
          try { await LOOPER.saveRec({ title: `${label} · ${g[1]} · ${i + 1}. ${t.t}`.slice(0, 80), bpm: null, beats: null, bars: null, seconds: secs, bytes: blob.size, tracks: label, blob });
            state.textContent = 'Sent ✔'; state.classList.add('o'); b.textContent = 'Sent ✔'; play.querySelector('.note').textContent = LOOPER.storeWhere() === 'this device' ? 'Saved on this device. Your teacher can listen in My recordings here.' : 'Your teacher can now listen and give you a mark.';
            window.GTH && GTH.result && GTH.result('test', `${label === 'Final Test' ? 'final' : 'exam'}-${g[0]}-play-${i + 1}`, 1, 1, 0); }
          catch (x) { b.disabled = false; b.textContent = '📤 Send to teacher'; play.querySelector('.note').textContent = 'Could not send: ' + (x.message || x); } }; } };
    }; });
}

const recHTML = (i, secs, title) => `<div class="ft-task" data-ti="${i}"><div class="row ft-rec"><button class="btn" type="button" data-ftrec>🎙 Record for teacher</button><span class="tag" data-ftstate>Not recorded</span><span class="note" data-fttime>Up to ${secs >= 60 ? Math.round(secs / 60) + ' min' : secs + ' s'}</span><div class="lp-meter" style="max-width:160px"><div data-ftlvl></div></div></div><div data-ftplay></div></div>`;
return {
  GR, useH: h => { H = h; }, recHTML, bindRec: bindFinal, block, bindBlocks, parseStaff, staffMidi,
  route(id) { // id like course, course-g1, course-g1-3, course-g1-check
    const m = id.match(/^course(?:-(debut|g\d))?(?:-(\d+|check|exam))?$/); return m ? { g: m[1] || (prog._last || 'debut'), n: m[2] } : null; },
  render(h, id) { H = h; wid = 0; const r = this.route(id || 'course') || { g: 'debut' }; PLAIN = LOW.includes(r.g); return `<div data-names="${namesFor(r.g)}">${this._render(r)}</div>`; },
  _render(r) {
    if (!r.n) { prog._last = r.g; save(); return landing(r.g); }
    if (r.n === 'exam') return window.EXAMPREP ? EXAMPREP.render(H, r.g) : landing(r.g);
    if (r.n === 'check') { const c = checkView(r.g); this._pool = c.pool; return c.html; }
    const L = LESSONS[r.g]; if (!L || !L[+r.n - 1]) return landing(r.g); return lessonView(r.g, +r.n); },
  init(h, id) { H = h; const r = this.route(id || 'course') || {}; const main = H.$('#main');
    const F = { tp: 'all', st: 'all', df: 'all' }; const apply = () => main.querySelectorAll('.pkgs .pkg[data-tp]').forEach(p => { p.hidden = (F.tp !== 'all' && p.dataset.tp !== F.tp) || (F.st !== 'all' && p.dataset.st !== F.st) || (F.df !== 'all' && p.dataset.df !== F.df); });
    [['#tpChips', 'tp'], ['#stChips', 'st'], ['#dfChips', 'df']].forEach(([sel, k]) => { const box = main.querySelector(sel); if (box) box.onclick = e => { const b = e.target.closest('[data-' + k + ']'); if (!b) return; box.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); F[k] = b.dataset[k]; apply(); }; });
    if (r.n === 'exam') { window.EXAMPREP && EXAMPREP.init(H, r.g, main); return; }
    if (r.n && r.n !== 'check') addTips(main.querySelector('.lesson'));
    main.querySelectorAll('.tw').forEach(t => { t.addEventListener('click', () => { main.querySelectorAll('.tw.show').forEach(x => x !== t && x.classList.remove('show')); t.classList.toggle('show'); }); t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); } }); }); if (!r.n && window.VIDEOS) { const vg = main.querySelector('.vid-grade'); vg && VIDEOS.bindEmbeds(vg); }
    H.$$('.pkg', main).forEach(a => a.addEventListener('click', e => { const sv = a.querySelector('.pkg-svg'); if (sv) sv.classList.add('opening'); }));
    if (!r.n) return;
    if (r.n === 'check') bindFinal(main, r.g);
    if (r.n === 'check') { bindQuiz(main, this._pool, (s, t) => { const st = stars(s, t); const pct = Math.round(s / t * 100); prog[r.g + '-check'] = Math.max(prog[r.g + '-check'] || 0, st); save(); window.GTH && GTH.result('grade_check', r.g + '-check', s, t, prog[r.g + '-check']);
      H.$('#qsum').innerHTML = `<h3>Marks: ${s} / ${t} (${pct}%) \u00B7 ${H.band(pct)[0]}</h3><p>${pct >= 87 ? 'Distinction level! Brilliant.' : pct >= 75 ? 'Merit level. Great work.' : pct >= 60 ? 'Pass. Review the packages you found tricky.' : 'Not a pass yet. Revisit the packages and try again.'}</p>`; }); return; }
    const l = LESSONS[r.g][+r.n - 1]; bindBlocks(main); if (window.LVID) { const g = gradeOf(r.g); LVID.mount(main, l, g, { H, block, bind: bindBlocks, topic: topicOf(l)[0], seed: +r.n - 1 + GR.indexOf(g) * 3 }); } if (window.GAMES) GAMES.init(main, H);
    bindQuiz(main, l._qs || l.q, (s, t) => { const st = stars(s, t); const key = r.g + '-' + r.n; prog[key] = Math.max(prog[key] || 0, st); save(); window.GTH && GTH.result('package', key, s, t, prog[key]); H.$('#qsum').innerHTML = `<h3>${'★'.repeat(st)}${'☆'.repeat(3 - st)} Marks: ${s} / ${t} (${Math.round(s / t * 100)}%) \u00B7 ${H.band(Math.round(s / t * 100))[0]}</h3><p>${st === 3 ? 'Package complete with full stars!' : 'Package complete. Read the explanations, then try again for 3 stars.'}</p>`; });
  }
};
})();
