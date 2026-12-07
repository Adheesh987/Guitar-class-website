/* Studio: interactive music production */
window.STUDIO = (() => {
let H, A, nodes = null, fx = null, raf = 0, userBuf = null;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function impulse(sec = 2.4) { const len = A.sampleRate * sec, b = A.createBuffer(2, len, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } return b; }
let noiseBuf = null; const noise = () => { if (noiseBuf) return noiseBuf; noiseBuf = A.createBuffer(1, A.sampleRate * .5, A.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return noiseBuf; };
function kick(t, out) { const o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g).connect(out); o.start(t); o.stop(t + .4); }
function snare(t, out) { const s = A.createBufferSource(); s.buffer = noise(); const f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; const g = A.createGain(); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + .2); const o = A.createOscillator(), og = A.createGain(); o.frequency.value = 190; og.gain.setValueAtTime(.4, t); og.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(og).connect(out); o.start(t); o.stop(t + .12); }
function hat(t, out, open) { const s = A.createBufferSource(); s.buffer = noise(); const f = A.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = A.createGain(); g.gain.setValueAtTime(.28, t); g.gain.exponentialRampToValueAtTime(.001, t + (open ? .25 : .05)); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + .3); }
function pl(m, t, v, d, out) { const s = A.createBufferSource(); s.buffer = H.ksBuffer(m); const g = A.createGain(); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d, .06); s.connect(g).connect(out); s.start(t); s.stop(t + d + .5); }
const PROG = [['Am', 'x02210', 45], ['F', '133211', 41], ['C', 'x32010', 48], ['G', '320003', 43]];
const frets = s => [...s].map(c => c === 'x' ? -1 : +c);
const LEAD = [[12, 15, 17, 15, 12, 10, 12, -1], [10, 12, 13, 12, 10, 8, 10, -1], [8, 10, 12, 10, 8, 7, 8, -1], [7, 8, 10, 12, 10, 7, 5, -1]];
const TRACKS = [['Drums', '#e63946'], ['Bass', '#ff8c1a'], ['Rhythm guitar', '#2bb673'], ['Lead guitar', '#3a86ff']];

/* ---------- mixer graph ---------- */
function buildMixer() {
  if (nodes) return nodes; A = H.ac();
  const master = A.createGain(); master.gain.value = .8;
  const low = A.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 200;
  const mid = A.createBiquadFilter(); mid.type = 'peaking'; mid.frequency.value = 1000; mid.Q.value = .9;
  const high = A.createBiquadFilter(); high.type = 'highshelf'; high.frequency.value = 4000;
  const comp = A.createDynamicsCompressor(); comp.threshold.value = 0; comp.ratio.value = 1;
  const an = A.createAnalyser(); an.fftSize = 2048;
  const verb = A.createConvolver(); verb.buffer = impulse(); const verbOut = A.createGain(); verbOut.gain.value = .9;
  const bus = A.createGain();
  bus.connect(low).connect(mid).connect(high).connect(comp).connect(master).connect(an).connect(A.destination);
  verb.connect(verbOut).connect(bus);
  const ch = TRACKS.map(() => { const g = A.createGain(), p = A.createStereoPanner(), send = A.createGain(), mute = A.createGain(); g.connect(mute).connect(p).connect(bus); mute.connect(send).connect(verb); send.gain.value = .15; return { g, p, send, mute, m: false, s: false }; });
  ch[0].g.gain.value = .9; ch[1].g.gain.value = .8; ch[2].g.gain.value = .6; ch[3].g.gain.value = .55; ch[2].p.pan.value = -.35; ch[3].p.pan.value = .35;
  return nodes = { master, low, mid, high, comp, an, ch, bus };
}
function applyMute() { const anySolo = nodes.ch.some(c => c.s); nodes.ch.forEach(c => c.mute.gain.value = c.m || (anySolo && !c.s) ? 0 : 1); }
function mixStep(st, t) { const n = nodes, bar = Math.floor(st / 16), k = st % 16, c = PROG[bar];
  const d = n.ch[0].g, b = n.ch[1].g, r = n.ch[2].g, l = n.ch[3].g;
  if (k === 0 || k === 8 || k === 10) kick(t, d); if (k === 4 || k === 12) snare(t, d); if (k % 2 === 0) hat(t, d, k === 14);
  if ([0, 6, 8, 14].includes(k)) pl(c[2] - 12 + (k === 14 ? 7 : 0), t, .9, .4, b);
  const fr = frets(c[1]); if ([0, 4, 6, 10, 12, 14].includes(k)) { const up = [6, 10, 14].includes(k); const ns = fr.map((f, i) => f >= 0 ? H.OPEN[5 - i] + f : null).filter(x => x != null); (up ? ns.slice(-4).reverse() : ns).forEach((m, i) => pl(m, t + i * .012, up ? .22 : .3, .9, r)); }
  if (k % 2 === 0) { const f = LEAD[bar][k / 2]; if (f >= 0) pl(64 + f - 12 + 12, t, .32, .45, l); }
}
function meter(canvas) { cancelAnimationFrame(raf); const an = nodes.an; const data = new Uint8Array(an.frequencyBinCount);
  const draw = () => { if (!canvas.isConnected) return; const W = canvas.width = canvas.clientWidth * 2, Hh = canvas.height = canvas.clientHeight * 2; const g = canvas.getContext('2d'); an.getByteFrequencyData(data); g.clearRect(0, 0, W, Hh);
    const bars = 64; for (let i = 0; i < bars; i++) { const lo = Math.floor(Math.pow(data.length, i / bars)), hi = Math.floor(Math.pow(data.length, (i + 1) / bars)); let v = 0; for (let j = lo; j <= hi; j++) v = Math.max(v, data[j] || 0); const h = v / 255 * Hh; g.fillStyle = `hsl(${20 + i * 3},85%,${45 + v / 12}%)`; g.fillRect(i * W / bars + 2, Hh - h, W / bars - 4, h); }
    raf = requestAnimationFrame(draw); }; draw(); }

/* ---------- pedalboard graph ---------- */
function driveCurve(k) { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }
function buildFx() {
  if (fx) return fx; A = H.ac();
  const input = A.createGain(); const an = A.createAnalyser(); an.fftSize = 2048;
  const mic = A.createBiquadFilter(); mic.type = 'peaking'; mic.frequency.value = 3000; mic.gain.value = 0;
  const mic2 = A.createBiquadFilter(); mic2.type = 'lowshelf'; mic2.frequency.value = 250; mic2.gain.value = 0;
  const eq = A.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 1000; eq.Q.value = 1.2; eq.gain.value = 0;
  const out = A.createGain(); out.gain.value = .8;
  const P = {};
  const pedal = (id, build) => { const i = A.createGain(), o = A.createGain(), dry = A.createGain(), wet = A.createGain(); i.connect(dry).connect(o); const fxOut = build(i); fxOut.connect(wet).connect(o); dry.gain.value = 1; wet.gain.value = 0; P[id] = { i, o, dry, wet, on: false }; return P[id]; };
  pedal('comp', i => { const c = A.createDynamicsCompressor(); c.threshold.value = -30; c.ratio.value = 6; const g = A.createGain(); g.gain.value = 1.8; P._comp = c; i.connect(c).connect(g); return g; });
  pedal('drive', i => { const pre = A.createGain(); pre.gain.value = 3; const ws = A.createWaveShaper(); ws.curve = driveCurve(30); ws.oversample = '4x'; const tone = A.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 3500; const post = A.createGain(); post.gain.value = .35; P._drive = ws; P._pre = pre; i.connect(pre).connect(ws).connect(tone).connect(post); return post; });
  pedal('chorus', i => { const d = A.createDelay(); d.delayTime.value = .02; const lfo = A.createOscillator(); lfo.frequency.value = 1.2; const lg = A.createGain(); lg.gain.value = .004; lfo.connect(lg).connect(d.delayTime); lfo.start(); const mix = A.createGain(); i.connect(mix); i.connect(d).connect(mix); P._lfo = lfo; P._depth = lg; return mix; });
  pedal('delay', i => { const d = A.createDelay(2); d.delayTime.value = .375; const fb = A.createGain(); fb.gain.value = .4; const mix = A.createGain(); i.connect(mix); i.connect(d); d.connect(fb).connect(d); d.connect(mix); P._dly = d; P._fb = fb; return mix; });
  pedal('reverb', i => { const cv = A.createConvolver(); cv.buffer = impulse(3); const mix = A.createGain(); const wg = A.createGain(); wg.gain.value = .6; i.connect(mix); i.connect(cv).connect(wg).connect(mix); P._rv = wg; return mix; });
  input.connect(mic).connect(mic2).connect(P.comp.i); P.comp.o.connect(P.drive.i); P.drive.o.connect(P.chorus.i); P.chorus.o.connect(P.delay.i); P.delay.o.connect(P.reverb.i); P.reverb.o.connect(eq).connect(out).connect(an).connect(A.destination);
  return fx = { input, P, an, mic, mic2, eq, out };
}
const RIFF = [['Em', '022000'], ['C', 'x32010'], ['G', '320003'], ['D', 'xx0232']];
const ARP = [0, 2, 3, 4, 5, 4, 3, 2];
function fxStep(st, t) { const bar = Math.floor(st / 8), k = st % 8; const fr = frets(RIFF[bar][1]); const ns = fr.map((f, i) => f >= 0 ? H.OPEN[5 - i] + f : null).filter(x => x != null); const m = ns[Math.min(ns.length - 1, ARP[k] % ns.length)]; pl(m, t, .5, .9, fx.input); }

/* ---------- UI ---------- */
const EQB = () => H.EQB;
const knob = (id, label, min, max, val, step = 1, unit = '') => `<label style="display:block;margin:6px 0"><span class="row" style="justify-content:space-between"><b>${label}</b><span id="${id}v">${val}${unit}</span></span><input type="range" id="${id}" min="${min}" max="${max}" value="${val}" step="${step}"></label>`;
function render(h, mods) { H = h;
  const PEDALS = [['comp', 'Compressor', '#3a86ff', 'Evens out loud and quiet notes'], ['drive', 'Overdrive', '#f4c20d', 'Crunchy, warm distortion'], ['chorus', 'Chorus', '#2bb673', 'Shimmery doubled sound'], ['delay', 'Delay', '#9b5de5', 'Echo repeats'], ['reverb', 'Reverb', '#e63946', 'Room or hall space']];
  const SEC = {
  mixer: `<h3 class="sec">Mixing desk</h3>
  <div class="card w"><div class="row"><button class="btn" id="mxPlay">▶ Play the band</button><span class="note">A 4-bar loop: Am F C G at 96 BPM</span></div>
  <div class="grid" style="margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))">${TRACKS.map((t, i) => `<div class="card" style="border-top:6px solid ${t[1]}"><h4>${t[0]}</h4>${knob('mxV' + i, 'Volume', 0, 100, [90, 80, 60, 55][i], 1, '%')}${knob('mxP' + i, 'Pan', -100, 100, [0, 0, -35, 35][i], 1)}${knob('mxR' + i, 'Reverb send', 0, 100, 15, 1, '%')}<div class="row"><button class="btn sm g" data-mute="${i}">Mute</button><button class="btn sm g" data-solo="${i}">Solo</button></div></div>`).join('')}</div>
  <div class="g2" style="margin-top:12px"><div class="card"><h4>Master EQ</h4>${knob('mxLo', 'Bass (200 Hz)', -15, 15, 0, 1, ' dB')}${knob('mxMid', 'Mids (1 kHz)', -15, 15, 0, 1, ' dB')}${knob('mxHi', 'Treble (4 kHz)', -15, 15, 0, 1, ' dB')}</div>
  <div class="card"><h4>Master compressor and volume</h4><label class="row" style="gap:8px"><input type="checkbox" id="mxComp"> Compressor on</label>${knob('mxTh', 'Threshold', -50, 0, -24, 1, ' dB')}${knob('mxRa', 'Ratio', 1, 20, 4, 1, ':1')}${knob('mxM', 'Master volume', 0, 100, 80, 1, '%')}</div></div>
  <div class="fig" style="min-height:160px;margin-top:12px"><canvas id="mxCv" style="width:100%;height:160px;background:#0b1120;border-radius:12px"></canvas></div><p class="note">The live spectrum: bass on the left, treble on the right.</p>
  <div class="grid" style="margin-top:10px">${[['Volume (fader)', 'Balance first: most mixes are fixed by levels.'], ['Pan', 'Spread guitars left and right, keep drums and bass in the middle.'], ['Mute and solo', 'Solo a track to hear it alone.'], ['EQ', 'Boost or cut bass, mids and treble.'], ['Compressor', 'Squashes loud peaks so everything is more even.'], ['Reverb send', 'Puts each track in a room. More = further away.']].map(x => `<div class="card"><b>${x[0]}</b><p class="adult" style="margin:4px 0 0">${x[1]}</p></div>`).join('')}</div></div>
  `,
  pedals: `<h3 class="sec">Pedalboard</h3>
  <div class="card w"><div class="row"><button class="btn" id="fxPlay">▶ Play guitar</button><span class="note">Tap a pedal to switch it on. Order: compressor, drive, modulation, time effects.</span></div><div class="row" style="margin-top:8px"><b>Use a real recording:</b><input type="file" id="fxFile" accept="audio/*"><span class="note" id="fxFileTxt">Record your guitar on a phone (clean, no effects) and load it here. It plays through the pedals instead of the built-in guitar.</span></div>
  <div class="flow" style="margin-top:12px"><span class="box">Guitar</span><span class="ar">→</span>${PEDALS.map(p => `<button class="pedal" data-pd="${p[0]}" style="--pc:${p[2]}"><span class="led"></span><b>${p[1]}</b><small>${p[3]}</small></button><span class="ar">→</span>`).join('')}<span class="box">Amp</span></div>
  <div class="grid" style="margin-top:12px">
  <div class="card">${knob('pdTh', 'Compressor threshold', -60, 0, -30, 1, ' dB')}</div>
  <div class="card">${knob('pdDr', 'Drive amount', 1, 100, 30)}</div>
  <div class="card">${knob('pdRate', 'Chorus speed', 0.2, 6, 1.2, 0.1, ' Hz')}${knob('pdDep', 'Chorus depth', 0, 10, 4, 1)}</div>
  <div class="card">${knob('pdT', 'Delay time', 50, 1000, 375, 5, ' ms')}${knob('pdF', 'Delay repeats (feedback)', 0, 85, 40, 1, '%')}</div>
  <div class="card">${knob('pdR', 'Reverb amount', 0, 100, 60, 1, '%')}</div></div>
  <div class="fig" style="min-height:120px;margin-top:12px"><canvas id="fxCv" style="width:100%;height:120px;background:#0b1120;border-radius:12px"></canvas></div></div>
  `,
  mic: `<h3 class="sec">Microphone position</h3>
  <div class="card w"><p class="adult">Press play, then choose where the mic points. Hear how the tone changes.</p><button class="btn fxGo" style="margin-bottom:10px">\u25B6 Play / stop guitar</button><div class="chips" id="micCh">${[['flat', 'Direct (no mic colour)'], ['cone', 'Amp: centre of speaker (bright)'], ['edge', 'Amp: edge of speaker (darker)'], ['room', 'Amp: far back (roomy, thin)'], ['fret', 'Acoustic: 12th fret (balanced)'], ['hole', 'Acoustic: into soundhole (boomy)'], ['bridge', 'Acoustic: near bridge (thin, plucky)']].map((m, i) => `<button class="chip ${i ? '' : 'on'}" data-m="${m[0]}">${m[1]}</button>`).join('')}</div><p id="micTxt" class="note"></p></div>
  `,
  eq: `<h3 class="sec">EQ lab</h3>
  <div class="card w"><p class="adult">Press play, then sweep a boost or cut across the spectrum. Tap a coloured band to hear a test tone.</p><button class="btn fxGo" style="margin-bottom:10px">\u25B6 Play / stop guitar</button>${knob('eqF', 'Frequency', 0, 1000, 500, 1, '')}${knob('eqG', 'Boost or cut', -18, 18, 9, 1, ' dB')}<div class="fig" style="min-height:180px"><svg id="eqSvg"></svg></div><div id="eqMap" class="scroll" style="margin-top:8px"></div><p id="eqInfo"></p></div>
  `,
  comp: `<h3 class="sec">Compressor and delay tools</h3>
  <div class="g2"><div class="card w"><h4>Compressor curve</h4>${knob('cThR', 'Threshold', -40, 0, -20, 1, ' dB')}${knob('cRaR', 'Ratio', 1, 20, 4, 1, ':1')}<div class="fig" style="min-height:240px"><svg id="cSvg"></svg></div><p id="cTxt"></p></div>
  <div class="card w"><h4>Delay time calculator</h4><label>Song tempo (BPM) <input type="number" id="dBpm" value="120" min="20" max="1200" style="width:110px"></label><table style="margin-top:10px"><tbody id="dTbl"></tbody></table></div></div>
  `,
  terms: `<h3 class="sec">Studio words: tap to flip</h3>
  <div class="chips" id="trTabs">${H.PROD.map((p, i) => `<button class="chip ${i ? '' : 'on'}" data-i="${i}">${p.h.replace(/^\d+\.\s*/, '')}</button>`).join('')}</div>
  <div class="grid" id="trList" style="margin-top:12px"></div>`
  };
  if (mods) return mods.map(m => SEC[m]).join('');
  return `<h2>Studio</h2><p class="lead">Press play and move things. You'll hear what each tool does.</p>
  ` + ['mixer','pedals','mic','eq','comp','terms'].map(m => SEC[m]).join(''); }
const MIC = { flat: [0, 0, 'No mic colouring: the clean direct sound.'], cone: [7, -2, 'Centre of the cone: brightest, most pick attack.'], edge: [-6, 3, 'Edge of the cone: darker and warmer.'], room: [-3, -8, 'Far back: more room, less bass, less punch.'], fret: [1, 1, 'Aimed at the 12th to 14th fret: the most balanced acoustic tone.'], hole: [-4, 10, 'Into the soundhole: boomy bass. Usually avoided.'], bridge: [5, -6, 'Near the bridge: thin and plucky.'] };
function init(h) { H = h; A = H.ac(); cancelAnimationFrame(raf);
  const $ = H.$, $$ = H.$$;
  const setv = (id, txt) => { const e = $('#' + id + 'v'); if (e) e.textContent = txt; };
  const syncFx = () => { if (!fx) return; const P = fx.P; const v = id => { const e = $('#' + id); return e ? +e.value : null; };
    if (v('pdTh') != null) { P._comp.threshold.value = v('pdTh'); const k = v('pdDr'); P._drive.curve = driveCurve(k); P._pre.gain.value = 1 + k / 15; P._lfo.frequency.value = v('pdRate'); P._depth.gain.value = v('pdDep') / 1000; P._dly.delayTime.value = v('pdT') / 1000; P._fb.gain.value = v('pdF') / 100; P._rv.gain.value = v('pdR') / 100; }
    ['comp', 'drive', 'chorus', 'delay', 'reverb'].forEach(id => { P[id].dry.gain.value = P[id].on ? 0 : 1; P[id].wet.gain.value = P[id].on ? 1 : 0; }); };
  const fxBtn = on => { const b = $('#fxPlay'); if (b) b.textContent = on ? '\u25A0 Stop' : '\u25B6 Play guitar'; };
  const startFx = () => { if (H.loopKind() === 'fx') { H.stopLoop(); return; } buildFx(); syncFx();
    if (userBuf) { const src = H.ac().createBufferSource(); src.buffer = userBuf; src.loop = true; src.connect(fx.input); src.start(); H.startLoop(() => 3600, () => 1, () => {}, () => { try { src.stop(); } catch (e) {} fxBtn(false); }, 'fx', () => {}); }
    else H.startLoop(() => 60 / 90 / 2, () => 32, (st, t) => fxStep(st, t), () => fxBtn(false), 'fx', () => {});
    fxBtn(true); const cv = $('#fxCv'); if (cv) { const save = nodes; nodes = { an: fx.an }; meter(cv); nodes = save; } };
  $$('.fxGo').forEach(b => b.onclick = () => startFx());
  // mixer
  if ($('#mxPlay')) {
  $('#mxPlay').onclick = () => { if (H.loopKind() === 'mix') { H.stopLoop(); return; } buildMixer(); syncMix(); H.startLoop(() => 60 / 96 / 4, () => 64, (st, t) => mixStep(st, t), () => { const b = $('#mxPlay'); if (b) b.textContent = '▶ Play the band'; }, 'mix', () => {}); $('#mxPlay').textContent = '■ Stop'; meter($('#mxCv')); };
  const syncMix = () => { if (!nodes) return; TRACKS.forEach((_, i) => { nodes.ch[i].g.gain.value = $('#mxV' + i).value / 100; nodes.ch[i].p.pan.value = $('#mxP' + i).value / 100; nodes.ch[i].send.gain.value = $('#mxR' + i).value / 100; });
    nodes.low.gain.value = +$('#mxLo').value; nodes.mid.gain.value = +$('#mxMid').value; nodes.high.gain.value = +$('#mxHi').value; const on = $('#mxComp').checked; nodes.comp.threshold.value = on ? +$('#mxTh').value : 0; nodes.comp.ratio.value = on ? +$('#mxRa').value : 1; nodes.master.gain.value = $('#mxM').value / 100; applyMute(); };
  $$('input[id^=mx]').forEach(el => el.addEventListener('input', () => { const u = { mxLo: ' dB', mxMid: ' dB', mxHi: ' dB', mxTh: ' dB', mxRa: ':1' }[el.id] || (el.id.startsWith('mxP') ? '' : '%'); if (el.type === 'range') setv(el.id, el.value + u); syncMix(); }));
  $$('[data-mute]').forEach(b => b.onclick = () => { buildMixer(); const c = nodes.ch[+b.dataset.mute]; c.m = !c.m; b.classList.toggle('on', c.m); b.style.background = c.m ? 'var(--bad)' : ''; b.style.color = c.m ? '#fff' : ''; applyMute(); });
  $$('[data-solo]').forEach(b => b.onclick = () => { buildMixer(); const c = nodes.ch[+b.dataset.solo]; c.s = !c.s; b.style.background = c.s ? '#f4c20d' : ''; applyMute(); });
  }
  // pedals
  if ($('#fxPlay')) {
  $('#fxPlay').onclick = () => startFx();
  $('#fxFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { userBuf = await H.ac().decodeAudioData(await f.arrayBuffer()); $('#fxFileTxt').textContent = 'Loaded: ' + f.name + '. Press Play to hear it through the pedals.'; if (H.loopKind() === 'fx') H.stopLoop(); startFx(); } catch (er) { $('#fxFileTxt').textContent = 'Sorry, that file could not be read. Try an MP3, M4A or WAV.'; } };
    $$('[data-pd]').forEach(b => b.onclick = () => { buildFx(); const p = fx.P[b.dataset.pd]; p.on = !p.on; b.classList.toggle('on', p.on); syncFx(); if (H.loopKind() !== 'fx') startFx(); });
  $$('input[id^=pd]').forEach(el => el.addEventListener('input', () => { const u = { pdTh: ' dB', pdRate: ' Hz', pdT: ' ms', pdF: '%', pdR: '%' }[el.id] || ''; setv(el.id, el.value + u); syncFx(); }));
  }
  // mic
  if ($('#micCh')) {
  const setMic = m => { buildFx(); const v = MIC[m]; fx.mic.gain.value = v[0]; fx.mic2.gain.value = v[1]; $('#micTxt').textContent = v[2]; };
  $('#micCh').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; $$('#micCh .chip').forEach(c => c.classList.toggle('on', c === b)); setMic(b.dataset.m); if (H.loopKind() !== 'fx') startFx(); };
  $('#micTxt').textContent = MIC.flat[2];
  }
  // EQ lab
  if ($('#eqSvg')) {
  const fOf = v => Math.round(20 * Math.pow(1000, v / 1000));
  const eqSvg = $('#eqSvg'); const drawEq = () => { if (!eqSvg.isConnected) return; const f = fOf(+$('#eqF').value), g = +$('#eqG').value; setv('eqF', f >= 1000 ? (f / 1000).toFixed(1) + ' kHz' : f + ' Hz'); setv('eqG', g + ' dB');
    if (fx) { fx.eq.frequency.value = f; fx.eq.gain.value = g; }
    const W = eqSvg.clientWidth || 600, Hh = eqSvg.clientHeight || 180; const lx = x => Math.log10(x / 20) / 3 * W; const yv = db => Hh / 2 - db / 20 * (Hh / 2 - 10);
    let s = `<line x1="0" x2="${W}" y1="${yv(0)}" y2="${yv(0)}" stroke="var(--line)"/>`; [50, 100, 200, 500, 1000, 2000, 5000, 10000].forEach(x => s += `<line x1="${lx(x)}" x2="${lx(x)}" y1="0" y2="${Hh}" stroke="var(--line)" stroke-dasharray="2 4"/><text x="${lx(x) + 3}" y="${Hh - 4}" font-size="12" fill="currentColor">${x >= 1000 ? x / 1000 + 'k' : x}</text>`);
    let d = ''; for (let i = 0; i <= 200; i++) { const x = 20 * Math.pow(1000, i / 200); const oct = Math.log2(x / f); const resp = g * Math.exp(-(oct * oct) / (2 * .35 * .35)); d += (i ? 'L' : 'M') + lx(x).toFixed(1) + ' ' + yv(resp).toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="#c9a227" stroke-width="4"/><circle cx="${lx(f)}" cy="${yv(g)}" r="8" fill="#c9a227"/>`; const band = EQB().find(b => f >= b[1] && f < b[2]) || EQB()[6];
    eqSvg.innerHTML = s; $('#eqInfo').innerHTML = `<b>${band[0]}:</b> ${band[3]} ${H.kid(band[4])}`; };
  new ResizeObserver(drawEq).observe(eqSvg); $('#eqF').oninput = () => { drawEq(); if (H.loopKind() !== 'fx') startFx(); }; $('#eqG').oninput = drawEq; drawEq();
  const lx = f => Math.log10(f / 20) / Math.log10(1000);
  const cols = ['#1e2d52', '#8a4b26', '#b85a1d', '#c9a227', '#f39b3c', '#f4c20d', '#9b5de5']; let ms = `<svg viewBox="0 0 900 70" style="min-width:600px;width:100%">`; EQB().forEach((b, i) => { const x1 = lx(b[1]) * 900, x2 = lx(b[2]) * 900; ms += `<g data-eq="${i}" style="cursor:pointer"><rect x="${x1}" y="4" width="${x2 - x1 - 2}" height="60" rx="6" fill="${cols[i]}"/><text x="${(x1 + x2) / 2}" y="40" text-anchor="middle" font-size="${x2 - x1 > 110 ? 15 : 11}" font-weight="800" fill="#fff">${b[0]}</text></g>`; }); $('#eqMap').innerHTML = ms + '</svg>';
  $('#eqMap').onclick = e => { const g = e.target.closest('[data-eq]'); if (!g) return; const b = EQB()[+g.dataset.eq]; H.tone(Math.sqrt(b[1] * b[2]), 0, 1.2, .2, 'sine'); $('#eqF').value = Math.round(Math.log10(Math.sqrt(b[1] * b[2]) / 20) / 3 * 1000); drawEq(); };
  }
  // compressor curve
  if ($('#cSvg')) {
  const cs = $('#cSvg'); const drawC = () => { if (!cs.isConnected) return; const th = +$('#cThR').value, ra = +$('#cRaR').value; setv('cThR', th + ' dB'); setv('cRaR', ra + ':1');
    const W = cs.clientWidth || 300, Hh = cs.clientHeight || 240, p = 30; const X = d => p + (d + 48) / 48 * (W - p - 10), Y = d => Hh - p - (d + 48) / 48 * (Hh - p - 10); const out = d => d <= th ? d : th + (d - th) / ra;
    cs.innerHTML = `<rect x="${p}" y="10" width="${W - p - 10}" height="${Hh - p - 10}" fill="none" stroke="var(--line)"/><line x1="${X(-48)}" y1="${Y(-48)}" x2="${X(0)}" y2="${Y(0)}" stroke="var(--mute)" stroke-dasharray="4 4"/><line x1="${X(th)}" x2="${X(th)}" y1="10" y2="${Hh - p}" stroke="var(--acc)" stroke-dasharray="3 3"/><polyline points="${X(-48)},${Y(-48)} ${X(th)},${Y(th)} ${X(0)},${Y(out(0))}" fill="none" stroke="var(--acc)" stroke-width="4"/><text x="${W / 2}" y="${Hh - 6}" text-anchor="middle" font-size="12" fill="currentColor">input (dB)</text>`;
    const over = -th; $('#cTxt').innerHTML = `A 0 dB peak is turned down by <b>${(over - over / ra).toFixed(1)} dB</b>.`; };
  new ResizeObserver(drawC).observe(cs); $('#cThR').oninput = drawC; $('#cRaR').oninput = drawC; drawC();
  const dl = () => { const b = +$('#dBpm').value || 120; const q = 60000 / b; $('#dTbl').innerHTML = [['Quarter note (1 beat)', q], ['Dotted eighth', q * .75], ['Eighth note', q / 2], ['Quarter-note triplet', q * 2 / 3], ['Sixteenth note', q / 4], ['Half note', q * 2]].map(r => `<tr><td>${r[0]}</td><td style="text-align:right;white-space:nowrap"><b>${Math.round(r[1])} ms</b> <button class="btn sm g" data-ms="${Math.round(r[1])}">Use</button></td></tr>`).join(''); };
  $('#dBpm').oninput = dl; dl(); $('#dTbl').onclick = e => { const b = e.target.closest('[data-ms]'); if (!b) return; buildFx(); if ($('#pdT')) { $('#pdT').value = Math.min(1000, +b.dataset.ms); setv('pdT', $('#pdT').value + ' ms'); } else fx.P._dly.delayTime.value = Math.min(1000, +b.dataset.ms) / 1000; fx.P.delay.on = true; const pb = $('[data-pd=delay]'); if (pb) pb.classList.add('on'); syncFx(); if (H.loopKind() !== 'fx') startFx(); };
  }
  // flip cards
  if ($('#trTabs')) {
  const terms = i => { $('#trList').innerHTML = H.PROD[i].items.map(t => `<button class="card flip" style="text-align:left;cursor:pointer;font:inherit;color:inherit;min-height:120px"><h4>${t.t}</h4><div class="kid" style="margin:0">${t.k}</div><p class="adult back" style="display:none;margin-top:8px">${t.d}</p><span class="note">Tap for more</span></button>`).join(''); };
  $('#trTabs').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; $$('#trTabs .chip').forEach(c => c.classList.toggle('on', c === b)); terms(+b.dataset.i); };
  $('#trList').onclick = e => { const c = e.target.closest('.flip'); if (!c) return; const bk = c.querySelector('.back'); bk.style.display = bk.style.display === 'none' ? '' : 'none'; };
  terms(0);
  }
}
return { render, init };
})();
