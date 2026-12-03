/* Course engine: grades, lesson packages, lesson renderer, quizzes, grade checks */
window.LESSONS = window.LESSONS || {};
window.COURSE = (() => {
let H;
const GR = [['debut','Debut','#2bb673'],['g1','Grade 1','#3a86ff'],['g2','Grade 2','#9b5de5'],['g3','Grade 3','#e63946'],['g4','Grade 4','#ff8c1a'],['g5','Grade 5','#0f9d8a'],['g6','Grade 6','#c2185b'],['g7','Grade 7','#5a3622'],['g8','Grade 8','#b8860b']];
const prog = (() => { try { return JSON.parse(localStorage.getItem('gth-prog') || '{}'); } catch (e) { return {}; } })();
const save = () => { try { localStorage.setItem('gth-prog', JSON.stringify(prog)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- package art ---------- */
function boxSVG(col, n, icon, done, gold) {
  const c = gold ? '#d4a017' : col;
  return `<svg viewBox="0 0 160 150" class="pkg-svg" aria-hidden="true">
  <ellipse cx="80" cy="140" rx="58" ry="7" fill="#000" opacity=".15"/>
  <rect x="24" y="58" width="112" height="80" rx="8" fill="${c}"/><rect x="24" y="58" width="112" height="80" rx="8" fill="url(#shade)"/>
  <rect x="72" y="58" width="16" height="80" fill="#fff8ec" opacity=".92"/>
  <g class="lid"><rect x="16" y="40" width="128" height="24" rx="7" fill="${c}"/><rect x="16" y="40" width="128" height="24" rx="7" fill="#fff" opacity=".18"/><rect x="72" y="40" width="16" height="24" fill="#fff8ec"/>
  <path d="M80 40 C 60 14, 38 22, 52 38 Z M80 40 C 100 14, 122 22, 108 38 Z" fill="#fff8ec" stroke="${c}" stroke-width="2"/><circle cx="80" cy="38" r="6" fill="#fff8ec" stroke="${c}" stroke-width="2"/></g>
  <circle cx="48" cy="100" r="19" fill="#fff8ec"/><text x="48" y="108" text-anchor="middle" font-size="${icon.length > 2 ? 13 : 22}" font-weight="800" fill="${c}" style="font-family:'Noto Music','Baloo 2',sans-serif">${icon}</text>
  <text x="112" y="110" text-anchor="middle" font-size="30" font-weight="800" fill="#fff8ec" style="font-family:'Baloo 2',sans-serif">${n}</text>
  ${done ? `<g transform="translate(128 50)"><circle r="17" fill="#ffd23f" stroke="#fff" stroke-width="3"/><path d="M-8 0 L-2 7 L9 -6" fill="none" stroke="#2a1a10" stroke-width="4" stroke-linecap="round"/></g>` : ''}
  <defs><linearGradient id="shade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs></svg>`;
}

/* ---------- pictures ---------- */
function keysSVG(hl = [], steps) {
  const W = ['C','D','E','F','G','A','B'], B = { 0: 'C♯', 1: 'D♯', 3: 'F♯', 4: 'G♯', 5: 'A♯' };
  const hs = hl.map(x => x.replace('#', '♯'));
  let s = `<svg viewBox="0 0 ${14 * 44 + 4} 190" width="100%" style="max-width:640px" role="img" aria-label="Piano keyboard">`;
  for (let o = 0; o < 2; o++) W.forEach((w, i) => { const x = 2 + (o * 7 + i) * 44; const on = hs.includes(w); s += `<rect x="${x}" y="2" width="42" height="150" rx="5" fill="${on ? '#f26b1d' : '#fffdf9'}" stroke="#2a1a10" stroke-width="2"/><text x="${x + 21}" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="${on ? '#fff' : '#2a1a10'}">${w}</text>`; });
  for (let o = 0; o < 2; o++) Object.entries(B).forEach(([i, n]) => { const x = 2 + (o * 7 + +i) * 44 + 30; const on = hs.includes(n) || hs.includes(n.replace('♯', '')) && false; s += `<rect x="${x}" y="2" width="26" height="92" rx="4" fill="${hs.includes(n) ? '#f26b1d' : '#2a1a10'}"/>`; });
  if (steps) { const seq = steps.split(' '); let x = 2 + 21; seq.forEach((t, i) => { const w = t === 'S' ? 44 : 88; s += `<path d="M${x} 166 q ${w / 2} 18 ${w} 0" fill="none" stroke="#f26b1d" stroke-width="2.5"/><text x="${x + w / 2}" y="186" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${t}</text>`; x += t === 'S' ? 44 : 88; }); }
  return s + '</svg>';
}
function handSVG(t) {
  const fin = (x, y, h, lab, rot = 0, col = '#e9b98e') => `<g transform="rotate(${rot} ${x} ${y + h})"><rect x="${x - 13}" y="${y}" width="26" height="${h}" rx="13" fill="${col}" stroke="#8a5a3c" stroke-width="2"/><circle cx="${x}" cy="${y + 15}" r="12" fill="#fff" stroke="#f26b1d" stroke-width="3"/><text x="${x}" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="800" fill="#2a1a10">${lab}</text></g>`;
  if (t === 'pick') return `<svg viewBox="0 0 320 200" width="100%" style="max-width:360px" role="img" aria-label="Holding a pick"><rect x="60" y="70" width="150" height="100" rx="40" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/><path d="M200 120 q 60 -10 70 20 q -20 20 -70 10z" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/><path d="M240 112 L 290 128 L 248 150 Z" fill="#f26b1d" stroke="#2a1a10" stroke-width="2"/><path d="M150 70 q 60 -20 80 40" fill="none" stroke="#8a5a3c" stroke-width="2"/><text x="20" y="30" font-size="15" font-weight="800" fill="currentColor">Thumb pad on top, side of index finger below,</text><text x="20" y="50" font-size="15" font-weight="800" fill="currentColor">only the tip of the pick showing</text></svg>`;
  if (t === 'pima') return `<svg viewBox="0 0 320 240" width="100%" style="max-width:360px" role="img" aria-label="p i m a fingers"><rect x="90" y="130" width="150" height="100" rx="40" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/>${fin(115, 50, 95, 'i')}${fin(150, 30, 110, 'm')}${fin(185, 40, 100, 'a')}${fin(218, 70, 75, 'c')}${fin(80, 120, 70, 'p', -50)}<text x="160" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">p thumb · i index · m middle · a ring · c little</text></svg>`;
  return `<svg viewBox="0 0 320 240" width="100%" style="max-width:360px" role="img" aria-label="Fretting hand finger numbers"><rect x="90" y="130" width="150" height="100" rx="40" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/>${fin(115, 50, 95, '1')}${fin(150, 30, 110, '2')}${fin(185, 40, 100, '3')}${fin(218, 70, 75, '4')}${fin(80, 120, 70, 'T', -50)}<text x="160" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">1 index · 2 middle · 3 ring · 4 little · T thumb</text></svg>`;
}
function poseSVG(t) {
  const cl = t === 'classical';
  return `<svg viewBox="0 0 340 260" width="100%" style="max-width:380px" role="img" aria-label="${cl ? 'Classical' : 'Casual'} sitting position">
  <rect x="60" y="150" width="110" height="12" rx="4" fill="#8a5a3c"/><rect x="66" y="162" width="8" height="80" fill="#8a5a3c"/><rect x="156" y="162" width="8" height="80" fill="#8a5a3c"/><rect x="60" y="70" width="10" height="90" fill="#8a5a3c"/>
  <circle cx="110" cy="40" r="22" fill="#e9b98e" stroke="#8a5a3c" stroke-width="2"/><path d="M110 62 L 108 145" stroke="#3a86ff" stroke-width="26" stroke-linecap="round"/>
  <path d="M108 148 L 175 150 L ${cl ? '178 215' : '180 240'}" stroke="#2a1a10" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  ${cl ? '<rect x="160" y="216" width="46" height="24" rx="3" fill="#f26b1d"/><text x="183" y="254" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">footstool</text>' : ''}
  <g transform="rotate(${cl ? -40 : -12} 175 135)"><ellipse cx="160" cy="135" rx="38" ry="30" fill="#d0611a"/><ellipse cx="200" cy="135" rx="28" ry="23" fill="#d0611a"/><circle cx="196" cy="135" r="8" fill="#2a1a10"/><rect x="220" y="129" width="105" height="12" fill="#3b2416"/><rect x="322" y="124" width="22" height="22" rx="4" fill="#3b2416"/></g>
  <path d="M110 80 L 165 130" stroke="#e9b98e" stroke-width="12" stroke-linecap="round"/><path d="M112 78 L ${cl ? '230 70' : '255 115'}" stroke="#e9b98e" stroke-width="12" stroke-linecap="round"/>
  <text x="200" y="24" font-size="14" font-weight="800" fill="currentColor">${cl ? 'Guitar on LEFT leg' : 'Guitar on RIGHT leg'}</text><text x="200" y="42" font-size="14" font-weight="800" fill="currentColor">${cl ? 'neck raised to eye level' : 'neck slightly raised'}</text><text x="200" y="60" font-size="14" font-weight="800" fill="currentColor">back straight</text></svg>`;
}
function waveSVG(t) {
  const W = 600, Hh = 140, m = Hh / 2; let d = '';
  for (let x = 0; x <= W; x += 3) { let y = Math.sin(x / 600 * Math.PI * 2 * 4); if (t === 'clip') y = Math.max(-.6, Math.min(.6, y * 1.6)); if (t === 'comp') y = y * (x < 300 ? 1 : .5) ; if (t === 'loud') y = y * (x < 300 ? .35 : 1); if (t === 'dist') y = Math.tanh(y * 4) * .8; d += (x ? 'L' : 'M') + x + ' ' + (m - y * 55); }
  const lab = { sine: 'A clean sound wave: smooth and round', clip: 'Clipping: the tops are chopped off (harsh distortion)', comp: 'After compression: loud parts turned down to match', loud: 'Quiet then loud: the size of the wave is the volume', dist: 'Distortion: the wave is squared off on purpose for a rock sound' }[t];
  let s = `<svg viewBox="0 0 ${W} ${Hh + 30}" width="100%" style="max-width:620px" role="img" aria-label="${lab}"><line x1="0" x2="${W}" y1="${m}" y2="${m}" stroke="var(--line)"/>`;
  if (t === 'clip') s += `<line x1="0" x2="${W}" y1="${m - 33}" y2="${m - 33}" stroke="var(--bad)" stroke-dasharray="5 4"/><line x1="0" x2="${W}" y1="${m + 33}" y2="${m + 33}" stroke="var(--bad)" stroke-dasharray="5 4"/>`;
  return s + `<path d="${d}" fill="none" stroke="#f26b1d" stroke-width="3"/><text x="0" y="${Hh + 24}" font-size="15" font-weight="700" fill="currentColor">${lab}</text></svg>`;
}
function ladderSVG() {
  const nm = ['Root','m2','M2','m3','M3','P4','Tritone','P5','m6','M6','m7','M7','Octave'];
  let s = `<svg viewBox="0 0 900 120" width="100%" style="min-width:640px" role="img" aria-label="Intervals on one string">`;
  s += `<line x1="20" x2="880" y1="50" y2="50" stroke="#e63946" stroke-width="4"/>`;
  nm.forEach((n, i) => { const x = 30 + i * 70; s += `<line x1="${x + 35}" x2="${x + 35}" y1="30" y2="70" stroke="#cfc6b6" stroke-width="3"/><circle cx="${x}" cy="50" r="16" fill="${[0, 7, 12].includes(i) ? '#f26b1d' : '#3a2418'}"/><text x="${x}" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${i}</text><text x="${x}" y="96" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">${n}</text>`; });
  return s + `<text x="20" y="18" font-size="13" fill="currentColor">Fret number on one string = number of semitones from the open note</text></svg>`;
}
function cofSVG(sel = 'C') { sel = sel.replace('#', '\u266F');
  const K = H.COF; let s = `<svg viewBox="0 0 300 300" width="100%" style="max-width:320px" role="img" aria-label="Circle of fifths">`;
  K.forEach((k, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; const on = k[0] === sel; s += `<circle cx="${150 + 115 * Math.cos(a)}" cy="${150 + 115 * Math.sin(a)}" r="22" fill="${on ? '#f26b1d' : 'var(--panel)'}" stroke="var(--line)"/><text x="${150 + 115 * Math.cos(a)}" y="${156 + 115 * Math.sin(a)}" text-anchor="middle" font-size="17" font-weight="800" fill="${on ? '#fff' : 'currentColor'}">${k[0]}</text><text x="${150 + 70 * Math.cos(a)}" y="${154 + 70 * Math.sin(a)}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${k[2] > 0 ? k[2] + '♯' : k[2] < 0 ? -k[2] + '♭' : '0'}</text>`; });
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
    case 'fb': { const marks = {}; (a || '').trim().split(/\s+/).filter(Boolean).forEach(tk => { const [s, f, l] = tk.split(':'); marks[(+s - 1) + ',' + f] = { l: (l || '').replace('*', '').replace('#', '♯'), c: (l || '').includes('*') ? '#f26b1d' : '#3a2418' }; });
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
    case 'sym': return `<div class="grid" style="margin:10px 0">${a.split('|').map(n => { const s = H.SYMBOLS.find(x => x.n.toLowerCase().startsWith(n.toLowerCase())); return s ? `<div class="card"><div class="symcard"><div class="symbox">${s.g}</div><div><h4>${s.n}</h4><p class="adult">${s.d}</p>${H.kid(s.k)}</div></div></div>` : ''; }).join('')}</div>`;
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
  H.$$('[data-scale]', root).forEach(el => { const [r, n, fr] = el.dataset.scale.split('|'); const root = r.replace('#', '♯').replace(/^([A-G])b/, '$1♭'); const sc = H.SCALES.find(x => x.n === n); if (!sc) return; const rp = H.rootPc(root); const degs = H.degreesFor(sc.s); const names = sc.s.length === 12 ? sc.s.map(s => H.nn(rp + s)) : sc.s.map((s, i) => H.spell(root, s, degs[i][0])); const pcs = sc.s.map(s => (rp + s) % 12);
    el.innerHTML = H.fretboard({ frets: +fr, minw: +fr <= 5 ? 520 : 760, mark: (s, f, m) => { const i = pcs.indexOf(m % 12); return i < 0 ? null : { l: names[i], c: i === 0 ? '#f26b1d' : '#3a2418' }; } }); H.bindBoard(el); });
  H.$$('[data-play-scale]', root).forEach(b => b.onclick = () => { const [r, n] = b.dataset.playScale.split('|'); const sc = H.SCALES.find(x => x.n === n); const root = r.replace('#', '♯').replace(/^([A-G])b/, '$1♭'); let base = 40 + ((H.rootPc(root) - 4 + 12) % 12); if (base < 45) base += 12; const up = [...sc.s.map(s => base + s), base + 12]; [...up, ...up.slice(0, -1).reverse()].forEach((m, i) => H.pluck(m, i * .26, .5, .5)); });
  H.$$('[data-strum]', root).forEach(b => b.onclick = () => { if (H.loopKind() === 'ls' + b.dataset.strum) { H.stopLoop(); return; } const pat = b.dataset.pat; const ch = H.CHORDS.find(c => c.n === b.dataset.ch); const fr = H.chordFrets(ch); const grid = H.$('#' + b.dataset.strum);
    H.startLoop(() => 60 / (+H.$('#' + b.dataset.strum + 'b').value || 80) / (pat.length === 6 && b.dataset.six ? 3 : 2), () => pat.length, (st, t) => { const c = pat[st]; const w = t - H.ac().currentTime; if (st === 0) H.click(t, true); if (c === 'D') H.strum(fr, w, 'D', .34); else if (c === 'U') H.strum(fr.map((f, i) => i < 2 ? -1 : f), w, 'U', .24); else if (c === 'x') [0, 1, 2].forEach(i => H.tone(200 + i * 50, w + i * .006, .03, .08, 'square')); }, () => { b.textContent = '▶ Play'; H.$$('div', grid).forEach(d => d.classList.remove('hit')); }, 'ls' + b.dataset.strum, st => [...grid.children].forEach((d, i) => d.classList.toggle('hit', i === st)));
    b.textContent = '■ Stop'; });
  H.$$('[data-met]', root).forEach(b => { const id = b.dataset.met; const r = H.$('#' + id + 'r'); r.oninput = () => H.$('#' + id + 'v').textContent = r.value; b.onclick = () => { if (H.loopKind() === 'm' + id) { H.stopLoop(); return; } H.startLoop(() => 60 / +r.value, () => 4, (st, t) => H.click(t, st === 0), () => b.textContent = 'Start', 'm' + id, () => {}); b.textContent = 'Stop'; }; });
  if (H.$('.studioMod', root)) STUDIO.init(H);
  const tr = H.$('[data-try]', root); if (tr && window.PRACTICE) PRACTICE.mount(H, tr, tr.dataset.try, tr.dataset.lv, JSON.parse(tr.dataset.pre || '{}'));
}

/* ---------- quiz ---------- */
function quizHTML(qs, key) {
  return `<div id="quiz" data-key="${key}">${qs.map((q, i) => `<div class="card" style="margin:10px 0" data-qi="${i}"><p><span class="tag o">Q${i + 1}</span> <span class="tag">1 mark</span> <b>${q[0]}</b></p>${q[4] ? block(q[4]) : ''}<div class="qopt">${H.shuffle([q[1], ...q[2].split('|')]).map(o => `<button>${o}</button>`).join('')}</div><div class="qfb"></div></div>`).join('')}<div class="card w" id="qsum"><b>Answer every question to finish this package.</b></div></div>`;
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
function gradeOf(id) { return GR.find(g => g[0] === id) || GR[0]; }
function landing(gid) {
  const g = gradeOf(gid); const L = LESSONS[g[0]] || [];
  const done = L.filter((_, i) => prog[g[0] + '-' + (i + 1)]).length;
  return `<h2>Lesson packages</h2><p class="lead">Each grade has 12 weekly lessons plus a purple Studio session that teaches sound and production. Tap a package to open it, then finish with the gold Grade Check.</p>
  <div class="chips" id="cgChips">${GR.map(x => `<a class="chip ${x[0] === g[0] ? 'on' : ''}" href="#course-${x[0]}" style="text-decoration:none;color:inherit;${x[0] === g[0] ? `background:${x[2]};border-color:${x[2]};color:#fff` : ''}">${x[1]}</a>`).join('')}</div>
  <div class="card w" style="margin:14px 0;border-left:8px solid ${g[2]}"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${g[1]}</h3><span class="tag o">${done} of ${L.length} packages done</span></div>${H.kid(H.GRADES.find(x => x.id === g[0]).kid)}<div style="height:12px;border-radius:6px;background:var(--panel);overflow:hidden"><div style="height:100%;width:${L.length ? done / L.length * 100 : 0}%;background:${g[2]}"></div></div></div>
  ${window.VIDEOS ? VIDEOS.gradeBox(H, g[0]) : ''}
  <div class="pkgs">${L.map((l, i) => { const k = g[0] + '-' + (i + 1); return `<a class="pkg" href="#course-${k}" aria-label="Week ${i + 1}: ${esc(l.t)}">${boxSVG(l.studio ? '#9b5de5' : g[2], l.studio ? 'S' : i + 1, l.ic || '♪', !!prog[k])}<span class="pkg-w">${l.studio ? 'Studio session' : 'Week ' + (i + 1)}</span><b>${l.t}</b>${prog[k] ? `<span class="pkg-s">${'★'.repeat(prog[k])}${'☆'.repeat(3 - prog[k])}</span>` : ''}</a>`; }).join('')}
  <a class="pkg" href="#course-${g[0]}-check" aria-label="Grade Check">${boxSVG(g[2], '✓', '★', !!prog[g[0] + '-check'], true)}<span class="pkg-w">Final</span><b>${g[1]} Grade Check</b>${prog[g[0] + '-check'] ? `<span class="pkg-s">${'★'.repeat(prog[g[0] + '-check'])}${'☆'.repeat(3 - prog[g[0] + '-check'])}</span>` : ''}</a></div>
  <p class="note">Progress is saved on this device. Tip for class: open one package per lesson and work through it top to bottom.</p>`;
}
const CX = () => window.GTH_CONTENT || {};
const nl2br = t => esc(t).replace(/\n/g, '<br>');
function bankQs(gid, n, all) { const B = (window.QBANK || {})[gid] || []; const hid = new Set(CX().hidden || []); const idx = all ? B.map((_, i) => i) : B.length ? [((n - 1) * 2) % B.length, ((n - 1) * 2 + 1) % B.length] : []; return [...new Set(idx)].filter(i => !hid.has(`b:x-${gid}-${i}`)).map(i => B[i]); }
function pkgQs(gid, n, l) { const hid = new Set(CX().hidden || []); return l.q.filter((q, i) => !hid.has(`b:${gid}-${n}-${i}`)).concat(l.studio ? [] : bankQs(gid, n)).concat((CX().questions || []).filter(q => q.pkg === gid + '-' + n).map(q => q.item)); }
function teacherBits(gid, n) { const note = (CX().notes || {})[gid + '-' + n]; const vids = (CX().videos || []).filter(v => v.pkg === gid + '-' + n);
  return (note ? `<div class="card w tnote"><h3>\uD83D\uDCCC Teacher's note</h3><p>${nl2br(note)}</p></div>` : '') + (vids.length ? `<div class="card w"><h3>\uD83C\uDFAC Videos for this lesson</h3>${vids.map(v => `<p><a href="${esc(v.url)}" target="_blank" rel="noopener">\u25B6 ${esc(v.title)}</a>${v.note ? ' <span class="muted">' + esc(v.note) + '</span>' : ''}</p>`).join('')}</div>` : ''); }
function lessonView(gid, n) {
  const g = gradeOf(gid); const L = LESSONS[g[0]]; const l = L[n - 1]; const key = g[0] + '-' + n;
  return `<div class="row" style="justify-content:space-between"><a href="#course-${g[0]}" class="btn sm g" style="text-decoration:none;display:inline-flex;align-items:center">← All ${g[1]} packages</a><span class="tag" style="background:${g[2]}">${g[1]} · ${l.studio ? 'Studio session' : 'Week ' + n + ' of 12'}</span></div>
  <div class="lhead"><div class="lbox open">${boxSVG(l.studio ? '#9b5de5' : g[2], l.studio ? 'S' : n, l.ic || '♪', !!prog[key])}</div><div><h2 style="margin-top:8px">${l.t}</h2><p class="lead"><b>This week:</b> ${l.goal}</p>${l.kid ? H.kid(l.kid) : ''}</div></div>
  <div class="lesson">${l.b.map(block).join('')}</div>
  ${teacherBits(g[0], n)}${window.GAMES ? `<h3 class="sec">\uD83C\uDFAE Game time</h3><p class="note">Two games for this lesson: one for the topic and a bonus game with this week's questions.</p><div class="gm-pair">${GAMES.pkg(g[0], n, { q: pkgQs(g[0], n, l) }, [])}</div>` : ''}<h3 class="sec">Package quiz</h3>${quizHTML(l._qs = pkgQs(g[0], n, l).concat(window.GAMES ? GAMES.bonus(g[0], l, H, 4) : []), key)}
  <div class="row" style="margin-top:16px">${n > 1 ? `<a class="btn g" href="#course-${g[0]}-${n - 1}" style="text-decoration:none">← Week ${n - 1}</a>` : ''}${n < L.length ? `<a class="btn" href="#course-${g[0]}-${n + 1}" style="text-decoration:none">${L[n].studio ? 'Studio session' : 'Week ' + (n + 1)}: ${esc(L[n].t)} →</a>` : `<a class="btn" href="#course-${g[0]}-check" style="text-decoration:none">Take the Grade Check →</a>`}</div>`;
}
function checkView(gid) {
  const g = gradeOf(gid); const L = LESSONS[g[0]] || []; const pool = H.shuffle(L.flatMap((l, i) => pkgQs(g[0], i + 1, l)).concat(bankQs(g[0], 0, true)).concat((CX().questions || []).filter(q => q.grade === g[0] && !q.pkg).map(q => q.item))).slice(0, 15).concat(window.GAMES ? GAMES.bonus(g[0], null, H, 5) : []);
  return { html: `<div class="row" style="justify-content:space-between"><a href="#course-${g[0]}" class="btn sm g" style="text-decoration:none;display:inline-flex;align-items:center">← All ${g[1]} packages</a></div>
  <div class="lhead"><div class="lbox open">${boxSVG(g[2], '✓', '★', false, true)}</div><div><h2>${g[1]} Grade Check</h2><p class="lead">20 questions mixed from all of this grade's packages. Score 60% to pass, 75% for merit, 87% for distinction, like the real exam bands.</p></div></div>
  ${quizHTML(pool, g[0] + '-check')}<div class="row"><a class="btn" href="#course-${g[0]}-check" id="ckAgain" style="text-decoration:none">New Grade Check</a></div>`, pool };
}

return {
  GR,
  route(id) { // id like course, course-g1, course-g1-3, course-g1-check
    const m = id.match(/^course(?:-(debut|g\d))?(?:-(\d+|check))?$/); return m ? { g: m[1] || (prog._last || 'debut'), n: m[2] } : null; },
  render(h, id) { H = h; wid = 0; const r = this.route(id || 'course') || { g: 'debut' };
    if (!r.n) { prog._last = r.g; save(); return landing(r.g); }
    if (r.n === 'check') { const c = checkView(r.g); this._pool = c.pool; return c.html; }
    const L = LESSONS[r.g]; if (!L || !L[+r.n - 1]) return landing(r.g); return lessonView(r.g, +r.n); },
  init(h, id) { H = h; const r = this.route(id || 'course') || {}; const main = H.$('#main'); if (!r.n && window.VIDEOS) { const vg = main.querySelector('.vid-grade'); vg && VIDEOS.bindEmbeds(vg); }
    H.$$('.pkg', main).forEach(a => a.addEventListener('click', e => { const sv = a.querySelector('.pkg-svg'); if (sv) sv.classList.add('opening'); }));
    if (!r.n) return;
    if (r.n === 'check') { bindQuiz(main, this._pool, (s, t) => { const st = stars(s, t); const pct = Math.round(s / t * 100); prog[r.g + '-check'] = Math.max(prog[r.g + '-check'] || 0, st); save(); window.GTH && GTH.result('grade_check', r.g + '-check', s, t, prog[r.g + '-check']);
      H.$('#qsum').innerHTML = `<h3>Marks: ${s} / ${t} (${pct}%) \u00B7 ${H.band(pct)[0]}</h3><p>${pct >= 87 ? 'Distinction level! Brilliant.' : pct >= 75 ? 'Merit level. Great work.' : pct >= 60 ? 'Pass. Review the packages you found tricky.' : 'Not a pass yet. Revisit the packages and try again.'}</p>`; }); return; }
    const l = LESSONS[r.g][+r.n - 1]; bindBlocks(main); if (window.GAMES) GAMES.init(main, H);
    bindQuiz(main, l._qs || l.q, (s, t) => { const st = stars(s, t); const key = r.g + '-' + r.n; prog[key] = Math.max(prog[key] || 0, st); save(); window.GTH && GTH.result('package', key, s, t, prog[key]); H.$('#qsum').innerHTML = `<h3>${'★'.repeat(st)}${'☆'.repeat(3 - st)} Marks: ${s} / ${t} (${Math.round(s / t * 100)}%) \u00B7 ${H.band(Math.round(s / t * 100))[0]}</h3><p>${st === 3 ? 'Package complete with full stars!' : 'Package complete. Read the explanations, then try again for 3 stars.'}</p>`; });
  }
};
})();
