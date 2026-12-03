/* Log in, sign up, forgot password and reset password pages. */
(() => {
const { sb, $, toast, showMsg, niceError, safeNext, header, footer, captcha, configured } = window.AGA;
const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const next = safeNext(params.get('next'));
const msg = $('#msg');
header(page, null); footer();
if (!configured) { showMsg(msg, 'err', 'This website is not connected to its database yet. The owner needs to fill in js/config.js (see README).'); $$('form').forEach(f => f.hidden = true); return; }
function $$(s) { return [...document.querySelectorAll(s)]; }
const cap = captcha($('#captcha'));
const busy = (form, on) => { const b = form.querySelector('button[type=submit]'); b.disabled = on; b.dataset.t = b.dataset.t || b.textContent; b.textContent = on ? 'Please wait...' : b.dataset.t; };
const strong = pw => pw.length >= 10 && /[a-z]/i.test(pw) && /[0-9]/.test(pw);

if (page === 'login') {
  if (params.get('verified')) showMsg(msg, 'ok', 'Email confirmed. You can log in now.');
  const goMfa = async () => {
    $('#loginForm').hidden = true; $('#mfaForm').hidden = false; $('#code').focus();
    $('#mfaForm').onsubmit = async e => { e.preventDefault(); const code = $('#code').value.trim(); if (!/^\d{6}$/.test(code)) return showMsg(msg, 'err', 'Enter the 6 digits from your app.');
      busy($('#mfaForm'), true);
      try { const { data: f } = await sb.auth.mfa.listFactors(); const factor = (f.totp || []).find(x => x.status === 'verified'); if (!factor) throw new Error('No factor');
        const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code }); if (error) throw error; location.replace(next); }
      catch (er) { busy($('#mfaForm'), false); showMsg(msg, 'err', 'That code did not work. Check your app and try again.'); } };
  };
  (async () => { const { data } = await sb.auth.getSession(); if (data.session) { if (await AGA.needsMfa()) goMfa(); else if (!params.get('mfa')) location.replace(next); } })();
  $('#loginForm').onsubmit = async e => {
    e.preventDefault(); const email = $('#email').value.trim(), password = $('#password').value;
    if (!email || !password) return showMsg(msg, 'err', 'Please enter your email and password.');
    busy(e.target, true);
    const { error } = await sb.auth.signInWithPassword({ email, password, options: { captchaToken: cap.token() } });
    if (error) { busy(e.target, false); cap.reset(); return showMsg(msg, 'err', niceError(error)); }
    if (await AGA.needsMfa()) return goMfa();
    location.replace(next);
  };
}

if (page === 'signup') {
  const invite = (params.get('invite') || '').toLowerCase();
  const box = $('#inviteBox'), form = $('#signupForm');
  const REASON = { missing: 'Sign-up is by invitation only. Please use the personal link your teacher sent you.', invalid: 'This invite link is not valid. Please check you copied the whole link, or ask your teacher for a new one.', used: 'This invite link has already been used. If that was you, just log in. Otherwise ask your teacher for a new link.', expired: 'This invite link has expired. Please ask your teacher for a new one.', revoked: 'This invite link was cancelled. Please ask your teacher for a new one.' };
  (async () => {
    let r = null; try { const { data, error } = await sb.rpc('check_invite', { t: invite || null }); if (!error) r = Array.isArray(data) ? data[0] : data; } catch (e) {}
    if (!r) { form.hidden = false; return; } // database not upgraded yet: fall back to open sign-up
    if (r.ok) { box.hidden = false; box.innerHTML = `<b>🎸 Welcome${r.name ? ', ' + AGA.esc(r.name) : ''}!</b> Your personal invite is ready${r.grade ? ' for ' + AGA.esc(AGA.gradeName(r.grade)) : ''}. This link works once, just for you.`; if (r.name && !$('#display').value) $('#display').value = r.name; if (r.email) { $('#email').value = r.email; $('#email').readOnly = true; } form.hidden = false; return; }
    if (!r.invite_only || r.open_bootstrap) { form.hidden = false; if (r.open_bootstrap) { box.hidden = false; box.innerHTML = '<b>Teacher setup:</b> no admin yet, so this first account can sign up without an invite. Make it admin straight after.'; } return; }
    box.hidden = false; box.classList.add('bad'); box.innerHTML = AGA.esc(REASON[r.reason] || REASON.invalid) + ' <a href="login.html">Log in</a>';
  })();
  $('#username').addEventListener('input', e => { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); });
  $('#password').addEventListener('input', e => { const ok = strong(e.target.value); $('#pwHint').textContent = ok ? 'Strong enough.' : 'At least 10 characters, with letters and numbers.'; $('#pwHint').style.color = ok ? 'var(--good)' : ''; });
  $('#signupForm').onsubmit = async e => {
    e.preventDefault();
    const display_name = $('#display').value.trim().replace(/[<>]/g, ''), username = $('#username').value.trim(), email = $('#email').value.trim(), password = $('#password').value;
    if (display_name.length < 2 || display_name.length > 30) return showMsg(msg, 'err', 'Your name should be 2 to 30 characters.');
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return showMsg(msg, 'err', 'Username: 3 to 20 small letters, numbers or _.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showMsg(msg, 'err', 'Please enter a valid email address.');
    if (!strong(password)) return showMsg(msg, 'err', 'Password needs at least 10 characters, with letters and numbers.');
    if (password !== $('#password2').value) return showMsg(msg, 'err', 'The two passwords do not match.');
    if (!$('#consent').checked) return showMsg(msg, 'err', 'Please tick the permission box.');
    busy(e.target, true);
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { username, display_name, invite }, emailRedirectTo: new URL('login.html?verified=1', location.href).href, captchaToken: cap.token() } });
    busy(e.target, false); cap.reset();
    if (error) return showMsg(msg, 'err', niceError(error));
    e.target.hidden = true;
    if (data.session) { location.replace('app.html'); return; }
    showMsg(msg, 'ok', 'Account created! We have sent a confirmation link to ' + email + '. Open it to finish signing up (check your spam folder too).');
  };
}

if (page === 'forgot') {
  $('#forgotForm').onsubmit = async e => {
    e.preventDefault(); const email = $('#email').value.trim(); if (!email) return showMsg(msg, 'err', 'Please enter your email.');
    busy(e.target, true);
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: new URL('reset.html', location.href).href, captchaToken: cap.token() });
    busy(e.target, false); cap.reset();
    if (error && /rate|captcha/i.test(error.message)) return showMsg(msg, 'err', niceError(error));
    e.target.hidden = true; showMsg(msg, 'ok', 'If an account uses that email, a reset link is on its way. It works once and expires after a short time.');
  };
}

if (page === 'reset') {
  let ready = false;
  sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY' || ev === 'SIGNED_IN') ready = true; });
  const th = params.get('t');
  if (th && /^[a-f0-9]{20,200}$/i.test(th)) {
    // Link from the teacher: only use the one-time code when the student taps the button.
    const form = $('#resetForm'); form.hidden = true;
    const go = document.createElement('div'); go.innerHTML = '<p>Your teacher sent you this link to set a new password.</p><button class="btn full" type="submit" id="rsGo">Continue</button>'; form.before(go);
    $('#rsGo').onclick = async () => { busy(go, true); const { error } = await sb.auth.verifyOtp({ token_hash: th, type: 'recovery' }); busy(go, false);
      history.replaceState(null, '', location.pathname);
      if (error) return showMsg(msg, 'err', 'This link has already been used or has expired. Please ask your teacher for a new one.');
      ready = true; go.remove(); form.hidden = false; $('#password').focus(); };
  } else setTimeout(async () => { const { data } = await sb.auth.getSession(); if (data.session) ready = true; if (!ready) showMsg(msg, 'err', 'This reset link is invalid or has expired. Please request a new one from the "Forgot password" page.'); }, 1200);
  $('#resetForm').onsubmit = async e => {
    e.preventDefault(); const password = $('#password').value;
    if (!strong(password)) return showMsg(msg, 'err', 'Password needs at least 10 characters, with letters and numbers.');
    if (password !== $('#password2').value) return showMsg(msg, 'err', 'The two passwords do not match.');
    busy(e.target, true); const { error } = await sb.auth.updateUser({ password }); busy(e.target, false);
    if (error) return showMsg(msg, 'err', niceError(error));
    e.target.hidden = true; showMsg(msg, 'ok', 'Password changed. Taking you to your lessons...'); setTimeout(() => location.replace('app.html'), 1500);
  };
}
})();
