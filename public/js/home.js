/* Landing page */
(async () => {
const { $, esc, header, footer, configured, settings, session, profile, announcement } = window.AGA;
let p = null;
if (configured) { try { const s = await session(); if (s) p = await profile(); } catch (e) {} }
header('home', p); footer();
if (p) { $('#heroBtns').innerHTML = `<a class="btn" href="app.html" style="text-decoration:none;font-size:19px;padding:14px 26px">Continue learning, ${esc(p.display_name)}</a>`; }
if (!(window.APP && APP.installed())) $('#heroBtns').insertAdjacentHTML('beforeend', '<a class="btn g" href="install.html" style="text-decoration:none;font-size:19px;padding:14px 26px">📲 Get the app</a>');
if (!configured) { $('#setup').innerHTML = '<div class="msg info">Setup needed: fill in <b>js/config.js</b> with your Supabase project details to switch on log in and sign up. See the README.</div>'; return; }
try { const s = await settings(); if (typeof s.welcome === 'string' && s.welcome.trim()) $('#welcome').textContent = s.welcome; await announcement(); } catch (e) {}
})();
