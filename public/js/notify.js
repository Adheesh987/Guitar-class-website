/* Notifications: the 🔔 bell, top-right pop-ups inside the website/app, and phone/desktop
   notifications (Web Push) that arrive even when the app is closed.
   Needs: common.js (window.AGA). Started by header() for logged-in users. */
(() => {
  'use strict';
  const A = () => window.AGA;
  const ICON = { task: '📝', mark: '✅', homework: '📥', announce: '📢', student: '👋', welcome: '🎉', class: '📅', points: '⭐', message: '💬', test: '🔔' };
  const BELL = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-1.7 1.7A1 1 0 0 0 4 19.4h16a1 1 0 0 0 .7-1.7Z"/></svg>';
  let me = null, rows = [], bell, badge, panel, stack, timer;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const ago = t => { const s = (Date.now() - new Date(t)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; const d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago'; };
  const clean = r => { const i = ICON[r.kind]; return i && r.title.startsWith(i) ? r.title.slice(i.length).trim() : r.title; };
  const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && (location.protocol === 'https:' || location.hostname === 'localhost');
  const iosNeedsInstall = () => window.APP && APP.ios() && !APP.installed();

  function start(p, header) {
    if (!p || !A().sb || me) return; me = p;
    const inner = header.querySelector('.in');
    bell = document.createElement('button'); bell.className = 'nt-bell'; bell.type = 'button'; bell.setAttribute('aria-label', 'Notifications'); bell.setAttribute('aria-expanded', 'false');
    bell.innerHTML = BELL + '<span class="nt-n" hidden></span>'; badge = bell.querySelector('.nt-n');
    inner.insertBefore(bell, inner.querySelector('.menu-btn'));
    stack = document.createElement('div'); stack.className = 'nt-stack'; stack.setAttribute('aria-live', 'polite'); document.body.appendChild(stack);
    panel = document.createElement('div'); panel.className = 'nt-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Notifications'); document.body.appendChild(panel);
    bell.onclick = e => { e.stopPropagation(); panel.hidden ? openPanel() : closePanel(); };
    document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target) && e.target !== bell) closePanel(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { closePanel(); bell.focus(); } });
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'aga-push') load(); });
    load(true); timer = setInterval(load, 45000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
    setTimeout(maybeAsk, 3500); setTimeout(resync, 2000);
  }

  async function load(first) {
    const { data, error } = await A().sb.from('notifications').select('id,kind,title,body,url,created_at,read_at').order('created_at', { ascending: false }).limit(30);
    if (error || !data) return; rows = data;
    const unread = rows.filter(r => !r.read_at); badge.hidden = !unread.length; badge.textContent = unread.length > 9 ? '9+' : unread.length;
    bell.classList.toggle('has', unread.length > 0);
    try { if ('setAppBadge' in navigator) unread.length ? navigator.setAppBadge(unread.length) : navigator.clearAppBadge(); } catch (e) {}
    const shown = new Set(store.get('aga-nt-shown', []));
    const fresh = unread.filter(r => !shown.has(r.id) && Date.now() - new Date(r.created_at) < 3 * 86400000);
    fresh.slice(0, 3).reverse().forEach((r, i) => setTimeout(() => popup(r), first ? 600 + i * 350 : i * 350));
    if (fresh.length > 3) setTimeout(() => popup({ id: 0, kind: 'info', title: `+${fresh.length - 3} more`, body: 'Tap the 🔔 bell to see them all.', url: '' }, true), 1600);
    fresh.forEach(r => shown.add(r.id)); store.set('aga-nt-shown', [...shown].slice(-300));
    if (!panel.hidden) drawPanel();
  }

  function go(r) { if (r.id) markRead([r.id]); if (r.url) location.href = r.url; }
  async function markRead(ids) {
    const now = new Date().toISOString(); rows.forEach(r => { if (ids.includes(r.id)) r.read_at = r.read_at || now; });
    const n = rows.filter(r => !r.read_at).length; badge.hidden = !n; badge.textContent = n > 9 ? '9+' : n; bell.classList.toggle('has', n > 0);
    try { if ('setAppBadge' in navigator) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) {}
    await A().sb.from('notifications').update({ read_at: now }).in('id', ids).is('read_at', null);
  }

  /* Top-right pop-up card */
  function popup(r, plain) {
    const esc = A().esc; const c = document.createElement('div'); c.className = 'nt-pop nt-' + (r.kind || 'info'); c.setAttribute('role', 'status');
    c.innerHTML = `<span class="nt-ic">${ICON[r.kind] || '🔔'}</span><div class="nt-tx"><b>${esc(clean(r))}</b>${r.body ? `<span>${esc(r.body)}</span>` : ''}${r.created_at ? `<small>${ago(r.created_at)}</small>` : ''}</div><button class="nt-x" aria-label="Dismiss">×</button>`;
    let hide; const close = () => { clearTimeout(hide); c.classList.add('out'); setTimeout(() => c.remove(), 260); };
    c.querySelector('.nt-x').onclick = e => { e.stopPropagation(); if (r.id) markRead([r.id]); close(); };
    if (!plain) c.onclick = () => { close(); go(r); }; else c.onclick = () => { close(); openPanel(); };
    c.onmouseenter = () => clearTimeout(hide); c.onmouseleave = () => { hide = setTimeout(close, 5000); };
    stack.prepend(c); while (stack.children.length > 4) stack.lastChild.remove();
    requestAnimationFrame(() => c.classList.add('in')); hide = setTimeout(close, 9000);
    return c;
  }

  /* Bell dropdown */
  function openPanel() { panel.hidden = false; bell.setAttribute('aria-expanded', 'true'); drawPanel(); }
  function closePanel() { panel.hidden = true; bell.setAttribute('aria-expanded', 'false'); }
  async function drawPanel() {
    const esc = A().esc; const unread = rows.filter(r => !r.read_at);
    panel.innerHTML = `<div class="nt-head"><b>Notifications</b>${unread.length ? '<button class="nt-all">Mark all read</button>' : ''}</div>
      <div class="nt-list">${rows.length ? rows.map(r => `<button class="nt-item ${r.read_at ? '' : 'unread'}" data-id="${r.id}"><span class="nt-ic">${ICON[r.kind] || '🔔'}</span><span class="nt-tx"><b>${esc(clean(r))}</b>${r.body ? `<span>${esc(r.body)}</span>` : ''}<small>${ago(r.created_at)}</small></span></button>`).join('') : '<p class="nt-empty">No notifications yet. Homework, marks, points and class news will show up here.</p>'}</div>
      <div class="nt-foot" id="ntFoot"></div>`;
    const all = panel.querySelector('.nt-all'); if (all) all.onclick = () => { markRead(unread.map(r => r.id)); drawPanel(); };
    panel.querySelectorAll('.nt-item').forEach(b => b.onclick = () => { const r = rows.find(x => x.id === +b.dataset.id); closePanel(); go(r); });
    drawFoot(panel.querySelector('#ntFoot'));
  }
  async function drawFoot(el) {
    const st = await status();
    if (st === 'on') el.innerHTML = '<span>🔔 Alerts are on for this device</span><button class="nt-link" data-a="test">Send a test</button>';
    else if (st === 'ios') el.innerHTML = '<span>📲 On iPhone, add the app to your Home Screen to get alerts.</span><a class="nt-link" href="install.html">How</a>';
    else if (st === 'denied') el.innerHTML = '<span>Alerts are blocked. Allow notifications for this site in your browser settings.</span>';
    else if (st === 'unsupported') el.innerHTML = '<span>This browser cannot show alerts outside the app.</span>';
    else el.innerHTML = '<span>Get alerts even when the app is closed.</span><button class="btn sm" data-a="on">Turn on</button>';
    el.onclick = async e => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'on') { await enable(); drawFoot(el); } if (a.dataset.a === 'test') test(); };
  }

  /* Phone / desktop push */
  async function status() {
    if (iosNeedsInstall()) return 'ios';
    if (!supported()) return 'unsupported';
    if (Notification.permission === 'denied') return 'denied';
    if (Notification.permission !== 'granted') return 'off';
    try { const reg = await navigator.serviceWorker.getRegistration(); const s = reg && await reg.pushManager.getSubscription(); return s ? 'on' : 'off'; } catch (e) { return 'off'; }
  }
  const keyBytes = k => { const s = k.replace(/-/g, '+').replace(/_/g, '/'); const p = s + '='.repeat((4 - s.length % 4) % 4); return Uint8Array.from(atob(p), c => c.charCodeAt(0)); };
  async function publicKey() {
    let { data } = await A().sb.rpc('push_public_key');
    if (!data) { const r = await A().sb.functions.invoke('push-send', { body: { setup: true } }); data = r.data && r.data.publicKey; }
    return data;
  }
  async function save(sub) {
    const j = sub.toJSON(); if (!j.keys) return false;
    const row = { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 200) };
    const { error } = await A().sb.from('push_subs').upsert(row, { onConflict: 'endpoint' });
    return !error;
  }
  async function enable(quiet) {
    if (iosNeedsInstall()) { if (!quiet) A().toast('On iPhone, add the app to your Home Screen first, then turn on alerts.'); return false; }
    if (!supported()) { if (!quiet) A().toast('This browser cannot show notifications.'); return false; }
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (perm !== 'granted') { if (!quiet) A().toast(perm === 'denied' ? 'Notifications are blocked. Allow them in your browser settings.' : 'Notifications were not turned on.'); return false; }
    try {
      const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) { const k = await publicKey(); if (!k) throw new Error('no key'); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(k) }); }
      const ok = await save(sub); if (!quiet) A().toast(ok ? '🔔 Alerts are on for this device.' : 'Could not save. Please try again.');
      return ok;
    } catch (e) { if (!quiet) A().toast('Could not turn on alerts on this device.'); return false; }
  }
  async function disable() {
    try { const reg = await navigator.serviceWorker.getRegistration(); const s = reg && await reg.pushManager.getSubscription(); if (s) { await A().sb.from('push_subs').delete().eq('endpoint', s.endpoint); await s.unsubscribe(); } } catch (e) {}
    A().toast('Alerts are off for this device.');
  }
  async function test() {
    const r = await A().sb.functions.invoke('push-send', { body: { test: true } });
    A().toast(r.error ? 'Please wait a minute, then try again.' : 'Test sent. It should pop up in a few seconds.');
    setTimeout(load, 4000);
  }
  /* Keep this device's subscription saved (new login on the same phone, or the browser renewed it). */
  async function resync() { if (supported() && Notification.permission === 'granted') try { const reg = await navigator.serviceWorker.getRegistration(); const s = reg && await reg.pushManager.getSubscription(); if (s) await save(s); else await enable(true); } catch (e) {} }

  /* Friendly ask, once a week at most */
  async function maybeAsk() {
    const last = store.get('aga-nt-ask', 0); if (Date.now() - last < 7 * 86400000) return;
    const st = await status(); if (st !== 'off' && st !== 'ios') return;
    const c = popup({ id: 0, kind: 'test', title: st === 'ios' ? 'Get homework alerts on your iPhone' : 'Never miss homework', body: st === 'ios' ? 'Add the app to your Home Screen, then turn on alerts from the 🔔 bell.' : 'Turn on alerts to hear about new tasks, marks and classes, even when the app is closed.' }, true);
    const row = document.createElement('div'); row.className = 'nt-acts';
    row.innerHTML = st === 'ios' ? '<a class="btn sm" href="install.html">Show me how</a><button class="btn sm g" data-n>Not now</button>' : '<button class="btn sm" data-y>Turn on</button><button class="btn sm g" data-n>Not now</button>';
    c.querySelector('.nt-tx').appendChild(row); c.onclick = null; c.onmouseleave = null; c.classList.add('nt-ask');
    const close = () => { c.classList.add('out'); setTimeout(() => c.remove(), 260); };
    row.onclick = async e => { e.stopPropagation(); if (e.target.closest('[data-y]')) { close(); await enable(); } if (e.target.closest('[data-n]')) { store.set('aga-nt-ask', Date.now()); close(); } };
    c.querySelector('.nt-x').onclick = e => { e.stopPropagation(); store.set('aga-nt-ask', Date.now()); close(); };
  }

  /* Before logging out, stop alerts for this account on this device. */
  async function onLogout() { try { const reg = await navigator.serviceWorker.getRegistration(); const s = reg && await reg.pushManager.getSubscription(); if (s) { await A().sb.from('push_subs').delete().eq('endpoint', s.endpoint); await s.unsubscribe(); } } catch (e) {} }

  window.NOTIFY = { start, enable, disable, status, test, onLogout, popup };
})();
