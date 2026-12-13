/* Shared code for every page: Supabase client, login checks, header, helpers. */
(() => {
const C = window.AGA_CONFIG || {};
const configured = !!(C.SUPABASE_URL && !C.SUPABASE_URL.includes('YOUR-PROJECT') && C.SUPABASE_ANON_KEY && !C.SUPABASE_ANON_KEY.startsWith('YOUR-'));
const sb = configured && window.supabase ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' }
}) : null;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* Always escape anything that came from a user or the database before putting it in HTML. */
const esc = v => String(v ?? '').replace(/[&<>"'`]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));
const fmtDate = d => d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const fmtDT = d => d ? new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
const GRADES = [['debut', 'Debut'], ['g1', 'Grade 1'], ['g2', 'Grade 2'], ['g3', 'Grade 3'], ['g4', 'Grade 4'], ['g5', 'Grade 5'], ['g6', 'Grade 6'], ['g7', 'Grade 7'], ['g8', 'Grade 8']];
const gradeName = g => (GRADES.find(x => x[0] === g) || ['', g])[1];

/* Only allow redirects to pages on this site (stops "open redirect" tricks). */
function safeNext(n) { if (!n || typeof n !== 'string') return 'app.html'; if (!n.startsWith('/') || n.startsWith('//') || n.includes('\\') || /^\/+[a-z]+:/i.test(n)) return 'app.html'; return n; }

// Styled confirm dialog: await confirmBox('Delete this?') -> true / false
function confirmBox(msg, okText) { return new Promise(res => { const d = document.createElement('div'); d.className = 'cbx'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  const danger = /delete|remove|decline|cancel|reset|admin/i.test(msg); d.innerHTML = `<div class="cbx-card"><div class="cbx-ic">${danger ? '⚠️' : '❓'}</div><p></p><div class="cbx-row"><button class="btn g" type="button" data-n>Cancel</button><button class="btn ${danger ? 'danger' : ''}" type="button" data-y></button></div></div>`;
  d.querySelector('p').textContent = msg; d.querySelector('[data-y]').textContent = okText || (danger ? 'Yes, do it' : 'OK'); document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
  const done = v => { d.classList.remove('in'); setTimeout(() => d.remove(), 160); document.removeEventListener('keydown', key); res(v); }; const key = e => { if (e.key === 'Escape') done(false); };
  d.querySelector('[data-n]').onclick = () => done(false); d.querySelector('[data-y]').onclick = () => done(true); d.onclick = e => { if (e.target === d) done(false); }; document.addEventListener('keydown', key); d.querySelector('[data-n]').focus(); }); }
function toast(msg, ms = 2600) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function showMsg(el, type, text) { if (!el) return; el.className = 'msg ' + type; el.textContent = text; el.hidden = false; }
/* Friendly messages, without revealing whether an email exists. */
function niceError(e) {
  const m = (e && (e.message || e.error_description || e)) + '';
  if (/INVITE_REQUIRED|Database error saving new user/i.test(m)) return 'This invite link is not valid for this email, or was already used. Use the email your teacher invited, or ask for a new link.';
  if (/rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a few minutes and try again.';
  if (/Invalid login credentials/i.test(m)) return 'Email or password is incorrect.';
  if (/Email not confirmed/i.test(m)) return 'Please confirm your email first. Check your inbox (and spam folder) for the link.';
  if (/captcha/i.test(m)) return 'Please complete the "I am human" check.';
  if (/Password should|weak/i.test(m)) return 'Please choose a stronger password (at least 10 characters with letters and numbers).';
  if (/duplicate|already registered|exists/i.test(m)) return 'That username or email is already in use.';
  if (/network|fetch/i.test(m)) return 'Could not reach the server. Check your internet connection.';
  return 'Something went wrong. Please try again.';
}

let _settings = null;
function settings() {
  if (_settings) return _settings;
  return _settings = (async () => { const out = {}; if (!sb) return out; try { const { data } = await sb.from('settings').select('key,value'); (data || []).forEach(r => out[r.key] = r.value); } catch (e) {} return out; })();
}

/* Look and feel chosen on the Admin page (colours, light/dark, background, text size, site name). Only safe values are applied. */
const HEX = /^#[0-9a-f]{6}$/i, SAFEURL = /^https:\/\/[^\s"'()<>\\]+$/;
function applyTheme(t) { if (!t || typeof t !== 'object') return; const d = document.documentElement, r = d.style;
  [['accent', '--acc'], ['bg', '--bg'], ['panel', '--panel'], ['ink', '--ink']].forEach(([k, v]) => HEX.test(t[k] || '') ? r.setProperty(v, t[k]) : r.removeProperty(v));
  HEX.test(t.accent || '') ? r.setProperty('--acc2', t.accent + '2e') : r.removeProperty('--acc2');
  const P = HEX.test(t.panel || '') ? t.panel : null, B = HEX.test(t.bg || '') ? t.bg : null, I = HEX.test(t.ink || '') ? t.ink : null;
  P ? r.setProperty('--panel2', `color-mix(in srgb, ${P} 70%, ${B || P})`) : r.removeProperty('--panel2');
  I && (P || B) ? r.setProperty('--line', `color-mix(in srgb, ${I} 20%, ${P || B})`) : r.removeProperty('--line');
  I && B ? r.setProperty('--mute', `color-mix(in srgb, ${I} 68%, ${B})`) : r.removeProperty('--mute');
  if (t.mode === 'light' || t.mode === 'dark') d.dataset.theme = t.mode; else delete d.dataset.theme;
  const fs = +t.font_scale; r.setProperty('zoom', fs >= 80 && fs <= 140 && fs !== 100 ? String(fs / 100) : '');
  const b = document.body; if (b) { if (SAFEURL.test(t.bg_image || '')) { b.style.backgroundImage = `linear-gradient(color-mix(in srgb, var(--bg) 82%, transparent), color-mix(in srgb, var(--bg) 82%, transparent)), url("${t.bg_image}")`; b.style.backgroundSize = 'cover'; b.style.backgroundAttachment = 'fixed'; b.style.backgroundPosition = 'center'; } else { b.style.backgroundImage = ''; } } }
function applyBrand(S) { const name = typeof S.site_name === 'string' && S.site_name.trim() ? S.site_name.trim().slice(0, 60) : ''; const tag = typeof S.tagline === 'string' && S.tagline.trim() ? S.tagline.trim().slice(0, 60) : '';
  if (name) { document.querySelectorAll('.brand span').forEach(sp => { if (sp.firstChild) sp.firstChild.nodeValue = name; }); document.title = document.title.replace(C.SITE_NAME || '\u0000', name); }
  if (tag) document.querySelectorAll('.brand small').forEach(x => x.textContent = tag); }
try { applyTheme(JSON.parse(localStorage.getItem('aga-theme') || 'null')); } catch (e) {}
async function loadTheme() { if (!sb) return; const S = await settings(); applyTheme(S.theme); applyBrand(S); try { localStorage.setItem('aga-theme', JSON.stringify(S.theme || null)); } catch (e) {} }
async function session() { if (!sb) return null; const { data } = await sb.auth.getSession(); return data.session; }
async function profile() {
  const s = await session(); if (!s) return null;
  const { data } = await sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle(); return data ? { ...data, email: s.user.email } : null;
}
/* If two-step login is on but this session has not entered the code yet, send them to finish it. */
async function needsMfa() { const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); return data && data.nextLevel === 'aal2' && data.currentLevel !== 'aal2'; }

/* Gatekeeper for private pages. opts.admin = admins only. */
async function requireUser(opts = {}) {
  if (!sb) { location.replace('index.html#setup'); return new Promise(() => {}); }
  const s = await session();
  if (!s) { location.replace('login.html?next=' + encodeURIComponent(location.pathname + location.hash)); return new Promise(() => {}); }
  if (await needsMfa()) { location.replace('login.html?mfa=1&next=' + encodeURIComponent(location.pathname + location.hash)); return new Promise(() => {}); }
  const p = await profile();
  if (!p) { await sb.auth.signOut(); location.replace('login.html'); return new Promise(() => {}); }
  if (p.banned) { blockPage('Your account has been paused. Please speak to ' + (C.TEACHER_NAME || 'your teacher') + '.'); return new Promise(() => {}); }
  { let S = {}; try { S = await settings(); } catch (e) {}
    if (S.require_twostep === true || S.require_twostep === 'true') { const { data: al } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); if (!al || al.currentLevel !== 'aal2') { twoStepGate(p); return new Promise(() => {}); } } }
  if (!p.approved) { blockPage('Thanks for signing up! ' + (C.TEACHER_NAME || 'Your teacher') + ' will see your request and needs to press Accept. You can use everything as soon as that happens, so check back soon or ask in your next lesson.'); return new Promise(() => {}); }
  if (opts.admin && p.role !== 'admin') { location.replace('app.html'); return new Promise(() => {}); }
  sb.rpc('touch_last_seen').then(() => {}, () => {});
  return p;
}
/* Required two-step login set-up, shown before anything else for anyone without it. */
function twoStepGate(p) {
  document.body.innerHTML = ''; header(null, null);
  const m = document.createElement('main'); m.className = 'page narrow'; m.id = 'main';
  m.innerHTML = `<div class="auth-card">${p.approved ? '' : '<p class="muted" style="margin:0">Step 1 of 2</p>'}<h1>Protect your account 🔐</h1>
    <p>${p.approved ? 'To keep everyone safe, every account needs two-step login.' : 'Before ' + esc(C.TEACHER_NAME || 'your teacher') + ' can accept you, set up two-step login.'} It means nobody can get in with just your password.</p>
    <ol class="steps2"><li>Ask a parent to help if you need it. On a phone, install <b>Google Authenticator</b> or <b>Microsoft Authenticator</b> (free).</li><li>In the app, tap <b>+</b> and scan the code below.</li><li>Type the 6 numbers the app shows.</li></ol>
    <div id="tsBox" style="text-align:center"><p class="muted">Making your code...</p></div>
    <form class="form" id="tsForm" hidden><label for="tsCode">6-digit code</label><input id="tsCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required><div id="tsMsg" hidden role="alert"></div><button class="btn full" type="submit">Turn on two-step login</button></form>
    <button class="btn g full" id="bpOut" style="margin-top:10px">Log out</button></div>`;
  document.body.appendChild(m); $('#bpOut').onclick = logout;
  (async () => {
    const { data: lf } = await sb.auth.mfa.listFactors();
    for (const f of (lf && lf.all) || []) if (f.status !== 'verified') { try { await sb.auth.mfa.unenroll({ factorId: f.id }); } catch (e) {} }
    const { data: en, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator ' + Date.now() });
    if (error || !en) { $('#tsBox').innerHTML = '<p class="msg err">Could not start set-up. Please refresh the page.</p>'; return; }
    $('#tsBox').innerHTML = '<img alt="QR code to scan with your authenticator app" width="210" height="210" style="background:#fff;border-radius:14px;padding:10px;max-width:100%"><p class="note">Using the same phone? Choose "Enter a setup key" in the app and type: <code style="word-break:break-all"></code></p>';
    $('#tsBox img').src = en.totp.qr_code; $('#tsBox code').textContent = en.totp.secret; $('#tsForm').hidden = false; $('#tsCode').focus();
    $('#tsForm').onsubmit = async e => { e.preventDefault(); const btn = e.target.querySelector('button'); btn.disabled = true;
      const { error: er } = await sb.auth.mfa.challengeAndVerify({ factorId: en.id, code: $('#tsCode').value.trim() }); btn.disabled = false;
      if (er) return showMsg($('#tsMsg'), 'err', 'That code did not work. Type the newest 6 numbers (they change every 30 seconds).');
      location.reload(); };
  })();
}
function blockPage(text) {
  document.body.innerHTML = ''; header(null, null);
  const m = document.createElement('main'); m.className = 'page narrow'; m.innerHTML = '<div class="auth-card"><h1>Almost there</h1><p class="msg info"></p><button class="btn full" id="bpOut">Log out</button></div>';
  m.querySelector('.msg').textContent = text; document.body.appendChild(m); $('#bpOut').onclick = logout;
}
async function logout() {
  try { if (window.NOTIFY) await NOTIFY.onLogout(); } catch (e) {}
  try { await sb.auth.signOut(); } catch (e) {}
  try { ['gth-prog', 'gth-grade'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
  location.replace('index.html');
}

const LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#c9a227"/><g transform="rotate(-35 20 20)"><ellipse cx="14" cy="24" rx="7.5" ry="6.5" fill="#0f1626"/><ellipse cx="19.5" cy="24" rx="5.5" ry="5" fill="#0f1626"/><circle cx="16" cy="24" r="2" fill="#c9a227"/><rect x="23" y="22.6" width="13" height="2.8" rx="1" fill="#0f1626"/><rect x="35" y="21.6" width="3.6" height="4.8" rx="1" fill="#0f1626"/></g></svg>';
/* Renders the top bar. active = page key, p = profile (or null when logged out). */
function header(active, p) {
  const h = document.createElement('header'); h.className = 'site-header';
  const links = p ? [['app', 'app.html', 'Learn'], ['leaderboard', 'leaderboard.html', 'Leaderboard'], ['homework', 'homework.html', 'Homework'], ['account', 'account.html', 'My account']].concat(p.role === 'admin' ? [['points', 'points.html', 'Give points & marks'], ['admin', 'admin.html', 'Admin']] : [])
    : [['home', 'index.html', 'Home'], ['login', 'login.html', 'Log in'], ['signup', 'signup.html', 'Sign up']];
  if (!(window.APP && APP.installed())) links.push(['install', 'install.html', '📲 Get the app']);
  h.innerHTML = `<div class="in"><a class="brand" href="${p ? 'app.html' : 'index.html'}">${LOGO}<span>${esc(C.SITE_NAME || 'Guitar Academy')}<small>Learn · Play · Create</small></span></a>
    <button class="btn sm g menu-btn" aria-expanded="false" aria-controls="siteNav">Menu</button>
    <nav class="site-nav" id="siteNav" aria-label="Main">${links.map(l => `<a href="${l[1]}" class="${l[0] === active ? 'on' : ''}">${l[2]}</a>`).join('')}
    ${p ? `<span class="userchip" title="${esc(p.email)}"><span class="avatar${window.ART ? ' av-art' : ''}">${window.ART ? ART.avatar(p.display_name) : esc((p.display_name || '?').slice(0, 1).toUpperCase())}</span>${esc(p.display_name)}</span><button id="logoutBtn">Log out</button>` : ''}</nav></div>`;
  document.body.prepend(h);
  if (p && window.NOTIFY) try { NOTIFY.start(p, h); } catch (e) {}
  if (p && p.role === 'admin' && sb) (async () => {
    const ws = new Date(); ws.setHours(0, 0, 0, 0); ws.setDate(ws.getDate() - ((ws.getDay() + 6) % 7)); const lw = new Date(ws); lw.setDate(lw.getDate() - 7);
    const d = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const [w, st, a, b, old] = await Promise.all([sb.from('profiles').select('id', { count: 'exact', head: true }).eq('approved', false).eq('banned', false),
      sb.from('profiles').select('id', { count: 'exact', head: true }).eq('approved', true).eq('banned', false).eq('role', 'student'),
      sb.from('class_scores').select('student_id', { count: 'exact', head: true }).eq('category', 'Weekly mark').eq('lesson_date', d(ws)),
      sb.from('class_scores').select('student_id', { count: 'exact', head: true }).eq('category', 'Weekly mark').eq('lesson_date', d(lw)),
      sb.from('profiles').select('id', { count: 'exact', head: true }).eq('approved', true).eq('banned', false).eq('role', 'student').lt('created_at', ws.toISOString())]);
    const n = st.count || 0; return { count: (w.count || 0) + (n && (a.count || 0) < n ? 1 : 0) + ((old.count || 0) && (b.count || 0) < old.count ? 1 : 0) };
  })().then(({ count }) => { if (!count) return; const a = h.querySelector('a[href="admin.html"]'); if (a) { a.insertAdjacentHTML('beforeend', ` <span class="nbadge" title="${count} item(s) in your Inbox">${count}</span>`); a.href = 'admin.html#inbox'; } }, () => {});
  const mb = $('.menu-btn', h); mb.onclick = () => { const n = $('#siteNav'); n.classList.toggle('open'); mb.setAttribute('aria-expanded', n.classList.contains('open')); };
  if (p) $('#logoutBtn', h).onclick = logout;
  loadTheme().catch(() => {});
}
async function announcement() { const s = await settings(); const a = s.announcement; if (a && typeof a === 'string' && a.trim()) { const b = document.createElement('div'); b.className = 'banner'; b.setAttribute('role', 'status'); b.textContent = a; const hd = $('.site-header'); hd ? hd.after(b) : document.body.prepend(b); } }
function footer() { const f = document.createElement('footer'); f.className = 'foot'; f.innerHTML = `<div class="in"><span>© ${new Date().getFullYear()} ${esc(C.SITE_NAME || '')}. Taught by ${esc(C.TEACHER_NAME || '')}.</span><span>${APP.installed() ? '' : '<a href="install.html">📲 Get the app</a> · '}<a href="privacy.html">Privacy</a></span></div>`; document.body.appendChild(f); }

/* Optional Cloudflare Turnstile ("I am human" check) for sign-up and login. */
function captcha(el) {
  if (!C.TURNSTILE_SITE_KEY || !el) return { token: () => undefined, reset: () => {} };
  let tok; const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
  s.onload = () => { window.turnstile.render(el, { sitekey: C.TURNSTILE_SITE_KEY, callback: t => tok = t, 'expired-callback': () => tok = undefined }); };
  document.head.appendChild(s);
  return { token: () => tok, reset: () => { tok = undefined; try { window.turnstile.reset(el); } catch (e) {} } };
}

window.confirmBox = window.confirmBox || confirmBox;
window.AGA = { confirmBox, applyTheme, loadTheme, C, sb, configured, $, $$, esc, fmtDate, fmtDT, GRADES, gradeName, safeNext, toast, showMsg, niceError, settings, session, profile, needsMfa, requireUser, logout, header, announcement, footer, captcha };
})();

/* ---------- Phone app (installable web app) ----------
   Registers the offline helper and remembers the browser's "install" offer so our own
   "Install the app" buttons can use it. On iPhone/iPad there is no offer: install.html shows the Share steps. */
const APP = (() => { let offer = null; const subs = [];
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; subs.forEach(f => f()); });
  addEventListener('appinstalled', () => { offer = null; try { localStorage.setItem('aga-installed', '1'); } catch (e) {} subs.forEach(f => f()); });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  return { installed, ios, canPrompt: () => !!offer, onChange: f => subs.push(f),
    async prompt() { if (!offer) return 'unavailable'; offer.prompt(); const r = await offer.userChoice.catch(() => ({ outcome: 'dismissed' })); offer = null; subs.forEach(f => f()); return r.outcome; } };
})();
window.APP = APP;
