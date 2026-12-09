/* "Get the app" page: picks the right steps for this device and shows a one-tap Install button when the browser offers one. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ua = navigator.userAgent; const ios = window.APP ? APP.ios() : /iphone|ipad|ipod/i.test(ua); const android = /android/i.test(ua);
  const show = os => { $$('.inst-tabs .chip').forEach(b => b.classList.toggle('on', b.dataset.os === os)); $$('.inst-os').forEach(s => s.hidden = s.dataset.os !== os); };
  $$('.inst-tabs .chip').forEach(b => b.onclick = () => show(b.dataset.os));
  show(ios ? 'ios' : android ? 'android' : 'pc');
  const box = $('#instNow');
  const draw = () => {
    if (window.APP && APP.installed()) { box.hidden = false; box.innerHTML = '<p style="margin:0">✅ <b>You are using the app.</b> You can open it any time from your Home Screen.</p>'; return; }
    if (window.APP && APP.canPrompt()) { box.hidden = false; box.innerHTML = '<div class="row" style="justify-content:space-between;align-items:center"><p style="margin:0"><b>Your device can install the app in one tap.</b></p><button class="btn" type="button" id="instGo">📲 Install the app</button></div>';
      $('#instGo').onclick = async () => { const r = await APP.prompt(); if (r === 'accepted') { box.innerHTML = '<p style="margin:0">🎉 <b>Installed!</b> Look for the Guitar Academy icon on your Home Screen.</p>'; } else draw(); }; return; }
    if (ios) { box.hidden = false; box.innerHTML = '<p style="margin:0">📱 On iPhone and iPad, follow the <b>Share → Add to Home Screen</b> steps below.</p>'; return; }
    box.hidden = true; };
  draw(); if (window.APP) APP.onChange(draw); setTimeout(draw, 1500);
})();
