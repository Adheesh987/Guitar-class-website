/* Built-in microphone tuner.
   Pitch: YIN on a 2x-decimated signal with confidence check, octave-slip correction against the tuning's strings,
   median smoothing that resets between notes. Works with weak phone/laptop mics.
   API: TUNER.html({compact}) -> markup, TUNER.init(container, H), TUNER.stop(), TUNER.detect, TUNER.matchString */
window.TUNER = (() => {
const PRE = [['Standard', [40, 45, 50, 55, 59, 64]], ['Drop D', [38, 45, 50, 55, 59, 64]], ['Half step down', [39, 44, 49, 54, 58, 63]], ['Open G', [38, 43, 50, 55, 59, 62]], ['Open D', [38, 45, 50, 54, 57, 62]], ['DADGAD', [38, 45, 50, 55, 57, 62]], ['Whole step down (D standard)', [38, 43, 48, 53, 57, 62]]];
const NM = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const STRING_NAMES = ['6th (thickest)', '5th', '4th', '3rd', '2nd', '1st (thinnest)'];
let st = null; // running: { stream, ctx, raf, el, btn }

function stop() { if (!st) return; cancelAnimationFrame(st.raf); try { st.stream.getTracks().forEach(t => t.stop()); } catch (e) {} try { st.ctx.close(); } catch (e) {}
  if (st.btn) st.btn.textContent = '🎤 Start tuner'; if (st.el) { st.el.classList.remove('tn-live', 'tn-ok'); const h = st.el.querySelector('[data-hz]'); if (h) h.textContent = 'Press Start, then play one string'; } st = null; }

function detect(buf, sr) {
  const m = buf.length >> 1, x = new Float32Array(m); let rms = 0;
  for (let i = 0; i < m; i++) { const v = (buf[2 * i] + buf[2 * i + 1]) * 0.5; x[i] = v; rms += v * v; }
  rms = Math.sqrt(rms / m); if (rms < 0.0015) return null;
  const fs = sr / 2, n = m >> 1, minT = Math.floor(fs / 1200), maxT = Math.min(n - 1, Math.ceil(fs / 65));
  const d = new Float32Array(maxT + 2);
  for (let t = 1; t <= maxT + 1; t++) { let s = 0; for (let i = 0; i < n; i++) { const e = x[i] - x[i + t]; s += e * e; } d[t] = s; }
  let run = 0; d[0] = 1; for (let t = 1; t <= maxT + 1; t++) { run += d[t]; d[t] = d[t] * t / (run || 1); }
  let T = -1; for (let t = minT; t <= maxT; t++) if (d[t] < 0.15) { while (t + 1 <= maxT && d[t + 1] < d[t]) t++; T = t; break; }
  if (T < 0) { let best = 1, bt = -1; for (let t = minT; t <= maxT; t++) if (d[t] < best) { best = d[t]; bt = t; } if (best > 0.35) return null; T = bt; }
  const a = d[T - 1], b = d[T], c = d[T + 1], den = a - 2 * b + c, sh = den ? (a - c) / (2 * den) : 0;
  return { f: fs / (T + (Math.abs(sh) < 1 ? sh : 0)), conf: 1 - d[T], rms };
}
// Closest string; also tries half/double/third of the frequency because small mics often lose the low fundamental.
function matchString(f, a4, targets, fixed) {
  const midiOf = h => 69 + 12 * Math.log2(h / a4); let best = null;
  for (const mul of [1, 0.5, 2, 1 / 3]) { const mm = midiOf(f * mul); let bi = 0, bd = 99;
    targets.forEach((t, i) => { if (fixed != null && i !== fixed) return; const dd = Math.abs(mm - t); if (dd < bd) { bd = dd; bi = i; } });
    const score = bd + (mul === 1 ? 0 : 0.6); if (!best || score < best.score) best = { i: bi, midi: mm, f: f * mul, score, mul }; }
  return best;
}

function html(o = {}) { const c = !!o.compact;
  return `<div class="card w tuner ${c ? 'tn-compact' : ''}"><div class="row tn-top" style="justify-content:space-between"><h3 style="margin:0">🎤 Tuner</h3>
 <div class="row"><label>Tuning <select data-tp>${PRE.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('')}</select></label>${c ? '' : '<label>A = <input data-a4 type="number" value="440" min="430" max="450" style="width:72px"> Hz</label>'}</div></div>
 <div class="tn-strings" data-strs></div>
 <div class="tn-read"><div class="tn-note" data-note>--</div><div class="tn-side"><div class="tn-msg" data-msg>Ready</div><div data-hz class="muted">Press Start, then play one string</div></div></div>
 <div class="tn-meter"><div class="tn-scale">${[-50, -25, 0, 25, 50].map(v => `<span style="left:${50 + v}%">${v > 0 ? '+' + v : v}</span>`).join('')}</div><div class="tn-zone"></div><div class="tn-needle" data-needle></div><div class="tn-flat">♭ too low</div><div class="tn-sharp">too high ♯</div></div>
 <div class="row" style="justify-content:center"><button class="btn" data-tgo>🎤 Start tuner</button><label class="row" style="gap:6px"><input type="checkbox" data-auto checked> Find the string for me</label><button class="btn g sm" type="button" data-ref>🔊 Hear the note</button></div>
 ${c ? '' : '<div class="kid">Play one string at a time and let it ring. Needle left = too low, turn the peg to tighten. Needle right = too high, loosen it. Green = perfect! Every string you get green gets a ✔.</div>'}
 <p class="note" data-err hidden></p></div>`; }

function init(container, H) { const els = container.querySelectorAll ? container.querySelectorAll('.tuner') : []; els.forEach(el => setup(el, H)); }
function setup(el, H) { if (el.dataset.ready) return; el.dataset.ready = '1'; const q = s => el.querySelector(s);
  let pre = 0, sel = 0, hist = [], last = 0, lastMidi = null, good = new Set(), holdT = 0;
  const strs = () => { q('[data-strs]').innerHTML = PRE[pre][1].map((m, i) => `<button type="button" class="tn-s ${i === sel ? 'on' : ''} ${good.has(i) ? 'done' : ''}" data-i="${i}" title="${STRING_NAMES[i]} string"><b>${NM[m % 12]}</b><small>${6 - i}${good.has(i) ? ' ✔' : ''}</small></button>`).join(''); };
  strs();
  q('[data-tp]').onchange = e => { pre = +e.target.value; good.clear(); strs(); };
  q('[data-strs]').onclick = e => { const b = e.target.closest('.tn-s'); if (!b) return; sel = +b.dataset.i; q('[data-auto]').checked = false; strs(); H.pluck(PRE[pre][1][sel], 0, .6, 2.5); };
  q('[data-ref]').onclick = () => H.pluck(PRE[pre][1][sel], 0, .6, 2.5);
  const a4 = () => { const i = q('[data-a4]'); return (i && +i.value) || 440; };
  const show = f => { const tg = PRE[pre][1]; const auto = q('[data-auto]').checked; const s = matchString(f, a4(), tg, auto ? null : sel); if (!s) return;
    if (s.i !== sel) { sel = s.i; strs(); }
    const cents = (s.midi - tg[s.i]) * 100, cl = Math.max(-50, Math.min(50, cents)), ok = Math.abs(cents) < 5;
    q('[data-needle]').style.left = (50 + cl) + '%'; el.classList.toggle('tn-ok', ok);
    q('[data-note]').textContent = NM[((Math.round(s.midi) % 12) + 12) % 12];
    q('[data-msg]').textContent = Math.abs(cents) > 60 ? (cents < 0 ? 'Way too low: tighten' : 'Way too high: loosen') : ok ? 'In tune! ✔' : cents < 0 ? 'A little low: tighten slowly' : 'A little high: loosen a little';
    q('[data-hz]').textContent = `String ${6 - s.i} (${NM[tg[s.i] % 12]}) · ${(cents > 0 ? '+' : '') + Math.round(cents)} cents`;
    if (ok) { if (!holdT) holdT = performance.now(); if (performance.now() - holdT > 400 && !good.has(s.i)) { good.add(s.i); strs(); } } else holdT = 0; };
  q('[data-tgo]').onclick = async () => { if (st && st.el === el) { stop(); return; } stop(); const err = q('[data-err]'); err.hidden = true;
    try { const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ctx = new (window.AudioContext || window.webkitAudioContext)(); try { await ctx.resume(); } catch (e) {}
      const src = ctx.createMediaStreamSource(stream); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 55; const an = ctx.createAnalyser(); an.fftSize = 4096; src.connect(hp).connect(an);
      const buf = new Float32Array(an.fftSize); const btn = q('[data-tgo]'); st = { stream, ctx, raf: 0, el, btn }; btn.textContent = '■ Stop tuner'; el.classList.add('tn-live'); q('[data-msg]').textContent = 'Listening...'; q('[data-hz]').textContent = 'Play one string and let it ring';
      const tick = () => { if (!st || st.el !== el) return; if (!el.isConnected) return stop(); const now = performance.now();
        if (now - last > 33) { last = now; an.getFloatTimeDomainData(buf); const r = detect(buf, ctx.sampleRate);
          if (r && r.f > 60 && r.f < 1400) { const m = 69 + 12 * Math.log2(r.f / a4()); if (lastMidi != null && Math.abs(m - lastMidi) > 0.8) hist = []; lastMidi = m; hist.push(r.f); if (hist.length > 5) hist.shift(); if (hist.length >= 3) { const sorted = [...hist].sort((a, b) => a - b); show(sorted[sorted.length >> 1]); } st.quiet = now; }
          else if (st.quiet && now - st.quiet > 700) { hist = []; lastMidi = null; st.quiet = 0; q('[data-msg]').textContent = 'Listening...'; el.classList.remove('tn-ok'); } }
        st.raf = requestAnimationFrame(tick); };
      tick();
    } catch (e) { stop(); err.hidden = false; err.innerHTML = '<b>Microphone not available.</b> ' + (e && e.name === 'NotAllowedError' ? 'Allow the microphone for this site (tap the lock icon next to the web address), then press Start again.' : 'This page cannot reach a microphone here. Open the academy website in Chrome, Safari or Edge, or press 🔊 Hear the note and tune by ear.'); } };
}
return { html, init, stop, detect, matchString, PRE };
})();
