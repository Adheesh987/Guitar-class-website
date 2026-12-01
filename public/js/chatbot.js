/* Chat helper: answers from built-in answers + the teacher's own answers. Optional free AI for anything else. */
window.AGA_CHAT = (() => {
const STOP = new Set('a an the is are am i my me you your to of in on and or do does how what why when where which can should will it this that for with be at by from up as so if have has get'.split(' '));
const words = s => String(s).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w));
let bank = [], aiOn = false, mounted = false;
function score(q, item) {
  const qw = words(q); if (!qw.length) return 0; const kw = new Set(words(item.k)); const qq = new Set(words(item.q)); let s = 0;
  qw.forEach(w => { if (kw.has(w)) s += 1.2; else if ([...kw].some(k => k.length > 3 && (k.startsWith(w) || w.startsWith(k)))) s += .6; if (qq.has(w)) s += .6; });
  return s / Math.sqrt(qw.length);
}
function best(q) { return bank.map(it => ({ it, s: score(q, it) })).sort((a, b) => b.s - a.s); }
async function mount(p) {
  if (mounted) return; mounted = true;
  const { sb, settings } = window.AGA;
  bank = (window.AGA_FAQ || []).map(f => ({ q: f[0], k: f[1], a: f[2], go: f[3] || '', src: 'built-in' }));
  try { const { data } = await sb.from('faq').select('question,answer,keywords').limit(300); (data || []).forEach(f => bank.unshift({ q: f.question, k: f.keywords + ' ' + f.question, a: f.answer, go: '', src: 'teacher', boost: 1 })); } catch (e) {}
  try { const s = await settings(); aiOn = s.ai_enabled === true; } catch (e) {}

  const fab = document.createElement('button'); fab.className = 'cb-fab'; fab.textContent = 'Ask'; fab.setAttribute('aria-label', 'Open the chat helper'); fab.setAttribute('aria-expanded', 'false');
  const panel = document.createElement('section'); panel.className = 'cb-panel'; panel.hidden = true; panel.setAttribute('aria-label', 'Chat helper');
  panel.innerHTML = '<div class="cb-head"><span>Guitar helper</span><button aria-label="Close chat">×</button></div><div class="cb-log" aria-live="polite"></div><div class="cb-chips"></div><form class="cb-form"><input maxlength="300" placeholder="Ask a guitar question..." aria-label="Your question"><button class="btn sm">Send</button></form>';
  document.body.append(fab, panel);
  const log = panel.querySelector('.cb-log'), chips = panel.querySelector('.cb-chips'), input = panel.querySelector('input');
  const toggle = open => { panel.hidden = !open; fab.setAttribute('aria-expanded', open); if (open) input.focus(); };
  fab.onclick = () => toggle(panel.hidden); panel.querySelector('.cb-head button').onclick = () => toggle(false);
  const say = (text, who, extra) => { const m = document.createElement('div'); m.className = 'cb-m ' + (who === 'me' ? 'cb-me' : 'cb-bot'); m.textContent = text;
    if (extra && extra.go && /^[a-z0-9-]+$/.test(extra.go)) { const a = document.createElement('a'); a.href = '/app.html#' + extra.go; a.className = 'btn sm'; a.style.cssText = 'display:inline-flex;margin-top:8px;text-decoration:none'; a.textContent = 'Open it'; m.appendChild(document.createElement('br')); m.appendChild(a); }
    if (extra && extra.src) { const s = document.createElement('div'); s.className = 'cb-src'; s.textContent = extra.src; m.appendChild(s); }
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
  const setChips = list => { chips.innerHTML = ''; list.slice(0, 4).forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); chips.appendChild(b); }); };
  let busy = false;
  async function ask(q) {
    q = String(q).trim().slice(0, 300); if (!q || busy) return; say(q, 'me'); input.value = '';
    const r = best(q); const top = r[0];
    if (top && top.s >= 1) { say(top.it.a, 'bot', { go: top.it.go, src: top.it.src === 'teacher' ? 'Answer from ' + (AGA.C.TEACHER_NAME || 'your teacher') : '' }); setChips(r.slice(1, 4).filter(x => x.s > .5).map(x => x.it.q)); return; }
    if (aiOn) {
      busy = true; const wait = say('Thinking...', 'bot');
      try { const { data, error } = await sb.functions.invoke('chat', { body: { question: q } }); wait.remove();
        if (error || !data || !data.answer) throw error || new Error('no answer');
        say(data.answer, 'bot', { src: 'AI helper: double-check with ' + (AGA.C.TEACHER_NAME || 'your teacher') + ' if unsure' }); }
      catch (e) { wait.remove(); say('The AI helper is resting right now. Try one of these, or ask ' + (AGA.C.TEACHER_NAME || 'your teacher') + ' in class.', 'bot'); setChips(r.slice(0, 4).map(x => x.it.q)); }
      busy = false; return;
    }
    say('I am not sure about that one. Did you mean one of these? You can also ask ' + (AGA.C.TEACHER_NAME || 'your teacher') + ' in class.', 'bot'); setChips(r.slice(0, 4).map(x => x.it.q));
  }
  panel.querySelector('form').onsubmit = e => { e.preventDefault(); ask(input.value); };
  say('Hi ' + p.display_name + '! I can help with guitar questions, theory and how this website works. What would you like to know?', 'bot');
  setChips(['How do I tune my guitar?', 'What chords should I learn first?', 'How do points work?', 'My fingers hurt. Is that normal?']);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
}
return { mount, best };
})();
