/* Homework: students upload a video, audio, PDF, photo or Word file (or share a link for very big files). The teacher opens it and marks it. */
(async () => {
const { sb, $, $$, esc, fmtDT, header, footer, announcement, requireUser, toast, niceError } = window.AGA;
const p = await requireUser();
header('homework', p); await announcement(); footer();
if (window.AGA_CHAT) AGA_CHAT.mount(p);
const main = $('#main'); const T = esc(AGA.C.TEACHER_NAME || 'your teacher');
const LIMIT = 50 * 1024 * 1024;   // Supabase free plan: 50 MB per file (raise it on the Pro plan, see README)
const OK_EXT = /\.(mp4|mov|m4v|webm|3gp|mkv|mp3|wav|m4a|aac|ogg|flac|pdf|png|jpe?g|heic|heif|webp|docx?)$/i;
const TYPES = { mp4: 'video/mp4', mov: 'video/quicktime', m4v: 'video/x-m4v', webm: 'video/webm', '3gp': 'video/3gpp', mkv: 'video/x-matroska', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', flac: 'audio/flac', pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', heic: 'image/heic', heif: 'image/heif', webp: 'image/webp', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
/* Emoji for each kind of file */
const iconOf = (m, name) => { m = m || ''; name = name || ''; return /^audio/.test(m) ? '🎧' : /^video/.test(m) ? '🎬' : /pdf/.test(m) || /\.pdf$/i.test(name) ? '📄' : /^image/.test(m) ? '🖼️' : /word|msword/.test(m) || /\.docx?$/i.test(name) ? '📝' : '📁'; };
const mb = n => n >= 1073741824 ? (n / 1073741824).toFixed(2) + ' GB' : (n / 1048576).toFixed(1) + ' MB';
const canShrink = () => !!(HTMLCanvasElement.prototype.captureStream && window.MediaRecorder);

main.innerHTML = `<div class="hw-head"><div><h1>Homework</h1><p class="lead">Record yourself playing, then send it to ${T}. Videos, audio, PDFs, photos and Word documents all work.</p></div></div>
<div class="hw-grid"><section class="card w hw-up">
 <div class="seg" role="tablist"><button type="button" class="on" data-m="file">📁 Upload a file</button><button type="button" data-m="link">🔗 Share a link</button></div>
 <label class="hw-lbl">What is it?<input id="hwT" maxlength="120" placeholder="For example: Grade 1 piece, week 3"></label>
 <div data-p="file"><label class="hw-drop" id="hwDrop" tabindex="0"><input type="file" id="hwF" accept="video/*,audio/*,image/png,image/jpeg,image/heic,image/webp,application/pdf,.mp3,.wav,.m4a,.mp4,.mov,.m4v,.webm,.aac,.ogg,.flac,.pdf,.png,.jpg,.jpeg,.heic,.webp,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden>
   <span class="ic">⬆️</span><b>Tap to choose a file</b><small>or drag it here · Video (MP4, MOV), audio (MP3, WAV, M4A), PDF, photo (JPG, PNG) or Word (DOC, DOCX) · up to ${mb(LIMIT)}</small></label>
  <div id="hwFile" class="hw-file" hidden></div></div>
 <div data-p="link" hidden><label class="hw-lbl">Link to your video<input id="hwU" type="url" maxlength="600" placeholder="https://drive.google.com/... or https://youtu.be/..."></label>
  <details class="hw-how"><summary>How to share a big video</summary><ol><li><b>Google Drive:</b> upload it, tap ⋮ → Share → General access → "Anyone with the link" → Copy link.</li><li><b>YouTube:</b> upload as <b>Unlisted</b> (not Public), then Share → Copy link.</li><li><b>OneDrive / Dropbox / iCloud:</b> Share → Copy link that anyone can view.</li></ol><p class="note">Use this for files bigger than ${mb(LIMIT)}. Only ${T} sees the link here.</p></details></div>
 <label class="hw-lbl">Message for ${T} (optional)<textarea id="hwN" rows="2" maxlength="1000" placeholder="Anything you want help with?"></textarea></label>
 <div class="hw-prog" id="hwProg" hidden><div class="pbar"><i id="hwBar"></i></div><span id="hwPct"></span><button class="btn sm g" type="button" id="hwCancel">Cancel</button></div>
 <button class="btn hw-send" type="button" id="hwSend" disabled>📤 Send to ${T}</button><p class="note" id="hwMsg"></p></section>
 <aside class="card hw-tips"><h3>Tips for a great recording</h3><ul><li>🎯 Film so <b>both your hands</b> and the guitar neck are in view.</li><li>🔇 Find a quiet room and turn off fans or the TV.</li><li>📱 Phone landscape (sideways) works best.</li><li>🎚️ Tune up first!</li><li>⏱️ Short is fine: one or two run-throughs.</li></ul><p class="note">Big phone videos? Pick a lower quality in the camera settings (for example 720p), or use "Share a link".</p></aside></div>
<h2 class="sec">My homework</h2><div id="hwList"><div class="skel" style="height:120px"></div></div>`;

let mode = 'file', file = null, xhr = null, sending = false;
const ready = () => { const t = $('#hwT').value.trim(); $('#hwSend').disabled = sending || !t || (mode === 'file' ? !file : !/^https:\/\/\S+\.\S+/.test($('#hwU').value.trim())); };
main.querySelector('.seg').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; $$('.seg button').forEach(x => x.classList.toggle('on', x === b)); $$('[data-p]').forEach(x => x.hidden = x.dataset.p !== mode); ready(); };
['hwT', 'hwU'].forEach(id => $('#' + id).addEventListener('input', ready));
const typeOf = f => f.type || TYPES[(f.name.split('.').pop() || '').toLowerCase()] || '';
function pick(f) { file = null; const box = $('#hwFile'); box.hidden = false; $('#hwMsg').textContent = '';
  if (!f) { box.hidden = true; return ready(); }
  const ty = typeOf(f); if (!(OK_EXT.test(f.name) || /^(video|audio|image)\//.test(ty) || /pdf|word/.test(ty))) { box.innerHTML = `<p class="msg err">That file type isn't supported. Please choose a video, audio file, PDF, photo (JPG or PNG) or Word document.</p>`; return ready(); }
  const isV = ty.startsWith('video') || /\.(mp4|mov|m4v|webm|3gp|mkv)$/i.test(f.name);
  if (f.size <= LIMIT) { file = f; box.innerHTML = `<div class="hw-pick"><span>${iconOf(ty, f.name)}</span><div><b>${esc(f.name)}</b><small>${mb(f.size)} · ready to send</small></div><button class="btn sm g" type="button" id="hwX">Change</button></div>`; }
  else { box.innerHTML = `<div class="hw-pick big"><span>⚠️</span><div><b>${esc(f.name)}</b><small>${mb(f.size)} is bigger than the ${mb(LIMIT)} limit.</small></div></div>
    <div class="hw-opts">${isV && canShrink() ? `<button class="btn" type="button" id="hwShrink">🗜️ Make it smaller and send</button><p class="note">This plays the video once in the background and saves a smaller copy (takes about as long as the video). Keep this page open.</p>` : ''}
    <button class="btn g" type="button" id="hwToLink">🔗 Share a link instead</button></div>`;
    const sh = $('#hwShrink'); if (sh) sh.onclick = () => shrink(f); $('#hwToLink').onclick = () => main.querySelector('[data-m="link"]').click(); }
  const x = $('#hwX'); if (x) x.onclick = () => $('#hwF').click(); if (!$('#hwT').value.trim()) $('#hwT').value = f.name.replace(/\.[^.]+$/, '').slice(0, 120); ready(); }
$('#hwF').onchange = e => pick(e.target.files[0]);
const drop = $('#hwDrop'); drop.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#hwF').click(); } };
['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); if (ev === 'drop' && e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]); }));

/* make a big video smaller: replay it into a recorder at 640px wide and about 1.2 Mbps */
async function shrink(f) { const box = $('#hwFile'); const v = document.createElement('video'); v.muted = false; v.playsInline = true; v.src = URL.createObjectURL(f);
  await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('This video could not be opened here. Please share a link instead.')); }).catch(e => { box.insertAdjacentHTML('beforeend', `<p class="msg err">${esc(e.message)}</p>`); throw e; });
  const dur = v.duration; const est = dur * 1.35e6 / 8; if (est > LIMIT * .95) { box.insertAdjacentHTML('beforeend', `<p class="msg err">This video is ${Math.round(dur / 60)} minutes long, so even a small copy would be too big. Please share a link instead.</p>`); return; }
  const cv = document.createElement('canvas'); const sc = Math.min(1, 640 / (v.videoWidth || 640)); cv.width = Math.round((v.videoWidth || 640) * sc / 2) * 2; cv.height = Math.round((v.videoHeight || 360) * sc / 2) * 2; const cx = cv.getContext('2d');
  const vs = cv.captureStream(25); const actx = new (window.AudioContext || window.webkitAudioContext)(); try { const an = actx.createMediaElementSource(v); const dst = actx.createMediaStreamDestination(); an.connect(dst); dst.stream.getAudioTracks().forEach(t => vs.addTrack(t)); } catch (e) {} // sound goes into the copy, not out of the speakers
  const mt = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)) || ''; const rec = new MediaRecorder(vs, { mimeType: mt, videoBitsPerSecond: 1.1e6, audioBitsPerSecond: 96000 }); const parts = [];
  rec.ondataavailable = e => e.data.size && parts.push(e.data); sending = true; ready(); $('#hwProg').hidden = false; $('#hwCancel').hidden = true;
  const draw = () => { if (v.paused || v.ended) return; cx.drawImage(v, 0, 0, cv.width, cv.height); $('#hwBar').style.width = (v.currentTime / dur * 100) + '%'; $('#hwPct').textContent = `Making it smaller... ${Math.round(v.currentTime / dur * 100)}%`; requestAnimationFrame(draw); };
  rec.start(1000); await v.play(); draw(); await new Promise(r => v.onended = r); rec.stop(); await new Promise(r => rec.onstop = r); try { actx.close(); } catch (e) {}
  const out = new File(parts, f.name.replace(/\.[^.]+$/, '') + '-small.' + (mt.includes('mp4') ? 'mp4' : 'webm'), { type: mt.split(';')[0] || 'video/webm' }); sending = false; $('#hwProg').hidden = true; $('#hwCancel').hidden = false;
  if (out.size > LIMIT) { box.insertAdjacentHTML('beforeend', '<p class="msg err">Still too big. Please share a link instead.</p>'); return; }
  pick(out); toast(`Smaller copy ready: ${mb(out.size)} ✔`); }

/* upload with a progress bar (straight to the private Storage bucket, inside your own folder) */
function upload(path, f) { return new Promise(async (res, rej) => { const { data: { session } } = await sb.auth.getSession(); if (!session) return rej(new Error('Please log in again.'));
  xhr = new XMLHttpRequest(); xhr.open('POST', `${AGA.C.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/homework/${path}`); xhr.setRequestHeader('Authorization', 'Bearer ' + session.access_token); xhr.setRequestHeader('apikey', AGA.C.SUPABASE_ANON_KEY); xhr.setRequestHeader('x-upsert', 'false'); xhr.setRequestHeader('Content-Type', typeOf(f) || 'application/octet-stream'); xhr.setRequestHeader('cache-control', '3600');
  xhr.upload.onprogress = e => { if (e.lengthComputable) { const pc = e.loaded / e.total * 100; $('#hwBar').style.width = pc + '%'; $('#hwPct').textContent = `Uploading ${Math.round(pc)}% (${mb(e.loaded)} of ${mb(e.total)})`; } };
  xhr.onload = () => { const ok = xhr.status >= 200 && xhr.status < 300; let m = ''; try { m = JSON.parse(xhr.responseText).message || ''; } catch (e) {} xhr = null; ok ? res() : rej(new Error(/size|large|exceed/i.test(m) ? `That file is too big (limit ${mb(LIMIT)}). Please share a link instead.` : /mime|type/i.test(m) ? 'That file type is not allowed. Use MP4, MOV, MP3, WAV or M4A.' : m || 'Upload failed. Please try again.')); };
  xhr.onerror = () => { xhr = null; rej(new Error('The connection dropped. Check your internet and try again.')); }; xhr.onabort = () => { xhr = null; rej(new Error('Upload cancelled.')); }; xhr.send(f); }); }
$('#hwCancel').onclick = () => xhr && xhr.abort();
$('#hwSend').onclick = async () => { const title = $('#hwT').value.trim().slice(0, 120), note = $('#hwN').value.trim().slice(0, 1000); sending = true; ready(); $('#hwMsg').textContent = '';
  try { if (mode === 'link') { const url = $('#hwU').value.trim(); if (!/^https:\/\//.test(url)) throw new Error('Links must start with https://');
      const { error } = await sb.from('homework').insert({ user_id: p.id, title, note, kind: 'link', url }); if (error) throw error; }
    else { const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5); const path = `${p.id}/${crypto.randomUUID()}.${ext}`;
      $('#hwProg').hidden = false; $('#hwBar').style.width = '0'; await upload(path, file);
      const { error } = await sb.from('homework').insert({ user_id: p.id, title, note, kind: 'file', path, mime: typeOf(file), bytes: file.size });
      if (error) { await sb.storage.from('homework').remove([path]); throw error; } }
    if (taskId) { try { await sb.from('results').insert({ kind: 'assignment', ref: 'a:' + taskId, score: 1, max_score: 1 }); } catch (e) {} taskId = null; const tb = $('#hwTask'); if (tb) tb.remove(); }
    toast('Sent to ' + (AGA.C.TEACHER_NAME || 'your teacher') + ' ✔'); file = null; $('#hwF').value = ''; $('#hwFile').hidden = true; $('#hwT').value = ''; $('#hwU').value = ''; $('#hwN').value = ''; list(); }
  catch (e) { $('#hwMsg').innerHTML = `<span class="msg err">${esc(e.message ? e.message : niceError(e))}</span>`; }
  finally { sending = false; $('#hwProg').hidden = true; ready(); } };

/* my homework */
async function list() { const { data, error } = await sb.from('homework').select('id,title,note,kind,path,url,mime,bytes,teacher_note,mark,marked_at,created_at').order('created_at', { ascending: false }).limit(100);
  const L = $('#hwList'); if (error) { L.innerHTML = `<p class="msg err">${esc(niceError(error))}</p>`; return; }
  if (!data.length) { L.innerHTML = `<div class="empty"><div class="ic">🎬</div><b>No homework sent yet</b>Your videos and recordings will appear here with ${T}'s feedback.</div>`; return; }
  L.innerHTML = `<div class="hw-list">${data.map(h => `<div class="card hw-item" data-id="${h.id}"><div class="hw-row"><span class="hw-ic">${h.kind === 'link' ? '🔗' : iconOf(h.mime, h.path)}</span><div class="hw-meta"><b>${esc(h.title)}</b><small>${esc(fmtDT(h.created_at))}${h.bytes ? ' · ' + mb(h.bytes) : ''}</small></div>
    ${h.mark != null ? `<span class="hw-mark">${+h.mark}<small>/10</small></span>` : '<span class="tag">Waiting for teacher</span>'}</div>
    ${h.note ? `<p class="note">You wrote: ${esc(h.note)}</p>` : ''}${h.teacher_note ? `<div class="hw-fb"><b>💬 ${T}:</b> ${esc(h.teacher_note)}</div>` : ''}
    <div class="row"><button class="btn sm g" type="button" data-open>${h.kind === 'link' ? 'Open link ↗' : /^(audio|video)/.test(h.mime || '') ? '▶ Play' : 'Open'}</button>${h.mark == null ? '<button class="btn sm g" type="button" data-del>Delete</button>' : ''}</div><div data-media></div></div>`).join('')}</div>`;
  L.onclick = async e => { const card = e.target.closest('[data-id]'); if (!card) return; const h = data.find(x => x.id === card.dataset.id);
    if (e.target.closest('[data-open]')) { if (h.kind === 'link') return window.open(h.url, '_blank', 'noopener'); const { data: s, error } = await sb.storage.from('homework').createSignedUrl(h.path, 3600); if (error) return toast(niceError(error));
      card.querySelector('[data-media]').innerHTML = /^audio/.test(h.mime || '') ? `<audio controls src="${esc(s.signedUrl)}" style="width:100%"></audio>` : /^video/.test(h.mime || '') ? `<video controls playsinline src="${esc(s.signedUrl)}" class="hw-video"></video>` : /^image\/(png|jpeg|webp)/.test(h.mime || '') ? `<img src="${esc(s.signedUrl)}" alt="${esc(h.title)}" class="hw-img">` : `<a class="btn sm" href="${esc(s.signedUrl)}" target="_blank" rel="noopener">Open ${/pdf/.test(h.mime || '') ? 'PDF' : 'file'} ↗</a>`; }
    if (e.target.closest('[data-del]')) { if (!await confirmBox('Delete this homework? Your teacher will not see it any more.')) return; if (h.path) await sb.storage.from('homework').remove([h.path]); const { error } = await sb.from('homework').delete().eq('id', h.id); error ? toast(niceError(error)) : (toast('Deleted'), list()); } }; }
list();
/* Opened from a homework task ("Send my homework"): fill in the title and tick the task off when it is sent. */
let taskId = null;
(async () => { const id = +(new URLSearchParams(location.search).get('task') || 0); if (!id) return;
  const { data } = await sb.from('assignments').select('id,title,note').eq('id', id).maybeSingle(); if (!data) return; taskId = data.id;
  if (!$('#hwT').value) $('#hwT').value = data.title.slice(0, 120);
  $('#hwT').closest('label').insertAdjacentHTML('beforebegin', `<p class="msg info" id="hwTask">📋 Homework task: <b>${esc(data.title)}</b>${data.note ? '<br>' + esc(data.note) : ''}</p>`); })();

})();