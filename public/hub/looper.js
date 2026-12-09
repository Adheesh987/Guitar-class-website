/* Looper Studio: multi-track looper with count-in, auto-stop after N bars, overdub, undo, extend, drum beats, mixer and WAV export.
   LOOPER.render(H) / LOOPER.init(H) / LOOPER.stop() */
window.LOOPER = (() => {
const BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, '');
let H, A, master, sr = 48000;
const S = { autosave: true, bpm: 90, beats: 4, bars: 4, countIn: 1, mode: 'auto', click: true, clickVol: .6, keepPlaying: true, monitor: false, overdub: false, extN: 4, extMode: 'repeat', lat: null };
try { const l = parseFloat(localStorage.getItem('gth-loop-lat')); if (l >= 0 && l < .6) S.lat = l; if (localStorage.getItem('gth-loop-auto') === '0') S.autosave = false; } catch (e) {}
const COLORS = ['#c9a227', '#3a86ff', '#2bb673', '#9b5de5', '#e63946', '#f4c20d', '#00a8a8', '#ff6fb5'];
let tracks = [], loopLen = 0, tid = 0, play = null, rec = null, mic = null, cal = null, root = null, msgT = '';
const beatDur = () => 60 / S.bpm, barDur = () => S.beats * beatDur();
const loopDur = () => loopLen ? loopLen / sr : S.bars * barDur();
const loopBars = () => loopLen ? Math.round(loopDur() / barDur()) : S.bars;
const esc = s => H.esc(String(s));
const $ = s => root && root.querySelector(s), $$ = s => root ? [...root.querySelectorAll(s)] : [];
const latency = () => S.lat != null ? S.lat : Math.min(.25, (A.baseLatency || .01) + (A.outputLatency || .02) + .02);

function audio() { if (A) return A; A = H.ac(); sr = A.sampleRate; master = A.createGain(); master.gain.value = .9; master.connect(A.destination); return A; }
function clickAt(t, accent, vol = S.clickVol) { if (vol <= 0) return; const o = A.createOscillator(), g = A.createGain(); o.frequency.value = accent ? 1760 : 1100; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((accent ? .9 : .55) * vol, t + .001); g.gain.exponentialRampToValueAtTime(.0005, t + .025); o.connect(g).connect(A.destination); o.start(t); o.stop(t + .03); }
const say = t => { msgT = t; const m = $('#lpMsg'); if (m) m.innerHTML = t; };


/* ---------- recording history: website account (GTH.recordings) or this device (IndexedDB) ---------- */
const IDB = (() => { let dbp = null; const mem = new Map();
  const db = () => dbp || (dbp = new Promise((res, rej) => { try { const r = indexedDB.open('gth-recordings', 1); r.onupgradeneeded = () => r.result.createObjectStore('recs', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
  const tx = async (mode, fn) => { try { const d = await db(); return await new Promise((res, rej) => { const t = d.transaction('recs', mode); const st = t.objectStore('recs'); const r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); } catch (e) { return fn(null); } };
  return { where: 'this device',
    async list() { const all = await tx('readonly', st => st ? st.getAll() : { result: [...mem.values()] }); return (all || []).map(r => ({ ...r, blob: undefined })).sort((a, b) => b.updated_at.localeCompare(a.updated_at)); },
    async save(r) { const old = await tx('readonly', st => st ? st.get(r.id) : { result: mem.get(r.id) }); const row = { ...r, created_at: old ? old.created_at : new Date().toISOString(), updated_at: new Date().toISOString(), teacher_note: old ? old.teacher_note : null }; await tx('readwrite', st => st ? st.put(row) : mem.set(r.id, row)); return r.id; },
    async blob(id) { const r = await tx('readonly', st => st ? st.get(id) : { result: mem.get(id) }); return r && r.blob; },
    async rename(id, title) { const r = await tx('readonly', st => st ? st.get(id) : { result: mem.get(id) }); if (r) { r.title = title; await tx('readwrite', st => st ? st.put(r) : mem.set(id, r)); } },
    async remove(id) { await tx('readwrite', st => st ? st.delete(id) : mem.delete(id)); } }; })();
const STORE = () => (window.GTH && GTH.recordings) || IDB;
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
let sess = { id: null, title: '', dirty: false, timer: null, saving: false, saved: '' };
const defTitle = () => 'Loop ' + new Date().toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function loadLame() { if (window.lamejs) return Promise.resolve(); return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = BASE + 'lame.min.js'; sc.onload = res; sc.onerror = () => rej(new Error('MP3 encoder did not load')); document.head.appendChild(sc); }); }
const MP3_RATE = 44100, MP3_DELAY = 1105;
async function mp3(L, R) { await loadLame(); const enc = new lamejs.Mp3Encoder(2, MP3_RATE, 128); const out = []; const n = L.length, B = 1152; const l16 = new Int16Array(B), r16 = new Int16Array(B);
  const conv = (src, dst, i) => { for (let j = 0; j < B; j++) { const v = i + j < n ? Math.max(-1, Math.min(1, src[i + j])) : 0; dst[j] = v < 0 ? v * 0x8000 : v * 0x7fff; } };
  for (let i = 0, k = 0; i < n; i += B, k++) { conv(L, l16, i); conv(R, r16, i); const b = enc.encodeBuffer(l16, r16); if (b.length) out.push(new Uint8Array(b)); if (k % 200 === 199) await new Promise(r => setTimeout(r, 0)); }
  const e = enc.flush(); if (e.length) out.push(new Uint8Array(e)); return new Blob(out, { type: 'audio/mpeg' }); }
async function renderMix(times = 1, rate = sr) { const n = Math.round(loopLen / sr * rate) * times; const off = new OfflineAudioContext(2, n, rate);
  tracks.filter(t => t.data && audible(t)).forEach(t => { const b = off.createBuffer(1, loopLen, sr); b.copyToChannel(t.data, 0); const s = off.createBufferSource(); s.buffer = b; s.loop = true; const g = off.createGain(); g.gain.value = t.vol; const p = off.createStereoPanner(); p.pan.value = t.pan; s.connect(g).connect(p).connect(off.destination); s.start(0); });
  const r = await off.startRendering(); return [r.getChannelData(0), r.getChannelData(1)]; }
function dirty(now) { sess.dirty = true; clearTimeout(sess.timer); if (!S.autosave) { saveState(); return; } sess.timer = setTimeout(autosave, now ? 50 : 1800); saveState(); }
function saveState(t) { if (t != null) sess.saved = t; const el = $('#lpSaved'); if (el) el.innerHTML = sess.saving ? '⏳ Saving...' : sess.dirty ? (S.autosave ? '✏️ Changes will save in a moment' : '✏️ Not saved yet') : sess.saved || ''; }
async function autosave(force) { if (!loopLen || !tracks.some(t => t.data)) { sess.dirty = false; return saveState(''); } if (rec && !rec.done) { sess.timer = setTimeout(autosave, 2500); return; } if (sess.saving) { sess.timer = setTimeout(autosave, 1000); return; }
  sess.saving = true; sess.dirty = false; saveState(); try { const [L, R] = await renderMix(1, MP3_RATE); const blob = await mp3(L, R); const id = sess.id || uuid(); if (!sess.title) sess.title = defTitle();
    await STORE().save({ id, title: sess.title, bpm: S.bpm, beats: S.beats, bars: loopBars(), seconds: +(loopDur()).toFixed(2), bytes: blob.size, tracks: tracks.filter(t => t.data).map(t => t.name).join(', ').slice(0, 390), blob });
    sess.id = id; sess.saving = false; saveState(`✅ Saved to <a href="#recordings">My recordings</a> (${STORE().where}) at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`); }
  catch (e) { sess.saving = false; sess.dirty = true; saveState('⚠️ Could not save: ' + esc(e.message || e)); } }

/* ---------- tracks ---------- */
function addTrack(name, data) { const t = { id: ++tid, name: name || 'Track ' + (tracks.length + 1), color: COLORS[tracks.length % COLORS.length], data: data || null, undo: [], vol: .85, pan: 0, mute: false, solo: false, armed: false }; tracks.push(t); if (!tracks.some(x => x.armed)) t.armed = true; return t; }
const armed = () => tracks.find(t => t.armed) || null;
function audible(t) { const anySolo = tracks.some(x => x.solo); return !t.mute && (!anySolo || t.solo); }
function gains() { if (!play) return; tracks.forEach(t => { const n = play.nodes[t.id]; if (n) { n.g.gain.setTargetAtTime(audible(t) ? t.vol : 0, A.currentTime, .02); n.p.pan.setTargetAtTime(t.pan, A.currentTime, .02); } }); }
function startTrack(t) { if (!play) return; stopTrack(t); if (!t.data || !loopLen) return; const b = A.createBuffer(1, loopLen, sr); b.copyToChannel(t.data, 0); const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = b.duration;
  const g = A.createGain(), p = A.createStereoPanner(); g.gain.value = audible(t) ? t.vol : 0; p.pan.value = t.pan; s.connect(g).connect(p).connect(master);
  const now = A.currentTime + .03, ld = loopDur(); if (now <= play.t0) s.start(play.t0, 0); else s.start(now, ((now - play.t0) % ld + ld) % ld); play.nodes[t.id] = { s, g, p }; }
function stopTrack(t) { const n = play && play.nodes[t.id]; if (n) { try { n.s.stop(); } catch (e) {} n.s.disconnect(); delete play.nodes[t.id]; } }

/* ---------- transport ---------- */
function start(t0) { audio(); if (play) stop(true); play = { t0: t0 || A.currentTime + .12, nodes: {}, nb: 0 }; tracks.forEach(startTrack);
  play.timer = setInterval(tick, 25); tick(); raf(); render2(); }
function tick() { if (!play) return; if (!root || !root.isConnected) return stop();
  const bd = beatDur(); let k = play.nb; while (true) { const t = play.t0 + k * bd; if (t > A.currentTime + .12) break; if (t >= A.currentTime - .01 && S.click) clickAt(t, k % S.beats === 0); k++; } play.nb = k;
  if (rec && !rec.done) { const now = A.currentTime;
    if (now < rec.startT) { const left = rec.startT - now; const beatsLeft = Math.ceil(left / bd); say(rec.countIn ? `<b class="lp-big">${beatsLeft}</b> Get ready... recording starts after the count-in` : `<b class="lp-big">${beatsLeft}</b> Recording starts at the next bar...`); }
    else { const bar = Math.floor((now - rec.startT) / barDur()) + 1; say(`<span class="lp-rec-dot"></span> Recording <b>${esc(rec.t.name)}</b>: bar ${bar}${rec.endT ? ' of ' + rec.bars : ' (press Stop recording when done)'}`); }
    if (rec.endT && now > rec.endT + latency() + .2) finishRec(); } }
function stop(keep) { if (rec && !rec.done) { if (A.currentTime > rec.startT + .2) { rec.endT = rec.endT ? Math.min(rec.endT, A.currentTime) : quantEnd(); finishRec(); } else { rec = null; say('Recording cancelled.'); } }
  if (play) { clearInterval(play.timer); Object.values(play.nodes).forEach(n => { try { n.s.stop(); } catch (e) {} }); play = null; } if (!keep) { render2(); if (!rec) say(loopLen ? 'Stopped. Press Play to hear your loop.' : 'Ready. Turn on the mic, then press Record.'); } }
function raf() { const step = () => { if (!play || !root || !root.isConnected) { const ph = $('#lpHead'); if (ph) ph.style.left = '0%'; return; } const now = A.currentTime; const ld = loopDur(); const pos = now < play.t0 ? 0 : ((now - play.t0) % ld) / ld;
    const ph = $('#lpHead'); if (ph) ph.style.left = (pos * 100) + '%'; const bb = $('#lpBeat'); if (bb && now >= play.t0) { const beat = Math.floor((now - play.t0) / beatDur()) % S.beats; if (bb.dataset.b != beat) { bb.dataset.b = beat; bb.innerHTML = Array.from({ length: S.beats }, (_, i) => `<i class="${i === beat ? 'on' : ''} ${i === 0 ? 'one' : ''}"></i>`).join(''); } } requestAnimationFrame(step); }; requestAnimationFrame(step); }

/* ---------- microphone ---------- */
async function micOn() { audio(); try { if (A.state !== 'running') A.resume(); } catch (e) {} if (mic) return true; try {
  const stream = window.TUNER ? await TUNER.getMic() : await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); try { if (A.state !== 'running') await A.resume(); } catch (e) {}
  const src = A.createMediaStreamSource(stream); const proc = A.createScriptProcessor(2048, 1, 1); const mute = A.createGain(); mute.gain.value = 0; src.connect(proc); proc.connect(mute).connect(A.destination);
  const mon = A.createGain(); mon.gain.value = S.monitor ? 1 : 0; src.connect(mon).connect(master);
  proc.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i += 8) pk = Math.max(pk, Math.abs(d[i])); const m = $('#lpMeter'); if (m) m.style.width = Math.min(100, pk * 140) + '%';
    const t = (e.playbackTime || A.currentTime) - d.length / sr; if ((rec && !rec.done && t > rec.startT - .6) || cal) (cal ? cal.chunks : rec.chunks).push({ t, d: new Float32Array(d) }); };
  mic = { stream, src, proc, mon }; render2(); return true; } catch (e) { say((window.TUNER ? TUNER.micHelp(e, 'looper') : '<b>Microphone not available.</b>') + ' You can still use drum beats and load audio files.'); return false; } }
function micOff() { if (!mic) return; mic.stream.getTracks().forEach(t => t.stop()); try { mic.proc.disconnect(); mic.src.disconnect(); } catch (e) {} mic = null; }
function assemble(chunks, from, n) { const out = new Float32Array(n); chunks.forEach(c => { const j0 = Math.round((c.t - from) * sr); for (let i = 0; i < c.d.length; i++) { const j = j0 + i; if (j >= 0 && j < n) out[j] = c.d[i]; } }); return out; }
function fades(d, ms = 6) { const n = Math.min(d.length >> 1, Math.round(sr * ms / 1000)); for (let i = 0; i < n; i++) { const g = i / n; d[i] *= g; d[d.length - 1 - i] *= g; } return d; }

/* ---------- recording ---------- */
const quantEnd = () => { const bars = Math.max(1, Math.round((A.currentTime - rec.startT) / barDur())); rec.bars = bars; return rec.startT + bars * barDur(); };
async function record() { if (rec && !rec.done) return stopRec(); audio(); try { if (A.state !== 'running') A.resume(); } catch (e) {} if (!(await micOn())) return;
  let t = armed(); if (!t) { t = addTrack(); tracks.forEach(x => x.armed = x === t); }
  else if (t.data && !S.overdub && !confirm(`"${t.name}" already has audio. OK = record over it. Cancel = record on a new track. (Tip: tick Overdub to add on top.)`)) { t = addTrack(); tracks.forEach(x => x.armed = x === t); }
  const manual = S.mode === 'manual'; const bars = loopLen ? loopBars() : S.bars; const now = A.currentTime;
  if (play) { const bd = barDur(); const k = Math.ceil((now + .08 - play.t0) / bd); const startT = play.t0 + Math.max(0, k) * bd; rec = { t, startT, endT: manual && !loopLen ? null : startT + bars * barDur(), bars, chunks: [], countIn: false, overdub: S.overdub && !!t.data }; }
  else { const ci = S.countIn * barDur(); const startT = now + .15 + ci; rec = { t, startT, endT: manual && !loopLen ? null : startT + bars * barDur(), bars, chunks: [], countIn: S.countIn > 0, overdub: S.overdub && !!t.data };
    if (ci) for (let i = 0; i < S.countIn * S.beats; i++) clickAt(now + .15 + i * beatDur(), i % S.beats === 0, Math.max(.5, S.clickVol)); start(startT); }
  if (manual && loopLen) rec.endT = rec.startT + bars * barDur();
  render2(); }
function stopRec() { if (!rec || rec.done) return; if (A.currentTime < rec.startT) { rec = null; say('Recording cancelled.'); render2(); return; } if (!loopLen) rec.endT = quantEnd(); else rec.endT = Math.min(rec.endT || A.currentTime, A.currentTime); say('Finishing the last bar...'); }
function finishRec() { if (!rec || rec.done) return; rec.done = true; const lat = latency(); const n = Math.max(1, Math.round((rec.endT - rec.startT) * sr)); const take = fades(assemble(rec.chunks, rec.startT + lat, n)); const t = rec.t;
  if (!loopLen) { loopLen = Math.round(rec.bars * barDur() * sr); S.bars = rec.bars; }
  const off = play ? Math.round((((rec.startT - play.t0) % loopDur()) + loopDur()) % loopDur() * sr) % loopLen : 0; const fit = new Float32Array(loopLen); for (let i = 0; i < take.length; i++) fit[(i + off) % loopLen] += take[i];
  t.undo.push(t.data); if (t.undo.length > 6) t.undo.shift();
  if (rec.overdub && t.data) { const m = new Float32Array(loopLen); for (let i = 0; i < loopLen; i++) m[i] = (t.data[i] || 0) + fit[i]; t.data = m; } else t.data = fit;
  let pk = 0; for (let i = 0; i < loopLen; i += 4) pk = Math.max(pk, Math.abs(t.data[i])); rec = null;
  say(pk < .01 ? '⚠️ That take was very quiet. Move closer to the mic or turn the guitar up, then press Undo and try again.' : `✅ ${esc(t.name)} recorded and looping. Arm another track and press Record to add more!`);
  if (play) { startTrack(t); if (!S.keepPlaying) stop(); } render2(); dirty(true); }

/* ---------- edit ---------- */
function setLoopBars(newBars, mode) { if (!loopLen) { S.bars = newBars; render2(); return; } const oldLen = loopLen; const nl = Math.round(newBars * barDur() * sr); if (nl === oldLen) return;
  tracks.forEach(t => { if (!t.data) return; t.undo.push(t.data); const d = new Float32Array(nl); for (let i = 0; i < nl; i++) d[i] = i < oldLen ? t.data[i] : mode === 'repeat' ? t.data[i % oldLen] : 0; t.data = d; });
  loopLen = nl; S.bars = newBars; if (play) { const t0 = play.t0; stop(true); start(t0 > A.currentTime ? t0 : A.currentTime + .1); } render2(); dirty(); }
function newSession(ask = true) { if (ask && tracks.some(t => t.data) && !confirm('Start a new session? Your current loop is already saved in My recordings.')) return; if (sess.dirty) { clearTimeout(sess.timer); autosave(); } stop(); tracks = []; loopLen = 0; tid = 0; sess = { id: null, title: '', dirty: false, timer: null, saving: false, saved: '' }; const ti = $('#lpTitle'); if (ti) ti.value = ''; addTrack('Guitar 1'); render2(); say('New session. Pick your tempo and loop length, then press Record.'); }

/* ---------- drums ---------- */
const STYLES = { Rock: { k: [0, 2.5, 2], s: [1, 3], h: 'e' }, Pop: { k: [0, 1, 2, 3], s: [1, 3], h: 'e' }, Funk: { k: [0, .75, 2.5], s: [1, 3], h: 's', g: [1.75, 3.25] }, Shuffle: { k: [0, 2], s: [1, 3], h: 'sw' }, Ballad: { k: [0, 2.5], s: [2], h: 'q' }, 'Just hi-hat': { k: [], s: [], h: 'e' } };
async function drums(style) { audio(); const bars = loopBars(); if (!loopLen) loopLen = Math.round(bars * barDur() * sr); const off = new OfflineAudioContext(1, loopLen, sr); const P = STYLES[style]; const bd = beatDur();
  const noise = off.createBuffer(1, sr, sr); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const kick = t => { const o = off.createOscillator(), g = off.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g).connect(off.destination); o.start(t); o.stop(t + .36); };
  const snare = (t, v = .7) => { const s = off.createBufferSource(); s.buffer = noise; const f = off.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200; const g = off.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); s.connect(f).connect(g).connect(off.destination); s.start(t); s.stop(t + .2); const o = off.createOscillator(), g2 = off.createGain(); o.frequency.value = 190; g2.gain.setValueAtTime(v * .6, t); g2.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(g2).connect(off.destination); o.start(t); o.stop(t + .11); };
  const hat = (t, v = .25) => { const s = off.createBufferSource(); s.buffer = noise; const f = off.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = off.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f).connect(g).connect(off.destination); s.start(t); s.stop(t + .06); };
  for (let b = 0; b < bars; b++) { const B = b * barDur(); const scale = S.beats / 4;
    P.k.filter(x => x * scale < S.beats).forEach(x => kick(B + x * bd)); (S.beats === 4 ? P.s : Array.from({ length: S.beats }, (_, i) => i).filter(i => i % 2 === 1)).forEach(x => x < S.beats && snare(B + x * bd)); (P.g || []).forEach(x => x < S.beats && snare(B + x * bd, .15));
    for (let i = 0; i < S.beats; i++) { const T = B + i * bd; if (P.h === 'q') hat(T); else if (P.h === 'e') { hat(T, .3); hat(T + bd / 2, .18); } else if (P.h === 's') [0, .25, .5, .75].forEach((x, j) => hat(T + x * bd, j ? .14 : .28)); else { hat(T, .3); hat(T + bd * 2 / 3, .18); } } }
  const buf = await off.startRendering(); if (!S.bars) S.bars = bars; const t = addTrack('Drums: ' + style, fades(buf.getChannelData(0).slice(0))); t.color = '#555'; t.vol = .7; tracks.forEach(x => x.armed = false); const next = tracks.find(x => !x.data); if (next) next.armed = true; else { const g = addTrack(); g.armed = true; }
  if (play) startTrack(t); render2(); dirty(); say(`🥁 ${style} beat added. Press Play to hear it, or Record to play along.`); }

/* ---------- files ---------- */
async function loadFile(t, file) { audio(); try { const ab = await A.decodeAudioData(await file.arrayBuffer()); const ch = ab.numberOfChannels; const raw = new Float32Array(ab.length); for (let c = 0; c < ch; c++) { const d = ab.getChannelData(c); for (let i = 0; i < d.length; i++) raw[i] += d[i] / ch; }
  let data = raw; if (ab.sampleRate !== sr) { const ratio = ab.sampleRate / sr; data = new Float32Array(Math.floor(raw.length / ratio)); for (let i = 0; i < data.length; i++) data[i] = raw[Math.floor(i * ratio)]; }
  if (!loopLen) { const bars = Math.max(1, Math.round(data.length / sr / barDur())); loopLen = Math.round(bars * barDur() * sr); S.bars = bars; }
  const fit = new Float32Array(loopLen); fit.set(data.subarray(0, loopLen)); t.undo.push(t.data); t.data = fades(fit); t.name = file.name.replace(/\.[^.]+$/, '').slice(0, 30); if (play) startTrack(t); render2(); dirty(); say('Audio file loaded into ' + esc(t.name) + '.'); } catch (e) { say('Sorry, that audio file could not be opened.'); } }

/* ---------- export ---------- */
function wav(chs, rate) { const n = chs[0].length, nc = chs.length; const buf = new ArrayBuffer(44 + n * nc * 2); const v = new DataView(buf); const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * nc * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nc, true); v.setUint32(24, rate, true); v.setUint32(28, rate * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * nc * 2, true);
  let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++) { const s = Math.max(-1, Math.min(1, chs[c][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; } return new Blob([buf], { type: 'audio/wav' }); }
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
async function exportMix(times, fmt) { if (!loopLen) return say('Record something first.'); say('⏳ Preparing your download...'); const nm = (sess.title || `loop-${S.bpm}bpm`).replace(/[^\w-]+/g, '_') + `-${loopBars() * times}bars`;
  if (fmt === 'mp3') { const [L, R] = await renderMix(times, MP3_RATE); download(await mp3(L, R), nm + '.mp3'); } else { const [L, R] = await renderMix(times); download(wav([L, R], sr), nm + '.wav'); } say(`⬇️ Mix downloaded as ${fmt === 'mp3' ? 'an MP3' : 'a WAV'} file.`); }

/* ---------- latency calibration ---------- */
async function calibrate() { if (play) stop(); if (!(await micOn())) return; say('🔊 Calibrating: use speakers (not headphones) and keep quiet for 4 seconds...'); cal = { chunks: [] }; const t0 = A.currentTime + .4; for (let i = 0; i < 6; i++) clickAt(t0 + i * .5, true, 1);
  setTimeout(() => { const n = Math.round(3.6 * sr); const d = assemble(cal.chunks, t0, n); cal = null; let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(d[i])); if (mx < .02) return say('Calibration could not hear the clicks. Turn the speaker up, move the mic closer and try again.');
    const offs = []; for (let k = 0; k < 6; k++) { const a = Math.round(k * .5 * sr), b = Math.min(n, a + Math.round(.45 * sr)); for (let i = a; i < b; i++) if (Math.abs(d[i]) > mx * .35) { offs.push((i - a) / sr); break; } }
    if (offs.length < 3) return say('Calibration was not clear. Try again in a quieter room.'); offs.sort((x, y) => x - y); S.lat = offs[offs.length >> 1]; try { localStorage.setItem('gth-loop-lat', S.lat); } catch (e) {} render2(); say(`✅ Calibrated: your recordings will be shifted ${Math.round(S.lat * 1000)} ms to land exactly on the beat.`); }, 4200); }

/* ---------- drawing ---------- */
function wave(cv, t) { const w = cv.width = cv.clientWidth * (window.devicePixelRatio || 1), h = cv.height = cv.clientHeight * (window.devicePixelRatio || 1); const c = cv.getContext('2d'); c.clearRect(0, 0, w, h);
  const bars = loopBars(); c.strokeStyle = 'rgba(128,128,128,.35)'; c.lineWidth = 1; for (let b = 1; b < bars; b++) { const x = Math.round(b / bars * w) + .5; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  if (!t.data) { c.fillStyle = 'rgba(128,128,128,.6)'; c.font = `${13 * (window.devicePixelRatio || 1)}px sans-serif`; c.fillText(t.armed ? 'Ready to record ●' : 'Empty', 10, h / 2 + 4); return; }
  c.fillStyle = t.color; const d = t.data, step = d.length / w; for (let x = 0; x < w; x++) { let mn = 0, mx = 0; const a = Math.floor(x * step), b = Math.floor((x + 1) * step); for (let i = a; i < b; i += 4) { const v = d[i]; if (v < mn) mn = v; if (v > mx) mx = v; } const y1 = h / 2 - mx * h * .9, y2 = h / 2 - mn * h * .9; c.fillRect(x, y1, 1, Math.max(1, y2 - y1)); } }
function trackRow(t) { return `<div class="lp-track ${t.armed ? 'armed' : ''}" data-id="${t.id}" style="--tc:${t.color}"><div class="lp-ctrl">
  <div class="row" style="gap:6px;flex-wrap:nowrap"><button class="lp-arm ${t.armed ? 'on' : ''}" data-a="arm" title="Choose this track to record">●</button><input class="lp-name" data-a="name" value="${esc(t.name)}" maxlength="30" aria-label="Track name"></div>
  <div class="row" style="gap:4px"><button class="lp-sm ${t.mute ? 'on' : ''}" data-a="mute" title="Mute">M</button><button class="lp-sm ${t.solo ? 'on solo' : ''}" data-a="solo" title="Solo (only hear this)">S</button><button class="lp-sm" data-a="undo" title="Undo last take" ${t.undo.length ? '' : 'disabled'}>↶</button><button class="lp-sm" data-a="clear" title="Clear">✕</button><button class="lp-sm" data-a="more" title="More">⋯</button></div>
  <label class="lp-sl">Vol <input type="range" min="0" max="1.2" step=".01" value="${t.vol}" data-a="vol"></label><label class="lp-sl">Pan <input type="range" min="-1" max="1" step=".05" value="${t.pan}" data-a="pan"></label>
  <div class="lp-menu" hidden><label class="btn sm g">📂 Load audio file<input type="file" accept="audio/*" data-a="file" hidden></label><button class="btn sm g" data-a="dl" ${t.data ? '' : 'disabled'}>⬇ Download track</button><button class="btn sm g" data-a="del">🗑 Delete track</button></div></div>
  <div class="lp-lane"><canvas></canvas></div></div>`; }
function render2() { if (!root || !root.isConnected) return; const has = loopLen > 0, recOn = rec && !rec.done;
  $('#lpPlay').innerHTML = play ? '■ Stop' : '▶ Play'; $('#lpPlay').classList.toggle('stop', !!play);
  $('#lpRec').innerHTML = recOn ? '⏹ Stop recording' : '● Record'; $('#lpRec').classList.toggle('on', !!recOn);
  ['#lpBpm', '#lpBeats'].forEach(s => $(s).disabled = has); $('#lpTap').disabled = has; $('#lpLock').hidden = !has;
  $('#lpBars').value = String(loopBars()); $('#lpLen').textContent = `${loopBars()} bar${loopBars() > 1 ? 's' : ''} = ${loopDur().toFixed(1)} s`;
  $('#lpMic').innerHTML = mic ? '🎤 Mic on' : '🎤 Turn on mic'; $('#lpMic').classList.toggle('on', !!mic); $('#lpLat').textContent = A ? Math.round(latency() * 1000) + ' ms' + (S.lat == null ? ' (estimated)' : '') : 'auto';
  $('#lpRuler').innerHTML = Array.from({ length: loopBars() }, (_, i) => `<span style="left:${i / loopBars() * 100}%">${i + 1}</span>`).join('');
  const box = $('#lpTracks'); box.innerHTML = tracks.map(trackRow).join(''); box.querySelectorAll('.lp-track').forEach(el => wave(el.querySelector('canvas'), tracks.find(t => t.id === +el.dataset.id)));
  $('#lpExtInfo').textContent = has ? `Now ${loopBars()} bars. After: ${loopBars() + +S.extN} bars.` : 'Record something first.'; }


/* ---------- My recordings page ---------- */
let pendingOpen = null;
async function decodeRec(id) { audio(); const blob = await STORE().blob(id); if (!blob) throw new Error('Recording not found'); return A.decodeAudioData(await blob.arrayBuffer()); }
async function openRec(r) { try { say('⏳ Opening ' + esc(r.title) + '...'); const ab = await decodeRec(r.id); newSession(false); S.bpm = r.bpm || S.bpm; S.beats = r.beats || S.beats; S.bars = r.bars || S.bars;
  loopLen = Math.round(S.bars * barDur() * sr); const skip = Math.round(MP3_DELAY * ab.sampleRate / MP3_RATE); const ch = ab.numberOfChannels; const d = new Float32Array(loopLen);
  for (let c = 0; c < ch; c++) { const x = ab.getChannelData(c); for (let i = 0; i < loopLen && i + skip < x.length; i++) d[i] += x[i + skip] / ch; }
  tracks = []; tid = 0; const t = addTrack(r.title.slice(0, 30), fades(d)); t.armed = false; addTrack().armed = true; sess.title = r.title + ' (more)';
  if (root && root.isConnected) { const set = (q, v) => { const e = $(q); if (e) e.value = v; }; set('#lpBpm', S.bpm); set('#lpBeats', S.beats); set('#lpTitle', sess.title); render2(); }
  say(`🔁 "${esc(r.title)}" is on track 1. Press Play, or Record on track 2 to add a new part. It saves as a new recording, so the original stays safe.`); } catch (e) { say('Sorry, that recording could not be opened.'); } }
const fmtSec = x => { x = Math.round(+x || 0); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
const fmtKB = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round((b || 0) / 1024)) + ' KB';
function recRow(r) { return `<div class="rc-item card w" data-id="${esc(r.id)}"><div class="row" style="justify-content:space-between;gap:8px"><input class="rc-title" value="${esc(r.title)}" maxlength="80" aria-label="Recording name"><small class="note">${esc(new Date(r.updated_at || r.created_at).toLocaleString([], { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</small></div>
  <div class="rc-meta">${r.bpm ? `<span>⏱ ${r.bpm} BPM</span>` : ''}${r.bars ? `<span>📏 ${r.bars} bar${r.bars > 1 ? 's' : ''}${r.beats ? ' of ' + r.beats : ''}</span>` : ''}<span>⌛ ${fmtSec(r.seconds)}</span><span>💾 ${fmtKB(r.bytes)}</span>${r.tracks ? `<span>🎚 ${esc(r.tracks)}</span>` : ''}</div>
  ${r.teacher_note ? `<div class="rc-note"><b>Teacher says:</b> ${esc(r.teacher_note)}</div>` : ''}
  <div class="rc-player"></div>
  <div class="row"><button class="btn sm" data-r="play">▶ Play (loops)</button><button class="btn g sm" data-r="open">🔁 Open in looper</button><button class="btn g sm" data-r="mp3">⬇ MP3</button><button class="btn g sm" data-r="wav">⬇ WAV</button><button class="btn g sm" data-r="del">🗑 Delete</button></div></div>`; }
function recRender(h) { H = h; return `<h2>🎵 My recordings</h2><p class="lead">Every loop you make in the <a href="#looper">Looper</a> is saved here automatically. Play it, keep building it, or download it as MP3 or WAV.</p>
  <div class="kid">Your loops live here like a music diary. Press ▶ to listen, or "Open in looper" to add more parts!</div>
  <div class="row" style="margin:10px 0"><a class="btn" href="#looper">🔁 Go to Looper</a><input id="rcSearch" placeholder="Search by name" style="max-width:240px"><span class="note" id="rcWhere"></span></div>
  <div id="rcList"><p class="note">Loading your recordings...</p></div>`; }
async function recInit(h) { H = h; const box = document.getElementById('rcList'); if (!box) return; let list = [];
  const where = document.getElementById('rcWhere'); if (where) where.textContent = 'Saved on ' + STORE().where + (STORE() === IDB ? ' (this browser only; download to keep a copy)' : '');
  const draw = () => { const q = (document.getElementById('rcSearch').value || '').toLowerCase(); const L = list.filter(r => !q || (r.title || '').toLowerCase().includes(q)); box.innerHTML = L.length ? L.map(recRow).join('') : `<div class="card w"><p>No recordings yet. Go to the <a href="#looper">Looper</a>, press Record, and your loop will appear here.</p></div>`; };
  try { list = await STORE().list(); } catch (e) { box.innerHTML = `<p class="note">Could not load recordings: ${esc(e.message || e)}</p>`; return; } draw();
  document.getElementById('rcSearch').oninput = draw;
  box.addEventListener('change', async e => { if (!e.target.classList.contains('rc-title')) return; const id = e.target.closest('.rc-item').dataset.id; const t = e.target.value.trim().slice(0, 80) || 'My loop'; await STORE().rename(id, t); const r = list.find(x => x.id === id); if (r) r.title = t; if (sess.id === id) sess.title = t; });
  box.addEventListener('click', async e => { const b = e.target.closest('[data-r]'); if (!b) return; const it = b.closest('.rc-item'); const r = list.find(x => x.id === it.dataset.id); if (!r) return; const a = b.dataset.r; const nm = (r.title || 'loop').replace(/[^\w-]+/g, '_');
    try {
      if (a === 'play') { b.disabled = true; b.textContent = '⏳ Loading'; const blob = await STORE().blob(r.id); const pl = it.querySelector('.rc-player'); const u = URL.createObjectURL(blob); pl.innerHTML = `<audio controls loop src="${u}" style="width:100%"></audio>`; const au = pl.querySelector('audio'); box.querySelectorAll('audio').forEach(x => x !== au && x.pause()); au.play().catch(() => {}); b.remove(); }
      if (a === 'mp3') download(await STORE().blob(r.id), nm + '.mp3');
      if (a === 'wav') { b.disabled = true; const ab = await decodeRec(r.id); const skip = Math.round(MP3_DELAY * ab.sampleRate / MP3_RATE); const len = r.seconds ? Math.min(ab.length - skip, Math.round(r.seconds * ab.sampleRate)) : ab.length - skip; const chs = Array.from({ length: ab.numberOfChannels }, (_, c) => ab.getChannelData(c).slice(skip, skip + len)); download(wav(chs, ab.sampleRate), nm + '.wav'); b.disabled = false; }
      if (a === 'open') { pendingOpen = r; location.hash = '#looper'; }
      if (a === 'del' && confirm(`Delete "${r.title}"? This cannot be undone.`)) { await STORE().remove(r.id); if (sess.id === r.id) sess.id = null; list = list.filter(x => x !== r); draw(); }
    } catch (x) { b.disabled = false; alert('Sorry: ' + (x.message || x)); } }); }

/* ---------- page ---------- */
function render(h) { H = h; return `<h2>🔁 Looper</h2><p class="lead">Record a part, it loops by itself, then add more parts on top. Count-in, auto-stop and neat bar lengths are all done for you.</p>
<div class="kid">1. Turn on the mic. 2. Choose how many bars. 3. Press Record: you hear a count-in, play, and it stops by itself and loops!</div>
<div class="lp">
 <div class="lp-transport card w">
  <div class="row lp-main"><button class="lp-big-btn" id="lpPlay">▶ Play</button><button class="lp-big-btn rec" id="lpRec">● Record</button><button class="btn g" id="lpMic">🎤 Turn on mic</button><div class="lp-beat" id="lpBeat"></div><div class="lp-meter" title="Mic level"><div id="lpMeter"></div></div></div>
  <div class="lp-msg" id="lpMsg" role="status">Ready. Turn on the mic, then press Record.</div>
  <div class="lp-set">
   <label>Tempo <input type="number" id="lpBpm" min="40" max="300" value="${S.bpm}"> BPM <button class="btn sm g" id="lpTap" type="button">Tap</button></label>
   <label>Beats per bar <select id="lpBeats">${[2, 3, 4, 5, 6, 7].map(n => `<option ${n === S.beats ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <label>Loop length <select id="lpBars">${[1, 2, 3, 4, 6, 8, 12, 16, 24, 32].map(n => `<option value="${n}">${n} bar${n > 1 ? 's' : ''}</option>`).join('')}</select> <small id="lpLen"></small></label>
   <label>Count-in <select id="lpCi">${[0, 1, 2].map(n => `<option value="${n}" ${n === S.countIn ? 'selected' : ''}>${n ? n + ' bar' + (n > 1 ? 's' : '') : 'None'}</option>`).join('')}</select></label>
   <label>Stop recording <select id="lpMode"><option value="auto">Automatically at the end of the loop</option><option value="manual">When I press Stop (rounded to the nearest bar)</option></select></label>
   <label class="check"><input type="checkbox" id="lpClick" checked> <span>Click</span> <input type="range" id="lpClickVol" min="0" max="1" step=".05" value="${S.clickVol}" aria-label="Click volume"></label>
   <label class="check"><input type="checkbox" id="lpOver"> <span>Overdub (add on top instead of replacing)</span></label>
   <label class="check"><input type="checkbox" id="lpKeep" checked> <span>Keep playing after recording</span></label>
   <label class="check"><input type="checkbox" id="lpMon"> <span>Hear myself (headphones only)</span></label>
  </div>
  <p class="note" id="lpLock" hidden>Tempo and beats are locked because your loop is recorded at this speed. Press "New session" to change them.</p>
 </div>
 <div class="card w lp-arr"><div class="lp-rulerwrap"><div class="lp-ruler" id="lpRuler"></div></div><div class="lp-tracks-wrap"><div id="lpTracks"></div><div class="lp-head" id="lpHead"></div></div>
  <div class="row" style="margin-top:10px"><button class="btn" id="lpAdd">+ Add track</button><label>Drum beat <select id="lpDrum">${Object.keys(STYLES).map(s => `<option>${s}</option>`).join('')}</select></label><button class="btn g" id="lpDrumAdd">🥁 Add drums</button></div></div>
 <div class="grid2">
  <div class="card w"><h3 style="margin-top:0">➕ Make the loop longer or shorter</h3><p class="note">No copying and pasting: every track is extended for you.</p>
   <div class="row"><label>Add <select id="lpExtN">${[1, 2, 4, 8, 12, 16].map(n => `<option ${n === S.extN ? 'selected' : ''}>${n}</option>`).join('')}</select> bars</label><select id="lpExtMode"><option value="repeat">repeating what is there</option><option value="empty">as empty bars</option></select><button class="btn" id="lpExt">Extend</button></div>
   <div class="row"><button class="btn g sm" id="lpDouble">×2 Double the loop</button><button class="btn g sm" id="lpHalf">÷2 Keep the first half</button></div><p class="note" id="lpExtInfo"></p></div>
  <div class="card w"><h3 style="margin-top:0">💾 Save and download</h3>
   <label>Name <input id="lpTitle" maxlength="80" placeholder="e.g. G major jam" value="${esc(sess.title)}" style="width:100%"></label>
   <label class="check"><input type="checkbox" id="lpAuto" ${S.autosave ? 'checked' : ''}> <span>Auto-save to <a href="#recordings">My recordings</a> after every take</span></label>
   <div class="row"><button class="btn sm" id="lpSaveNow">💾 Save now</button><button class="btn g sm" id="lpSaveCopy">Save as a new copy</button><a class="btn g sm" href="#recordings">🎵 My recordings</a></div>
   <p class="note" id="lpSaved" role="status"></p>
   <div class="row"><label>Download <select id="lpFmt"><option value="mp3">MP3 (small)</option><option value="wav">WAV (best quality)</option></select></label><label>played <select id="lpTimes">${[1, 2, 4, 8].map(n => `<option value="${n}">${n} time${n > 1 ? 's' : ''}</option>`).join('')}</select></label><button class="btn" id="lpExport">⬇ Download</button></div>
   <div class="row"><button class="btn g sm" id="lpCal">🎯 Fix recording timing (calibrate)</button><span class="note">Delay fix: <b id="lpLat">auto</b></span></div>
   <div class="row"><button class="btn g sm" id="lpNew">🆕 New session</button></div>
   <p class="note">Shortcuts: Space = play or stop, R = record. Your session stays while this page is open; download a WAV to keep it.</p></div>
 </div></div>`; }
function init(h) { H = h; root = document.querySelector('.lp'); if (!root) return; if (!tracks.length) addTrack('Guitar 1');
  const on = (s, ev, fn) => { const e = $(s); if (e) e.addEventListener(ev, fn); };
  on('#lpPlay', 'click', () => { audio(); play ? stop() : start(); if (play) say(loopLen ? '▶ Playing your loop.' : '▶ Click only. Press Record to start your first loop.'); });
  on('#lpRec', 'click', record); on('#lpMic', 'click', async () => { if (mic) { micOff(); render2(); say('Mic off.'); } else if (await micOn()) say('🎤 Mic on. Play a note and watch the level bar move.'); });
  on('#lpBpm', 'change', e => { S.bpm = Math.max(40, Math.min(300, Math.round(+e.target.value || 90))); e.target.value = S.bpm; render2(); });
  let taps = []; on('#lpTap', 'click', () => { const n = performance.now(); taps = taps.filter(t => n - t < 2500); taps.push(n); if (taps.length > 1) { S.bpm = Math.max(40, Math.min(300, Math.round(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1))))); $('#lpBpm').value = S.bpm; render2(); } });
  on('#lpBeats', 'change', e => { S.beats = +e.target.value; render2(); });
  on('#lpBars', 'change', e => { const nb = +e.target.value; if (loopLen && nb !== loopBars()) { if (nb > loopBars()) setLoopBars(nb, 'repeat'); else if (confirm(`Cut the loop to the first ${nb} bar(s)?`)) setLoopBars(nb); else render2(); } else { S.bars = nb; render2(); } });
  on('#lpCi', 'change', e => S.countIn = +e.target.value); on('#lpMode', 'change', e => S.mode = e.target.value);
  on('#lpClick', 'change', e => S.click = e.target.checked); on('#lpClickVol', 'input', e => S.clickVol = +e.target.value);
  on('#lpOver', 'change', e => S.overdub = e.target.checked); on('#lpKeep', 'change', e => S.keepPlaying = e.target.checked); on('#lpMon', 'change', e => { S.monitor = e.target.checked; if (mic) mic.mon.gain.value = S.monitor ? 1 : 0; });
  on('#lpAdd', 'click', () => { const t = addTrack(); tracks.forEach(x => x.armed = x === t); render2(); });
  on('#lpDrumAdd', 'click', () => drums($('#lpDrum').value));
  on('#lpExtN', 'change', e => { S.extN = +e.target.value; render2(); }); on('#lpExt', 'click', () => loopLen ? setLoopBars(loopBars() + S.extN, $('#lpExtMode').value) : (S.bars = Math.min(64, S.bars + S.extN), render2()));
  on('#lpDouble', 'click', () => loopLen ? setLoopBars(loopBars() * 2, 'repeat') : (S.bars = Math.min(64, S.bars * 2), render2())); on('#lpHalf', 'click', () => { const nb = Math.max(1, Math.floor(loopBars() / 2)); loopLen ? setLoopBars(nb) : (S.bars = nb, render2()); });
  on('#lpExport', 'click', () => exportMix(+$('#lpTimes').value, $('#lpFmt').value));
  on('#lpTitle', 'change', e => { sess.title = e.target.value.trim().slice(0, 80); if (sess.id) STORE().rename(sess.id, sess.title || defTitle()).then(() => saveState('✅ Renamed.')); });
  on('#lpAuto', 'change', e => { S.autosave = e.target.checked; try { localStorage.setItem('gth-loop-auto', S.autosave ? '1' : '0'); } catch (x) {} if (S.autosave && sess.dirty) dirty(true); });
  on('#lpSaveNow', 'click', () => { if (!loopLen) return say('Record something first.'); clearTimeout(sess.timer); autosave(); });
  on('#lpSaveCopy', 'click', () => { if (!loopLen) return say('Record something first.'); clearTimeout(sess.timer); sess.id = null; sess.title = (sess.title || defTitle()) + ' (copy)'; $('#lpTitle').value = sess.title; autosave(); }); on('#lpCal', 'click', calibrate); on('#lpNew', 'click', newSession);
  const T = $('#lpTracks'); const tr = e => tracks.find(t => t.id === +e.target.closest('.lp-track').dataset.id);
  T.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.tagName === 'INPUT') return; const t = tr(e); const a = b.dataset.a;
    if (a === 'arm') tracks.forEach(x => x.armed = x === t); if (a === 'mute') { t.mute = !t.mute; gains(); } if (a === 'solo') { t.solo = !t.solo; gains(); }
    if (a === 'undo' && t.undo.length) { t.data = t.undo.pop(); if (t.data && t.data.length !== loopLen) t.data = null; if (play) startTrack(t); }
    if (a === 'clear' && t.data && confirm(`Clear "${t.name}"?`)) { t.undo.push(t.data); t.data = null; if (play) stopTrack(t); if (!tracks.some(x => x.data)) loopLen = 0; }
    if (a === 'more') { b.closest('.lp-ctrl').querySelector('.lp-menu').hidden ^= 1; return; }
    if (a === 'dl' && t.data) download(wav([t.data], sr), t.name.replace(/[^\w-]+/g, '_') + '.wav');
    if (a === 'del' && confirm(`Delete "${t.name}"?`)) { if (play) stopTrack(t); tracks = tracks.filter(x => x !== t); if (!tracks.length) { loopLen = 0; addTrack('Guitar 1'); } if (!tracks.some(x => x.armed)) tracks[0].armed = true; if (!tracks.some(x => x.data)) loopLen = 0; }
    if (['mute', 'solo', 'undo', 'clear', 'del'].includes(a)) dirty(); render2(); });
  T.addEventListener('input', e => { const a = e.target.dataset.a; if (!a) return; const t = tr(e); if (a === 'vol') { t.vol = +e.target.value; gains(); dirty(); } if (a === 'pan') { t.pan = +e.target.value; gains(); dirty(); } if (a === 'name') t.name = e.target.value.slice(0, 30); });
  T.addEventListener('change', e => { if (e.target.dataset.a === 'file' && e.target.files[0]) loadFile(tr(e), e.target.files[0]); });
  const kd = e => { if (!root || !root.isConnected) return document.removeEventListener('keydown', kd); if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) return; if (e.code === 'Space') { e.preventDefault(); $('#lpPlay').click(); } if (e.key === 'r' || e.key === 'R') { e.preventDefault(); record(); } }; document.addEventListener('keydown', kd);
  /* Redraw only the waveforms when the screen size changes (rotating a tablet), without rebuilding the controls. */
  let lastW = innerWidth, rzT = 0; const onRz = () => { if (!root || !root.isConnected) return removeEventListener('resize', onRz); if (Math.abs(innerWidth - lastW) < 2) return; lastW = innerWidth; clearTimeout(rzT); rzT = setTimeout(() => $$('.lp-track').forEach(el => { const t = tracks.find(x => x.id === +el.dataset.id); const cv = el.querySelector('canvas'); if (t && cv) wave(cv, t); }), 150); };
  addEventListener('resize', onRz);
  render2(); if (msgT) say(msgT); if (play) raf(); saveState();
  if (pendingOpen) { const r = pendingOpen; pendingOpen = null; openRec(r); } }
return { render, init, recRender, recInit, wav, mp3, decodeRec, MP3_DELAY, MP3_RATE, saveRec: r => STORE().save({ id: uuid(), ...r }), storeWhere: () => STORE().where, stop: () => { if (play || rec) stop(); micOff(); if (sess.dirty && S.autosave) { clearTimeout(sess.timer); autosave(); } }, _state: () => ({ S, tracks, loopLen, play: !!play, rec: !!rec, sess }), _test: { drums, setLoopBars, finishRec, record, start, stopRec, get rec() { return rec; } } };
})();
