/* Video lessons: every lesson package plays as a narrated, animated video.
   Built from the package's own content, so it always matches the lesson.
   Uses the device's voice (speechSynthesis), captions, step-by-step visuals and real guitar sounds.
   LVID.html(l, grade) -> player markup, LVID.mount(root, l, grade, api) after render. */
window.LVID = (() => {
  'use strict';
  let H, P = null;
  const VIS = new Set(['fb', 'ch', 'chords2', 'sc', 'tab', 'st', 'sym', 'gtr', 'wave', 'cof', 'rh', 'keys', 'ladder', 'flow', 'hand', 'pose', 'img', 'url', 'strum']);
  const LISTY = new Set(['tbl', 'list', 'steps']);
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const tmp = document.createElement('div');
  const plain = html => { tmp.innerHTML = String(html || ''); return (tmp.textContent || '').replace(/\s+/g, ' ').trim(); };
  const lowerFirst = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const QUAL = { m: 'minor', '': 'major', '7': 'seven', m7: 'minor seven', maj7: 'major seven', '5': 'five', sus2: 'sus two', sus4: 'sus four', dim: 'diminished', aug: 'augmented', '6': 'six', '9': 'nine', add9: 'add nine', m7b5: 'half diminished', dim7: 'diminished seven' };
  const chordWords = n => { const m = String(n).match(/^([A-G])(#|♯|b|♭)?(m7b5|maj7|dim7|add9|sus2|sus4|dim|aug|m7|m|7|5|6|9)?$/); if (!m) return n; const acc = m[2] ? (/#|♯/.test(m[2]) ? ' sharp' : ' flat') : ''; const q = QUAL[m[3] || ''] ; return m[1] + acc + (m[3] ? ' ' + q : ' major'); };
  /* Turn written text into something a voice reads well */
  function speakable(t) {
    return String(t)
      .replace(/\s*\(([A-G](#|♯|b|♭)?(m7b5|maj7|dim7|add9|sus2|sus4|dim|aug|m7|m|7|5)?)\)/g, '')
      .replace(/(?<![A-Za-z])(vii|iii|ii|IV|vi|V)(°|7)?(?:\/(vii|iii|ii|IV|vi|V|I))?(?![A-Za-z])/g, (m, a, q, b) => { const R = { I: 'one', ii: 'two', iii: 'three', IV: 'four', V: 'five', vi: 'six', vii: 'seven' }; return R[a] + (q === '7' ? ' seven' : q === '°' ? ' diminished' : '') + (b ? ' of ' + R[b] : ''); })
      .replace(/\s=\s/g, ' is ').replace(/=/g, ' is ')
      .replace(/\be\.g\./gi, 'for example').replace(/\bi\.e\./gi, 'that is').replace(/\betc\./gi, 'and so on')
      .replace(/\bBPM\b/g, 'beats per minute').replace(/\bTAB\b/g, 'tab').replace(/\bDAW\b/g, 'D A W').replace(/\bEQ\b/g, 'E Q').replace(/\bdB\b/g, 'decibels').replace(/\bHz\b/g, 'hertz').replace(/\bkHz\b/g, 'kilohertz')
      .replace(/\b([1-9])\/(4|8|2|16)\b/g, '$1 $2')
      .replace(/\b([A-G])(#|♯|b|♭)?(m7b5|maj7|dim7|add9|sus2|sus4|dim|aug|m7|m|7|5)\b/g, (w) => chordWords(w))
      .replace(/([A-G])♯/g, '$1 sharp').replace(/([A-G])♭/g, '$1 flat').replace(/♯/g, ' sharp').replace(/♭/g, ' flat').replace(/♮/g, ' natural')
      .replace(/&/g, ' and ').replace(/\s*→\s*/g, ', then ').replace(/[*_#]/g, '').replace(/\s+/g, ' ').trim();
  }
  const sentences = t => (String(t).replace(/;\s+/g, '. ').match(/[^.!?]+[.!?]+["'”’)]*|[^.!?]+$/g) || []).map(s => s.trim()).filter(s => s.length > 1);

  /* ---------- voice ---------- */
  const synth = () => window.speechSynthesis || null;
  const LIKED = [/natural|neural/i, /premium|enhanced/i, /online/i, /google uk english female/i, /google us english/i, /samantha/i, /serena/i, /karen/i, /moira/i, /tessa/i, /aria/i, /jenny/i, /libby/i, /sonia/i, /daniel/i, /microsoft.*(zira|hazel|susan)/i];
  function voices() { const s = synth(); return s ? s.getVoices().filter(v => /^en[-_]/i.test(v.lang)) : []; }
  function pickVoice() { const all = voices(); if (!all.length) return null; const saved = store.get('lv-voice', ''); const sv = all.find(v => v.name === saved); if (sv) return sv;
    for (const re of LIKED) { const v = all.find(x => re.test(x.name) && /en[-_](GB|US|AU|IE|IN|SG)/i.test(x.lang)) || all.find(x => re.test(x.name)); if (v) return v; }
    return all.find(v => /en[-_]GB/i.test(v.lang)) || all.find(v => /en[-_]US/i.test(v.lang)) || all[0]; }
  if (synth()) { try { synth().getVoices(); synth().onvoiceschanged = () => {}; } catch (e) {} }

  /* ---------- scenes ---------- */
  function visHTML(list) { return list.map(b => P.api.block(b)).join(''); }
  function linesForVisual(list) {
    const out = [];
    for (const b of list) {
      const t = b[0];
      if (t === 'ch' || t === 'chords2') { const names = String(b[1]).split(' ').filter(Boolean); if (names.length) { out.push({ text: names.length === 1 ? `Here is the ${chordWords(names[0])} chord. Listen.` : `Here are the chords. Listen to each one.` });
        names.slice(0, 8).forEach((n, i) => out.push({ text: chordWords(n) + '.', do: st => { const c = st.querySelectorAll('.chordcard')[i]; if (c) { st.querySelectorAll('.chordcard').forEach(x => x.classList.remove('lv-hi')); c.classList.add('lv-hi'); c.click(); } }, wait: 900 })); } }
      else if (t === 'sc') out.push({ text: `Here is the ${plain(b[1])} ${plain(b[2])} scale. The gold dots are the root note. Listen.`, do: st => clickIn(st, '[data-play-scale]'), wait: 3400 });
      else if (t === 'tab') out.push({ text: 'Here it is in tab. Each line is a string, and the numbers tell you which fret. Listen.', do: st => clickIn(st, '[data-play-tab]'), wait: 2600 });
      else if (t === 'st') out.push({ text: 'Here it is on the staff. Listen.', do: st => clickIn(st, '[data-play-staff]'), wait: 2800 });
      else if (t === 'rh') out.push({ text: 'Listen to how these rhythms sound.', do: st => clickIn(st, '[data-play-rh]'), wait: 3200 });
      else if (t === 'fb') out.push({ text: b[3] ? plain(b[3]) : 'Look at where the dots sit on the fretboard.' });
      else if (t === 'gtr') out.push({ text: 'Have a good look at the parts in this picture.' });
      else if (t === 'cof') out.push({ text: 'This is the circle of fifths. Each step around the circle is a fifth.' });
      else if (t === 'sym') { const ns = String(b[1]).split('|').map(n => { const x = (H && H.SYMBOLS || []).find(y => y.n.toLowerCase().startsWith(n.toLowerCase())); return x ? (x.pn || x.n) : n; }).slice(0, 6); out.push({ text: 'Look at these symbols.' }); ns.forEach((n, i) => out.push({ text: plain(n) + '.', do: st => { const c = st.querySelectorAll('.grid > .card')[i]; st.querySelectorAll('.grid > .card').forEach(x => x.classList.remove('lv-hi')); if (c) c.classList.add('lv-hi'); }, wait: 400 })); }
      else if (t === 'flow') out.push({ text: String(b[1]).split('>').map(x => plain(x)).join(', then ') + '.' });
      else if (t === 'keys') out.push({ text: b[3] ? plain(b[3]) : 'Here it is on a piano keyboard, which makes it easy to see.' });
      else if (t === 'strum') out.push({ text: 'Here is the strumming pattern. D means down and U means up.' });
    }
    return out;
  }
  function clickIn(st, sel) { const b = st.querySelector(sel); if (b) b.click(); }
  function listScene(b, head) {
    const t = b[0]; const lines = [];
    if (t === 'tbl') { const rows = b[1].slice(1, 9); lines.push({ text: 'Let\'s go through this table one row at a time.' });
      rows.forEach((r, i) => { const a = plain(r[0]), c = plain(r[r.length > 2 ? 2 : 1] || r[1] || ''); lines.push({ text: c ? `${a}: ${c}.` : a + '.', hi: i }); }); }
    else { const items = b[1].slice(0, 8); if (t === 'steps') lines.push({ text: 'Follow these steps.' }); items.forEach((x, i) => lines.push({ text: (t === 'steps' ? `Step ${i + 1}. ` : '') + plain(x), hi: i })); }
    return { head, html: `<div class="lv-list">${P.api.block(b)}</div>`, lines, kind: t };
  }
  /* Explain music words: a short "words to know" part at the start, then a simple meaning the first time a word comes up. */
  function explainWords(S, l, g) {
    const W = window.KIDWORDS || []; if (!W.length) return;
    const gi = ['debut', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'].indexOf(g[0]);
    const title = plain(l.t);
    const skip = new Set(W.filter(w => w[1].test(title)).map(w => w[0]));
    const done = new Set();
    // Words to know: the first few words this lesson uses that were taught before (or are basic)
    const all = S.filter(s => ['text', 'vis', 'key'].includes(s.kind)).flatMap(s => s.lines.map(x => x.text)).join(' ');
    const found = W.filter(w => !skip.has(w[0]) && w[4] <= Math.max(1, gi) && (gi < 3 || w[4] >= 1) && w[1].test(all)).map(w => [w, all.search(w[1])]).sort((a, b) => (b[0][4] - a[0][4]) || (a[1] - b[1])).slice(0, 3).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    if (found.length) {
      found.forEach(w => done.add(w[0]));
      const at = S.findIndex(s => s.kind !== 'title' && s.kind !== 'kid'); const pos = at < 0 ? 1 : at;
      S.splice(pos, 0, { kind: 'words', html: `<div class="lv-words"><b>${gi === 0 ? '📘 Words to know' : '🔁 Quick recap'}</b><div class="lv-wl">${found.map(w => `<div class="lv-w"><span>${w[3]}</span><div><b>${w[0]}</b><p>${w[2]}</p></div></div>`).join('')}</div></div>`,
        lines: [{ text: gi === 0 ? 'First, here are some words we will use.' : 'Before we start, a quick recap of some words you already know.' }].concat(found.map((w, i) => ({ text: w[0] + '. ' + w[2], hi2: i }))) });
    }
    // First time a harder word comes up: explain it in simple words
    let extra = 0;
    for (const sc of S) { if (!['text', 'vis', 'key'].includes(sc.kind)) continue;
      const out = [];
      for (const ln of sc.lines) { out.push(ln); if (extra >= 6 || ln.do) continue;
        const c = W.filter(w => !done.has(w[0]) && !skip.has(w[0]) && w[4] >= gi - 1 && w[1].test(ln.text)).sort((a, b) => b[4] - a[4])[0];
        if (c) { done.add(c[0]); extra++; out.push({ text: 'In simple words: ' + c[2], word: c, sk: ln.sk }); } }
      sc.lines = out; }
  }
  function build(l, g) {
    const S = [];
    S.push({ kind: 'title', html: `<div class="lv-title"><div class="lv-art">${window.ART ? ART.pkg(P.topic || 'guide', P.seed || 1, '') : '🎸'}</div><div><span class="lv-chip">${g[1]} lesson</span><h3>${l.t}</h3><p>${l.goal}</p></div></div>`,
      lines: [{ text: `Hi there! Welcome to this lesson: ${plain(l.t)}.` }, { text: `By the end, you will be able to ${lowerFirst(plain(l.goal)).replace(/\.$/, '')}.` }] });
    if (l.kid) S.push({ kind: 'kid', html: `<div class="lv-kid"><span class="lv-mascot">🎸</span><p>${l.kid}</p></div>`, lines: sentences(plain(l.kid)).map(s => ({ text: s })), words: 1 });
    const B = l.b || []; let head = plain(l.t); const keys = [];
    for (let i = 0; i < B.length; i++) {
      const b = B[i], t = b[0];
      if (t === 'h') { head = plain(b[1]); S.push({ kind: 'head', head, html: `<div class="lv-head"><span>${S.filter(s => s.kind === 'head').length + 1}</span><h3>${b[1]}</h3></div>`, lines: [{ text: head + '.' }], short: 1 }); continue; }
      if (t === 'p') { const vis = []; let j = i + 1; while (j < B.length && VIS.has(B[j][0])) vis.push(B[j++]);
        const ss = sentences(plain(b[1]));
        if (vis.length) { S.push({ kind: 'vis', head, html: `<div class="lv-vis">${visHTML(vis)}</div>`, lines: ss.map(s => ({ text: s })).concat(linesForVisual(vis)) }); i = j - 1; }
        else S.push({ kind: 'text', head, html: `<div class="lv-text">${ss.map((s, k) => `<span class="lv-s" data-k="${k}">${s} </span>`).join('')}</div>`, lines: ss.map((s, k) => ({ text: s, sk: k })) });
        continue; }
      if (t === 'k') { keys.push(plain(b[1])); S.push({ kind: 'key', head, html: `<div class="lv-key"><b>⭐ Remember</b><p>${b[1]}</p></div>`, lines: [{ text: 'Here is the big idea to remember.' }].concat(sentences(plain(b[1])).map(s => ({ text: s }))) }); continue; }
      if (VIS.has(t)) { const vis = [b]; let j = i + 1; while (j < B.length && VIS.has(B[j][0])) vis.push(B[j++]); i = j - 1; const ln = linesForVisual(vis); S.push({ kind: 'vis', head, html: `<div class="lv-vis">${visHTML(vis)}</div>`, lines: ln.length ? ln : [{ text: 'Take a good look at this.' }] }); continue; }
      if (LISTY.has(t)) { S.push(listScene(b, head)); continue; }
    }
    const heads = B.filter(b => b[0] === 'h').map(b => plain(b[1])).slice(0, 5);
    if (heads.length >= 2) S.push({ kind: 'recap', html: `<div class="lv-recap"><b>📝 Let's recap</b><ul>${heads.map(h => `<li>${h}</li>`).join('')}</ul></div>`,
      lines: [{ text: "Let's recap. Today you learned about:" }].concat(heads.map((h, i) => ({ text: h + '.', hi: i }))) });
    if (B.some(b => b[0] === 'try' || b[0] === 'studio' || b[0] === 'strum' || b[0] === 'met'))
      S.push({ kind: 'turn', html: `<div class="lv-turn"><span>🎸</span><h3>Your turn!</h3><p>After the video, pick up your guitar and use the practice tool on this page. Go slowly first, then speed up.</p></div>`,
        lines: [{ text: 'Now it is your turn!' }, { text: 'After the video, pick up your guitar and use the practice tool on this page.' }, { text: 'Go slowly first. Speed comes later.' }] });
    const QS = (l.q || []).filter(q => q && q[0] && q[1] && String(q[0]).length < 140).slice(0, 3);
    QS.forEach((q, qi) => { const opts = [q[1], ...String(q[2] || '').split('|').filter(Boolean).slice(0, 3)]; const order = opts.map((o, k) => [o, (k * 7 + qi * 3 + q[0].length) % 11]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
      S.push({ kind: 'quiz', head: 'Quick question ' + (qi + 1), html: `<div class="lv-quiz"><span class="lv-qn">Quick question ${qi + 1} of ${QS.length}</span><h3>${q[0]}</h3><div class="lv-opts">${order.map((o, k) => `<span class="lv-opt" data-ok="${o === q[1] ? 1 : 0}"><i>${'ABCD'[k]}</i>${o}</span>`).join('')}</div>${q[3] ? `<p class="lv-why">${q[3]}</p>` : ''}</div>`,
        lines: [{ text: (qi ? 'Next question. ' : 'Quick question time! ') + plain(q[0]) }, { text: 'Is it ' + order.map((o, k) => 'ABCD'[k] + ', ' + plain(o)).join('; ') + '?' }, { text: 'Think about it...', wait: 2600, do: st => st.querySelector('.lv-quiz').classList.add('think') },
          { text: 'The answer is ' + plain(q[1]) + '.' + (q[3] ? ' ' + plain(q[3]) : ''), do: st => { const z = st.querySelector('.lv-quiz'); z.classList.remove('think'); z.classList.add('reveal'); } }] }); });
    const recap = keys.length ? keys.slice(0, 2) : [];
    S.push({ kind: 'end', html: `<div class="lv-end"><div class="lv-stars">⭐⭐⭐</div><h3>Great job!</h3><p>You finished the video for <b>${l.t}</b>.</p><p class="lv-next">Next: play the games and take the quiz below.</p></div>`,
      lines: [{ text: 'Great job! You finished this lesson.' }].concat(recap.length ? [{ text: 'Remember: ' + recap[0] }] : []).concat([{ text: 'Now scroll down, play the games, and try the quiz to earn your stars. See you in the next lesson!' }]) });
    explainWords(S, l, g);
    S.forEach(s => s.lines.forEach(x => { x.say = speakable(x.text); }));
    return S;
  }
  const words = s => s.lines.reduce((a, x) => a + x.say.split(' ').length, 0);
  const estimate = S => Math.max(1, Math.round((S.reduce((a, s) => a + words(s), 0) / 150 + S.reduce((a, s) => a + s.lines.reduce((b, x) => b + (x.wait || 0), 0), 0) / 60000 + S.length * 1.2 / 60)));

  /* ---------- player ---------- */
  function html(l, g, opts) {
    const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(opts.ytq);
    return `<section class="lv card w" style="--gc:${g[2]}" aria-label="Video lesson">
      <div class="lv-stage" tabindex="0">
        <div class="lv-bg" aria-hidden="true"><i>♪</i><i>♫</i><i>𝄞</i><i>♩</i><i>♬</i></div>
        <div class="lv-headchip" hidden></div>
        <div class="lv-scene"></div>
        <div class="lv-pop" hidden></div>
        <div class="lv-cap" aria-live="polite"></div>
        <button class="lv-poster" type="button" aria-label="Play the video lesson"><span class="lv-pa">${window.ART ? ART.pkg(opts.topic || 'guide', opts.seed || 1, '') : ''}</span><span class="lv-pt"><small>🎬 Video lesson · ${g[1]}</small><b>${l.t}</b><span class="lv-big">▶</span><span class="lv-dur"></span></span></button>
      </div>
      <div class="lv-bar">
        <button class="lv-b" data-a="prev" aria-label="Previous part">⏮</button><button class="lv-b lv-play" data-a="play" aria-label="Play">▶</button><button class="lv-b" data-a="next" aria-label="Next part">⏭</button>
        <div class="lv-prog" role="group" aria-label="Video parts"></div><span class="lv-time"></span>
        <button class="lv-b lv-t" data-a="cc" aria-pressed="true" title="Captions">CC</button>
        <button class="lv-b lv-t" data-a="voice" aria-pressed="true" title="Voice on or off">🔊</button>
        <button class="lv-b lv-t" data-a="speed" title="Speed">1×</button>
        <button class="lv-b" data-a="vsel" title="Choose the voice" aria-label="Choose the voice">🗣</button>
        <button class="lv-b" data-a="full" aria-label="Full screen">⛶</button>
      </div>
      <div class="lv-vbox" hidden><label>Voice <select class="lv-vsel"></select></label><button class="btn sm" data-t="try">▶ Try it</button><span class="note">Voices marked ⭐ sound the most natural. Choose the one your students like.</span></div>
      <div class="lv-more"><a class="btn g sm" href="${yt}" target="_blank" rel="noopener">▶ Watch a teacher explain it on YouTube</a><span class="note">Voice and speed: tap 🔊 and 1×. The voice comes from your device.</span></div>
    </section>`;
  }
  function mount(root, l, g, api) {
    stop(); const el = root.querySelector('.lv'); if (!el) return;
    H = api.H; P = { el, l, g, api, i: 0, line: 0, tok: 0, playing: false, cc: store.get('lv-cc', true), voice: store.get('lv-voice-on', true), rate: store.get('lv-rate', 0.95), topic: api.topic, seed: api.seed };
    P.S = build(l, g);
    const stage = el.querySelector('.lv-stage'), prog = el.querySelector('.lv-prog');
    el.querySelector('.lv-dur').textContent = `About ${estimate(P.S)} min · ${P.S.length} parts`;
    prog.innerHTML = P.S.map((s, i) => `<button class="lv-seg" data-i="${i}" aria-label="Part ${i + 1}"><i></i></button>`).join('');
    sync();
    el.querySelector('.lv-poster').onclick = () => play();
    prog.onclick = e => { const b = e.target.closest('.lv-seg'); if (b) go(+b.dataset.i, true); };
    el.querySelector('.lv-bar').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'play') P.playing ? pause() : play();
      if (a === 'prev') go(Math.max(0, P.line > 0 ? P.i : P.i - 1), true);
      if (a === 'next') go(Math.min(P.S.length - 1, P.i + 1), true);
      if (a === 'cc') { P.cc = !P.cc; store.set('lv-cc', P.cc); sync(); }
      if (a === 'voice') { P.voice = !P.voice; store.set('lv-voice-on', P.voice); if (!P.voice && synth()) synth().cancel(); sync(); if (P.playing) go(P.i, true); }
      if (a === 'speed') { P.rate = P.rate < 0.9 ? 0.95 : P.rate < 1.05 ? 1.15 : 0.8; store.set('lv-rate', P.rate); sync(); }
      if (a === 'full') full();
      if (a === 'vsel') { const vb = el.querySelector('.lv-vbox'); vb.hidden = !vb.hidden; if (!vb.hidden) fillVoices(); } });
    el.querySelector('.lv-vsel').onchange = e => { store.set('lv-voice', e.target.value); sample(); };
    el.querySelector('[data-t=try]').onclick = sample;
    stage.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'k') { e.preventDefault(); P.playing ? pause() : play(); } if (e.key === 'ArrowRight') go(Math.min(P.S.length - 1, P.i + 1), true); if (e.key === 'ArrowLeft') go(Math.max(0, P.i - 1), true); if (e.key === 'Escape' && el.classList.contains('lv-full')) full(); });
    stage.addEventListener('dblclick', full);
    window.addEventListener('hashchange', stop, { once: true });
    document.addEventListener('visibilitychange', onHide);
    new ResizeObserver(() => fit()).observe(stage);
  }
  const rank = v => (LIKED.findIndex(re => re.test(v.name)) + 1 || 99) + (/en[-_]GB/i.test(v.lang) ? 0 : .5);
  function fillVoices() { const sel = P.el.querySelector('.lv-vsel'); const vs = voices().sort((a, b) => rank(a) - rank(b)); const cur = pickVoice();
    sel.innerHTML = vs.length ? vs.map(v => `<option value="${v.name.replace(/"/g, '&quot;')}" ${cur && cur.name === v.name ? 'selected' : ''}>${rank(v) < 4 ? '⭐ ' : ''}${v.name} (${v.lang})</option>`).join('') : '<option>No voices on this device</option>'; }
  function sample() { if (!synth()) return; synth().cancel(); P.voice = true; store.set('lv-voice-on', true); sync(); say('Hi! I will be your guitar teacher for this lesson.', P.tok); }
  function onHide() { if (document.hidden && P && P.playing) pause(); }
  function sync() { if (!P) return; const el = P.el;
    el.classList.toggle('lv-nocc', !P.cc); el.querySelector('[data-a=cc]').setAttribute('aria-pressed', P.cc);
    const v = el.querySelector('[data-a=voice]'); v.textContent = P.voice && synth() ? '🔊' : '🔇'; v.setAttribute('aria-pressed', !!(P.voice && synth()));
    el.querySelector('[data-a=speed]').textContent = P.rate < 0.9 ? 'Slow' : P.rate > 1.05 ? 'Fast' : '1×';
    const pb = el.querySelector('.lv-play'); pb.textContent = P.playing ? '⏸' : '▶'; pb.setAttribute('aria-label', P.playing ? 'Pause' : 'Play');
    el.querySelectorAll('.lv-seg').forEach((s, i) => { s.classList.toggle('done', i < P.i); s.classList.toggle('on', i === P.i); });
    el.querySelector('.lv-time').textContent = `${P.i + 1} / ${P.S.length}`; }
  function full() { const el = P.el; const on = !el.classList.contains('lv-full');
    const st = el; if (on && st.requestFullscreen && !/iPhone|iPad/.test(navigator.userAgent)) st.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    el.classList.toggle('lv-full', on); document.body.classList.toggle('lv-lock', on); setTimeout(fit, 80);
    if (on) document.addEventListener('fullscreenchange', function f() { if (!document.fullscreenElement) { el.classList.remove('lv-full'); document.body.classList.remove('lv-lock'); setTimeout(fit, 80); document.removeEventListener('fullscreenchange', f); } }); }
  /* Make the picture fit the screen without scrolling */
  function fit() { if (!P) return; const sc = P.el.querySelector('.lv-scene'); const inner = sc.firstElementChild; if (!inner) return;
    inner.style.transform = ''; inner.style.marginTop = ''; inner.style.marginLeft = '';
    const W = sc.clientWidth, Hh = sc.clientHeight; const w = Math.max(1, inner.offsetWidth, inner.scrollWidth), h = Math.max(1, inner.offsetHeight, inner.scrollHeight);
    const up = inner.classList.contains('lv-grow') ? 1.7 : 1; const s = Math.min(up, W / w, Hh / h);
    inner.style.transformOrigin = 'top left'; inner.style.transform = s !== 1 ? `scale(${s})` : '';
    inner.style.marginLeft = Math.max(0, (W - w * s) / 2) + 'px'; inner.style.marginTop = Math.max(0, (Hh - h * s) / 2) + 'px'; }
  function render(i) { const s = P.S[i], el = P.el; const sc = el.querySelector('.lv-scene');
    sc.classList.remove('in'); sc.innerHTML = `<div class="lv-in lv-k-${s.kind}${['vis', 'quiz', 'key', 'kid', 'turn', 'words', 'recap'].includes(s.kind) ? ' lv-grow' : ''}">${s.html}</div>`; P.api.bind(sc);
    sc.querySelectorAll('figure,.chordgrid,.grid,.flow,.lv-list,.lv-key,.lv-kid,.lv-title,.lv-head,.lv-end,.lv-text').forEach((x, k) => x.style.setProperty('--d', (k * 0.12) + 's'));
    const hc = el.querySelector('.lv-headchip'); hc.hidden = !s.head || s.kind === 'head'; hc.textContent = s.head || '';
    requestAnimationFrame(() => { fit(); sc.classList.add('in'); }); sync(); }
  function caption(text) { if (!text) { const pp = P.el.querySelector('.lv-pop'); if (pp) { pp.classList.remove('in'); pp.hidden = true; } } const c = P.el.querySelector('.lv-cap'); c.innerHTML = text ? `<span>${text.split(' ').map((w, i) => `<i data-w="${i}">${w}</i>`).join(' ')}</span>` : ''; }
  function say(text, tok) {
    return new Promise(res => {
      const n = text.split(' ').length; const silent = () => setTimeout(res, Math.max(1600, n * 360 / P.rate));
      const s = synth(); if (!P.voice || !s) return silent();
      const u = new SpeechSynthesisUtterance(text); const v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
      u.rate = P.rate; u.pitch = 1.05; let done = false; const fin = () => { if (!done) { done = true; clearTimeout(guard); res(); } };
      const guard = setTimeout(fin, n * 700 / P.rate + 4000);
      u.onend = fin; u.onerror = fin;
      u.onboundary = e => { if (tok !== P.tok || e.name === 'sentence') return; const before = text.slice(0, e.charIndex).split(' ').length - 1; P.el.querySelectorAll('.lv-cap i').forEach((x, k) => x.classList.toggle('w', k <= before)); };
      try { s.speak(u); } catch (e) { silent(); }
    });
  }
  async function run(tok) {
    while (P && tok === P.tok && P.i < P.S.length) {
      const s = P.S[P.i]; if (P.line === 0) render(P.i);
      while (P.line < s.lines.length) {
        if (tok !== P.tok) return; const ln = s.lines[P.line];
        caption(plain(ln.text));
        const sc = P.el.querySelector('.lv-scene');
        if (ln.hi != null) { const items = sc.querySelectorAll('tbody tr, li'); items.forEach((x, k) => x.classList.toggle('lv-hi', k === ln.hi)); const it = items[ln.hi]; if (it) it.scrollIntoView({ block: 'nearest' }); }
        if (ln.sk != null) sc.querySelectorAll('.lv-s').forEach(x => { const k = +x.dataset.k; x.classList.toggle('now', k === ln.sk); x.classList.toggle('past', k < ln.sk); });
        const pop = P.el.querySelector('.lv-pop'); if (ln.word) { pop.innerHTML = `<span>${ln.word[3]}</span><div><b>${ln.word[0]}</b><p>${ln.word[2]}</p></div>`; pop.hidden = false; requestAnimationFrame(() => pop.classList.add('in')); } else { pop.classList.remove('in'); pop.hidden = true; }
        if (ln.hi2 != null) sc.querySelectorAll('.lv-w').forEach((x, k) => x.classList.toggle('lv-hi', k === ln.hi2));
        if (ln.do) try { ln.do(sc); } catch (e) {}
        await say(ln.say, tok); if (tok !== P.tok) return;
        P.el.querySelectorAll('.lv-cap i').forEach(x => x.classList.add('w'));
        if (ln.wait) await sleep(ln.wait / P.rate); else await sleep(220);
        if (tok !== P.tok) return; P.line++;
      }
      await sleep(s.short ? 500 : 750); if (tok !== P.tok) return;
      if (P.i === P.S.length - 1) { P.playing = false; P.el.classList.add('lv-ended'); sync(); caption(''); store.set('lv-watched-' + P.g[0] + '-' + P.l.t, 1); return; }
      P.i++; P.line = 0;
    }
  }
  function play() { if (!P) return; if (H && H.stopLoop) try { H.stopLoop(); } catch (e) {}
    try { if (H && H.ac) { const a = H.ac(); if (a && a.state === 'suspended') a.resume(); } } catch (e) {}
    if (P.el.classList.contains('lv-ended')) { P.el.classList.remove('lv-ended'); P.i = 0; P.line = 0; }
    P.el.classList.add('lv-started'); P.playing = true; P.tok++; if (synth()) synth().cancel(); P.line = 0; sync(); run(P.tok); P.el.querySelector('.lv-stage').focus({ preventScroll: true }); }
  function pause() { if (!P) return; P.playing = false; P.tok++; if (synth()) synth().cancel(); sync(); }
  function go(i, keep) { if (!P) return; const was = P.playing || keep; P.tok++; if (synth()) synth().cancel(); P.i = i; P.line = 0; P.el.classList.add('lv-started'); P.el.classList.remove('lv-ended'); render(i); caption('');
    if (was) { P.playing = true; sync(); run(P.tok); } }
  function stop() { if (P) { P.tok++; P.playing = false; } if (synth()) try { synth().cancel(); } catch (e) {} document.body.classList.remove('lv-lock'); document.removeEventListener('visibilitychange', onHide); }
  return { html, mount, stop, build: (l, g, api) => { P = P || { api, rate: 1 }; const prev = P.api; P.api = api; const s = build(l, g); P.api = prev; return s; }, speakable, chordWords };
})();
