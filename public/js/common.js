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
function safeNext(n) { if (!n || typeof n !== 'string') return '/app.html'; if (!n.startsWith('/') || n.startsWith('//') || n.includes('\\') || /^\/+[a-z]+:/i.test(n)) return '/app.html'; return n; }

function toast(msg, ms = 2600) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function showMsg(el, type, text) { if (!el) return; el.className = 'msg ' + type; el.textContent = text; el.hidden = false; }
/* Friendly messages, without revealing whether an email exists. */
function niceError(e) {
  const m = (e && (e.message || e.error_description || e)) + '';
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
async function settings() {
  if (_settings) return _settings; _settings = {};
  if (!sb) return _settings;
  const { data } = await sb.from('settings').select('key,value'); (data || []).forEach(r => _settings[r.key] = r.value); return _settings;
}
async function session() { if (!sb) return null; const { data } = await sb.auth.getSession(); return data.session; }
async function profile() {
  const s = await session(); if (!s) return null;
  const { data } = await sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle(); return data ? { ...data, email: s.user.email } : null;
}
/* If two-step login is on but this session has not entered the code yet, send them to finish it. */
async function needsMfa() { const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); return data && data.nextLevel === 'aal2' && data.currentLevel !== 'aal2'; }

/* Gatekeeper for private pages. opts.admin = admins only. */
async function requireUser(opts = {}) {
  if (!sb) { location.replace('/index.html#setup'); return new Promise(() => {}); }
  const s = await session();
  if (!s) { location.replace('/login.html?next=' + encodeURIComponent(location.pathname + location.hash)); return new Promise(() => {}); }
  if (await needsMfa()) { location.replace('/login.html?mfa=1&next=' + encodeURIComponent(location.pathname + location.hash)); return new Promise(() => {}); }
  const p = await profile();
  if (!p) { await sb.auth.signOut(); location.replace('/login.html'); return new Promise(() => {}); }
  if (p.banned) { blockPage('Your account has been paused. Please speak to ' + (C.TEACHER_NAME || 'your teacher') + '.'); return new Promise(() => {}); }
  if (!p.approved) { blockPage('Thanks for signing up! ' + (C.TEACHER_NAME || 'Your teacher') + ' needs to approve your account before you can start. Please check back soon.'); return new Promise(() => {}); }
  if (opts.admin && p.role !== 'admin') { location.replace('/app.html'); return new Promise(() => {}); }
  sb.rpc('touch_last_seen').then(() => {}, () => {});
  return p;
}
function blockPage(text) {
  document.body.innerHTML = ''; header(null, null);
  const m = document.createElement('main'); m.className = 'page narrow'; m.innerHTML = '<div class="auth-card"><h1>Almost there</h1><p class="msg info"></p><button class="btn full" id="bpOut">Log out</button></div>';
  m.querySelector('.msg').textContent = text; document.body.appendChild(m); $('#bpOut').onclick = logout;
}
async function logout() {
  try { await sb.auth.signOut(); } catch (e) {}
  try { ['gth-prog', 'gth-grade'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
  location.replace('/index.html');
}

const LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#f26b1d"/><g transform="rotate(-35 20 20)"><ellipse cx="14" cy="24" rx="7.5" ry="6.5" fill="#2b1a12"/><ellipse cx="19.5" cy="24" rx="5.5" ry="5" fill="#2b1a12"/><circle cx="16" cy="24" r="2" fill="#f26b1d"/><rect x="23" y="22.6" width="13" height="2.8" rx="1" fill="#2b1a12"/><rect x="35" y="21.6" width="3.6" height="4.8" rx="1" fill="#2b1a12"/></g></svg>';
/* Renders the top bar. active = page key, p = profile (or null when logged out). */
function header(active, p) {
  const h = document.createElement('header'); h.className = 'site-header';
  const links = p ? [['app', '/app.html', 'Learn'], ['leaderboard', '/leaderboard.html', 'Leaderboard'], ['account', '/account.html', 'My account']].concat(p.role === 'admin' ? [['points', '/points.html', 'Class points'], ['admin', '/admin.html', 'Admin']] : [])
    : [['home', '/index.html', 'Home'], ['login', '/login.html', 'Log in'], ['signup', '/signup.html', 'Sign up']];
  h.innerHTML = `<div class="in"><a class="brand" href="${p ? '/app.html' : '/index.html'}">${LOGO}<span>${esc(C.SITE_NAME || 'Guitar Academy')}<small>Learn · Play · Create</small></span></a>
    <button class="btn sm g menu-btn" aria-expanded="false" aria-controls="siteNav">Menu</button>
    <nav class="site-nav" id="siteNav" aria-label="Main">${links.map(l => `<a href="${l[1]}" class="${l[0] === active ? 'on' : ''}">${l[2]}</a>`).join('')}
    ${p ? `<span class="userchip" title="${esc(p.email)}"><span class="avatar">${esc((p.display_name || '?').slice(0, 1).toUpperCase())}</span>${esc(p.display_name)}</span><button id="logoutBtn">Log out</button>` : ''}</nav></div>`;
  document.body.prepend(h);
  const mb = $('.menu-btn', h); mb.onclick = () => { const n = $('#siteNav'); n.classList.toggle('open'); mb.setAttribute('aria-expanded', n.classList.contains('open')); };
  if (p) $('#logoutBtn', h).onclick = logout;
}
async function announcement() { const s = await settings(); const a = s.announcement; if (a && typeof a === 'string' && a.trim()) { const b = document.createElement('div'); b.className = 'banner'; b.setAttribute('role', 'status'); b.textContent = a; const hd = $('.site-header'); hd ? hd.after(b) : document.body.prepend(b); } }
function footer() { const f = document.createElement('footer'); f.className = 'foot'; f.innerHTML = `<div class="in"><span>© ${new Date().getFullYear()} ${esc(C.SITE_NAME || '')}. Taught by ${esc(C.TEACHER_NAME || '')}.</span><span><a href="/privacy.html">Privacy</a></span></div>`; document.body.appendChild(f); }

/* Optional Cloudflare Turnstile ("I am human" check) for sign-up and login. */
function captcha(el) {
  if (!C.TURNSTILE_SITE_KEY || !el) return { token: () => undefined, reset: () => {} };
  let tok; const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
  s.onload = () => { window.turnstile.render(el, { sitekey: C.TURNSTILE_SITE_KEY, callback: t => tok = t, 'expired-callback': () => tok = undefined }); };
  document.head.appendChild(s);
  return { token: () => tok, reset: () => { tok = undefined; try { window.turnstile.reset(el); } catch (e) {} } };
}

window.AGA = { C, sb, configured, $, $$, esc, fmtDate, fmtDT, GRADES, gradeName, safeNext, toast, showMsg, niceError, settings, session, profile, needsMfa, requireUser, logout, header, announcement, footer, captcha };
})();
