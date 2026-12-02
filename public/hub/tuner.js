/* Built-in microphone tuner (YIN pitch detection). TUNER.html() + TUNER.init(root, H) */
window.TUNER = (() => {
const PRE = [['Standard', [40, 45, 50, 55, 59, 64]], ['Drop D', [38, 45, 50, 55, 59, 64]], ['Half step down', [39, 44, 49, 54, 58, 63]], ['Open G', [38, 43, 50, 55, 59, 62]], ['Open D', [38, 45, 50, 54, 57, 62]], ['DADGAD', [38, 45, 50, 55, 57, 62]], ['Whole step down (D standard)', [38, 43, 48, 53, 57, 62]]];
const NM = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
let st = null; // { stream, ctx, an, raf }
function stop() { if (!st) return; cancelAnimationFrame(st.raf); st.stream.getTracks().forEach(t => t.stop()); st.ctx.close(); st = null; }
function yin(buf, sr) { const n = buf.length >> 1; let rms = 0; for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / buf.length); if (rms < 0.008) return -1;
  const minT = Math.floor(sr / 1400), maxT = Math.min(n - 1, Math.floor(sr / 60)); const d = new Float32Array(maxT + 1);
  for (let t = 1; t <= maxT; t++) { let s = 0; for (let i = 0; i < n; i++) { const x = buf[i] - buf[i + t]; s += x * x; } d[t] = s; }
  let run = 0; d[0] = 1; for (let t = 1; t <= maxT; t++) { run += d[t]; d[t] = d[t] * t / (run || 1); }
  let T = -1; for (let t = minT; t <= maxT; t++) { if (d[t] < 0.12) { while (t + 1 <= maxT && d[t + 1] < d[t]) t++; T = t; break; } }
  if (T < 0) return -1; const a = d[T - 1] || d[T], b = d[T], c = d[T + 1] || d[T]; const sh = (a - c) / (2 * (a - 2 * b + c) || 1); return sr / (T + (isFinite(sh) ? sh : 0)); }
function html() { return `<div class="card w tuner" id="tunerCard"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Tuner</h3>
 <div class="row"><label>Tuning <select data-tp>${PRE.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('')}</select></label><label>A = <input data-a4 type="number" value="440" min="430" max="450" style="width:72px"> Hz</label></div></div>
 <div class="tn-strings" data-strs></div>
 <div class="tn-meter"><div class="tn-scale">${[-50, -25, 0, 25, 50].map(c => `<span style="left:${50 + c}%">${c > 0 ? '+' + c : c}</span>`).join('')}</div><div class="tn-zone"></div><div class="tn-needle" data-needle></div></div>
 <div class="tn-read"><div class="tn-note" data-note>--</div><div><div data-hz class="muted">Press Start and play one string</div><div data-msg class="tn-msg"></div></div></div>
 <div class="row" style="justify-content:center"><button class="btn" data-tgo>🎤 Start tuner</button><label class="row" style="gap:6px"><input type="checkbox" data-auto checked> Auto-detect string</label></div>
 <div class="kid">Play one string at a time. Needle left = too low (tighten the peg). Needle right = too high (loosen it). Green = perfect!</div>
 <p class="note" data-err hidden></p></div>`; }
function init(root, H) { const el = root.querySelector('#tunerCard'); if (!el) return; const q = s => el.querySelector(s); let pre = 0, sel = 0, hist = [];
  const strs = () => { q('[data-strs]').innerHTML = PRE[pre][1].map((m, i) => `<button class="tn-s ${i === sel ? 'on' : ''}" data-i="${i}"><b>${NM[m % 12]}</b><small>${6 - i}</small></button>`).join(''); };
  strs();
  q('[data-tp]').onchange = e => { pre = +e.target.value; strs(); };
  q('[data-strs]').onclick = e => { const b = e.target.closest('.tn-s'); if (!b) return; sel = +b.dataset.i; q('[data-auto]').checked = false; strs(); H.pluck(PRE[pre][1][sel], 0, .5); };
  const show = f => { const a4 = +q('[data-a4]').value || 440; const tgt = PRE[pre][1]; const midi = 69 + 12 * Math.log2(f / a4);
    let ti = sel; if (q('[data-auto]').checked) { let bd = 99; tgt.forEach((m, i) => { const dd = Math.abs(midi - m); if (dd < bd) { bd = dd; ti = i; } }); if (ti !== sel) { sel = ti; strs(); } }
    const cents = Math.max(-50, Math.min(50, (midi - tgt[ti]) * 100)); const near = Math.round(midi);
    q('[data-needle]').style.left = (50 + cents) + '%'; const ok = Math.abs(cents) < 5; el.classList.toggle('tn-ok', ok);
    q('[data-note]').textContent = NM[((near % 12) + 12) % 12]; q('[data-hz]').textContent = f.toFixed(1) + ' Hz · ' + (cents > 0 ? '+' : '') + Math.round(cents) + ' cents · target ' + NM[tgt[ti] % 12] + ' (string ' + (6 - ti) + ')';
    q('[data-msg]').textContent = Math.abs(midi - tgt[ti]) > 0.5 ? (midi < tgt[ti] ? 'Way too low: tighten' : 'Way too high: loosen') : ok ? 'In tune!' : cents < 0 ? 'A bit low: tighten slowly' : 'A bit high: loosen, then come back up'; };
  q('[data-tgo]').onclick = async () => { if (st) { stop(); q('[data-tgo]').textContent = '🎤 Start tuner'; return; }
    const err = q('[data-err]'); err.hidden = true;
    try { const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ctx = new (window.AudioContext || window.webkitAudioContext)(); const src = ctx.createMediaStreamSource(stream); const an = ctx.createAnalyser(); an.fftSize = 4096; src.connect(an); const buf = new Float32Array(an.fftSize);
      st = { stream, ctx, an, raf: 0 }; q('[data-tgo]').textContent = '■ Stop tuner'; q('[data-hz]').textContent = 'Listening... play a string';
      const tick = () => { if (!st) return; if (!el.isConnected) return stop(); an.getFloatTimeDomainData(buf); const f = yin(buf, ctx.sampleRate);
        if (f > 60 && f < 1400) { hist.push(f); if (hist.length > 5) hist.shift(); const s = [...hist].sort((a, b) => a - b); show(s[s.length >> 1]); } st.raf = requestAnimationFrame(tick); }; tick();
    } catch (e) { err.hidden = false; err.innerHTML = '<b>Microphone not available.</b> ' + (e && e.name === 'NotAllowedError' ? 'Allow microphone access for this site in your browser (tap the lock icon by the address), then press Start again.' : 'This page can\'t reach a microphone here. Open the academy website in Chrome, Safari or Edge, or tap a string button above and tune by ear.'); } };
}
return { html, init, stop, yin, PRE };
})();
