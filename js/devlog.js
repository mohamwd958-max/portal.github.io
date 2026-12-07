/* Development log (admin only): free board of cells. Notes / To-dos, colours, drag or arrow to move, voice notes,
   live speech-to-text (browser engine), pasted/attached screenshots that can be resized, "In order" sorts by date.
   Uses the admin panel globals: $, esc, sb, getJ, write, token, SB_URL, SB_KEY. */
(function () {
  var COLORS = ['', '#fef3c7', '#d1fae5', '#dbeafe', '#fce7f3', '#ede9fe', '#fee2e2'];
  var S = { rows: [], order: false, rec: null, urls: {}, busy: false, msg: '' };

  function css() {
    if (document.getElementById('dlcss')) return;
    var s = document.createElement('style'); s.id = 'dlcss';
    s.textContent = '#dl{padding:14px;max-width:1100px;margin:0 auto}#dl .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}' +
      '#dl .bar button{height:38px;padding:0 14px;border-radius:12px;border:1px solid var(--gbd,#444);background:var(--gbg,rgba(255,255,255,.08));color:inherit;font:inherit;cursor:pointer}' +
      '#dl .bar .on{background:#34d399;color:#06281c;border-color:#34d399}#dl .grid{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}' +
      '#dl.ord .grid{flex-direction:column;align-items:stretch}#dl .c{width:380px;max-width:100%;box-sizing:border-box;border-radius:16px;padding:9px 12px;background:var(--gbg,rgba(255,255,255,.08));border:1px solid var(--gbd,#444);display:flex;flex-direction:column;gap:5px;color:inherit}' +
      '#dl.ord .c{width:100%}#dl .c.col{color:#1b1b1b}#dl .c.done textarea{text-decoration:line-through;opacity:.6}#dl .c textarea{width:100%;box-sizing:border-box;min-height:38px;height:38px;overflow:hidden;resize:none;border:0;background:transparent;color:inherit;font:inherit;outline:none}' +
      '#dl .h{display:flex;align-items:center;gap:6px;font-size:11px;opacity:.85;flex-wrap:wrap}#dl .h .sp{flex:1}#dl .h button{border:0;background:transparent;color:inherit;cursor:pointer;font-size:14px;padding:2px 5px}' +
      '#dl .sw{width:16px;height:16px;border-radius:50%;border:1px solid rgba(0,0,0,.3);padding:0!important;cursor:pointer}#dl .c img{max-width:100%;border-radius:10px;display:block}#dl audio{width:100%;height:36px}' +
      '#dl .c.drag{opacity:.4}#dl .rec{color:#ef4444;font-weight:700}#dl .live{border:1px solid #ef4444;border-radius:14px;padding:10px 12px;margin-bottom:14px;background:rgba(239,68,68,.08)}#dl .live .dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#ef4444;margin-inline-end:8px;animation:dlp 1s infinite}@keyframes dlp{50%{opacity:.25}}#dl .live .tx{margin-top:6px;font-size:14px;min-height:22px;white-space:pre-wrap}#dl .pal{display:flex;gap:6px;flex-wrap:wrap}';
    document.head.appendChild(s);
  }

  function ts(t) { try { return new Date(t).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function upPath(ext) { return 'u/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext; }

  async function upload(blob, ext) {
    var t = await token(), p = upPath(ext);
    var r = await fetch(SB_URL + '/storage/v1/object/devlog/' + p, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': (blob.type || 'application/octet-stream').split(';')[0], 'x-upsert': 'true' }, body: blob });
    if (!r.ok) throw new Error('upload ' + r.status);
    return p;
  }
  async function signed(path) {
    if (S.urls[path]) return S.urls[path];
    var t = await token(), r = await fetch(SB_URL + '/storage/v1/object/sign/devlog/' + path, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 3600 }) });
    if (!r.ok) return ''; var j = await r.json(); return (S.urls[path] = SB_URL + '/storage/v1' + j.signedURL);
  }

  async function load() {
    try { S.rows = await getJ('dev_log?select=*&order=pos.asc,id.asc'); S.msg = ''; } catch (e) { S.msg = '❌ ' + e.message; }
    paint();
  }
  async function add(kind, extra) {
    var pos = S.rows.length ? Math.max.apply(null, S.rows.map(function (r) { return r.pos; })) + 1 : 1;
    try { var r = await write('dev_log', 'POST', [Object.assign({ kind: kind, pos: pos }, extra || {})]); S.rows.push(r[0]); paint(); return r[0]; }
    catch (e) { S.msg = '❌ ' + e.message; paint(); }
  }
  function patch(id, o) {
    var r = S.rows.find(function (x) { return x.id === id; }); if (r) Object.assign(r, o);
    return write('dev_log?id=eq.' + id, 'PATCH', Object.assign({ updated_at: new Date().toISOString() }, o)).catch(function (e) { S.msg = '❌ ' + e.message; paint(); });
  }
  async function del(id) {
    if (!(await ask('تمسح الخلية دي؟', 'امسح'))) return;
    try { await sb('dev_log?id=eq.' + id, { method: 'DELETE' }); S.rows = S.rows.filter(function (x) { return x.id !== id; }); paint(); } catch (e) { S.msg = '❌ ' + e.message; paint(); }
  }
  /* in-page confirm (native confirm() hangs on some phones) */
  function ask(msg, yes) {
    return new Promise(function (res) {
      var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
      o.innerHTML = '<div dir="rtl" style="background:#1b1f2b;color:#ece8df;border-radius:18px;padding:18px;max-width:340px;width:100%;text-align:center"><p style="margin:0 0 14px">' + esc(msg) + '</p><div style="display:flex;gap:10px;justify-content:center"><button data-y style="height:40px;padding:0 18px;border:0;border-radius:12px;background:#34d399;color:#06281c;font:inherit;cursor:pointer">' + esc(yes || 'تمام') + '</button><button data-n style="height:40px;padding:0 18px;border:1px solid #555;border-radius:12px;background:transparent;color:inherit;font:inherit;cursor:pointer">لأ</button></div></div>';
      o.onclick = function (e) { var y = e.target.closest('[data-y]'), n = e.target.closest('[data-n]') || e.target === o; if (y || n) { o.remove(); res(!!y); } };
      document.body.appendChild(o);
    });
  }

  function cell(r) {
    var bg = r.color ? 'background:' + r.color + ';' : '';
    return '<div class="c' + (r.color ? ' col' : '') + (r.done ? ' done' : '') + '" draggable="true" data-id="' + r.id + '" style="' + bg + '">' +
      '<div class="h"><b>' + (r.kind === 'todo' ? '☐ To do' : 'ملاحظة') + '</b><span>' + ts(r.created_at) + '</span><span class="sp"></span>' +
      '<button data-a="mv" data-d="-1" title="يمين">◀</button><button data-a="mv" data-d="1" title="شمال">▶</button>' +
      (r.kind === 'todo' ? '<button data-a="done" title="خلصت">' + (r.done ? '✅' : '✔') + '</button>' : '') +
      '<button data-a="kind" title="غيّر النوع">⇄</button><button data-a="x" title="مسح">✕</button></div>' +
      '<textarea dir="auto" data-t placeholder="اكتب هنا…">' + esc(r.body) + '</textarea>' +
      (r.voice_path ? '<audio controls preload="none" data-v="' + esc(r.voice_path) + '"></audio>' : '') +
      (r.image_path ? '<img data-i="' + esc(r.image_path) + '" style="width:' + (r.img_w || 100) + '%" alt=""><input type="range" min="20" max="100" value="' + (r.img_w || 100) + '" data-a="w" aria-label="حجم الصورة">' : '') +
      '<div class="h"><button data-a="pal" title="لون">🎨</button>' + (S.pal === r.id ? '<span class="pal">' + COLORS.map(function (c) { return '<button class="sw" data-a="col" data-c="' + c + '" style="background:' + (c || '#888') + '" aria-label="لون"></button>'; }).join('') + '</span>' : '') + '</div></div>';
  }

  function fit(root) { (root || document).querySelectorAll('#dl textarea[data-t]').forEach(function (t) { t.style.height = '38px'; t.style.height = Math.min(Math.max(t.scrollHeight, 38), 600) + 'px'; }); }
  function paint() {
    var e = document.getElementById('dl_ui'); if (!e) return;
    var rows = S.rows.slice(); if (S.order) rows.sort(function (a, b) { return Date.parse(a.created_at) - Date.parse(b.created_at); });
    var scr = e.scrollTop;
    e.innerHTML = '<div id="dl" class="' + (S.order ? 'ord' : '') + '"><div class="bar">' +
      '<button data-a="new" data-k="note">+ خلية</button>' +
      '<button data-a="rec">🎙 سجّل</button>' +
      '<button data-a="img">📎 صورة</button><input type="file" accept="image/*" hidden data-file>' +
      '<button data-a="ord" class="' + (S.order ? 'on' : '') + '">In order</button>' +
      '</div>' + ''  +
      (S.msg ? '<p class="hint" role="status">' + esc(S.msg) + '</p>' : '') +
      '<p class="hint" style="margin:-6px 0 12px">الصق Screenshot بـ Ctrl+V في أي مكان، وهيسألك قبل ما يحطه.</p>' +
      '<div class="grid">' + (rows.map(cell).join('') || '<p class="hint">مفيش حاجة لسه. ابدأ بملاحظة.</p>') + '</div></div>';
    e.scrollTop = scr; fit(e);
    e.querySelectorAll('[data-v]').forEach(function (a) { signed(a.dataset.v).then(function (u) { if (u) a.src = u; }); });
    e.querySelectorAll('[data-i]').forEach(function (a) { signed(a.dataset.i).then(function (u) { if (u) a.src = u; }); });
  }

  /* ---- recording pop-up: top = recorder + wave, bottom = live transcription (editable) ---- */
  function recModal() {
    if (S.modal) return; S.modal = true;
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:14px';
    o.innerHTML = '<div dir="rtl" style="background:#1b1f2b;color:#ece8df;border-radius:20px;width:min(560px,100%);max-height:92vh;display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(255,255,255,.14)">' +
      '<div style="padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.1)"><div style="display:flex;align-items:center;gap:10px"><span data-dot style="width:11px;height:11px;border-radius:50%;background:#ef4444;animation:dlp 1s infinite"></span><b data-st>بيسجّل</b><span data-tm dir="ltr" style="opacity:.8">0:00</span><span style="flex:1"></span><button data-b="lang" style="height:30px;padding:0 10px;border-radius:9px;border:1px solid #555;background:transparent;color:inherit;cursor:pointer">' + (S.lang === 'en-US' ? 'EN' : 'ع') + '</button></div>' +
      '<canvas data-wv width="520" height="56" style="width:100%;height:56px;margin-top:10px;border-radius:10px;background:rgba(255,255,255,.05)"></canvas><audio data-au controls style="display:none;width:100%;height:38px;margin-top:10px"></audio>' +
      '<div style="display:flex;justify-content:center;margin-top:10px"><button data-b="stop" style="height:40px;padding:0 22px;border:0;border-radius:12px;background:#ef4444;color:#fff;font:inherit;cursor:pointer">⏹ وقّف</button></div></div>' +
      '<div style="padding:14px 16px;overflow:auto;flex:1"><div style="font-size:12px;opacity:.7;margin-bottom:6px">النص (تقدر تعدّله بعد ما توقّف)</div><textarea data-tx dir="auto" readonly placeholder="اتكلم… الكلام هيتكتب هنا" style="width:100%;box-sizing:border-box;min-height:70px;height:70px;resize:none;overflow:hidden;border:1px solid rgba(255,255,255,.15);border-radius:12px;background:rgba(255,255,255,.05);color:inherit;font:inherit;padding:10px;outline:none"></textarea></div>' +
      '<div data-act style="display:none;padding:12px 16px;border-top:1px solid rgba(255,255,255,.1);gap:8px;flex-wrap:wrap;justify-content:center"></div></div>';
    document.body.appendChild(o);
    var q = function (x) { return o.querySelector(x); }, tx = q('[data-tx]'), mr, st, sr, ch = [], text = '', tm, ac, raf, blob = null, stopped = false, mt = '';
    var fitT = function () { tx.style.height = '70px'; tx.style.height = Math.min(Math.max(tx.scrollHeight, 70), 380) + 'px'; };
    function close() { clearInterval(tm); cancelAnimationFrame(raf); try { if (st) st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } try { if (ac) ac.close(); } catch (e) { } if (sr) { sr.__off = 1; try { sr.stop(); } catch (e) { } } o.remove(); S.modal = false; }
    function startSR() {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { tx.placeholder = 'المتصفح ده مش بيدعم التفريغ النصي. هيتسجّل صوت بس، وتقدر تكتب النص بإيدك بعد التوقف.'; return; }
      sr = new SR(); sr.lang = S.lang || 'ar-EG'; sr.continuous = true; sr.interimResults = true;
      sr.onresult = function (e) { var fin = '', tmp = ''; for (var i = 0; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript + ' '; else tmp += e.results[i][0].transcript; } text = fin; tx.value = (fin + tmp).trim(); fitT(); };
      sr.onend = function () { if (!stopped && !sr.__off) { try { sr.start(); } catch (x) { } } };
      try { sr.start(); } catch (x) { }
    }
    function wave() {
      var cv = q('[data-wv]'), c = cv.getContext('2d'), an = ac.createAnalyser(), d; an.fftSize = 256; ac.createMediaStreamSource(st).connect(an); d = new Uint8Array(an.frequencyBinCount);
      (function draw() { if (stopped) return; raf = requestAnimationFrame(draw); an.getByteFrequencyData(d); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#34d399'; var n = 52, w = cv.width / n; for (var i = 0; i < n; i++) { var v = d[Math.floor(i * d.length / n / 1.6)] / 255, h = Math.max(3, v * cv.height); c.fillRect(i * w + 1, (cv.height - h) / 2, w - 3, h); } })();
    }
    (async function () {
      try {
        st = await navigator.mediaDevices.getUserMedia({ audio: true });
        ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].some(function (m) { if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) { mt = m; return true; } });
        mr = new MediaRecorder(st, mt ? { mimeType: mt } : undefined); mr.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
        mr.onstop = function () { blob = new Blob(ch, { type: mr.mimeType || mt || 'audio/webm' }); var a = q('[data-au]'); a.src = URL.createObjectURL(blob); a.style.display = 'block'; q('[data-wv]').style.display = 'none'; };
        try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); wave(); } catch (e) { }
        var t0 = Date.now(); tm = setInterval(function () { var d = Math.floor((Date.now() - t0) / 1000); q('[data-tm]').textContent = Math.floor(d / 60) + ':' + ('0' + d % 60).slice(-2); }, 500);
        mr.start(1000); startSR();
      } catch (e) { q('[data-st]').textContent = '❌ مفيش إذن للميكروفون'; q('[data-dot]').style.animation = 'none'; q('[data-b=stop]').style.display = 'none'; var ac2 = q('[data-act]'); ac2.style.display = 'flex'; ac2.innerHTML = '<button data-b="x" style="height:40px;padding:0 18px;border:1px solid #555;border-radius:12px;background:transparent;color:inherit;cursor:pointer">قفل</button>'; }
    })();
    function finish() {
      if (stopped) return; stopped = true; clearInterval(tm); cancelAnimationFrame(raf); q('[data-st]').textContent = 'اتوقّف'; q('[data-dot]').style.animation = 'none'; q('[data-b=stop]').style.display = 'none';
      if (sr) { sr.__off = 1; try { sr.stop(); } catch (e) { } }
      try { mr.stop(); } catch (e) { } try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { }
      setTimeout(function () { tx.readOnly = false; tx.placeholder = 'اكتب النص بإيدك لو التفريغ ما اشتغلش'; fitT(); }, 600);
      var bs = 'height:40px;padding:0 14px;border-radius:12px;border:1px solid #555;background:transparent;color:inherit;font:inherit;cursor:pointer', pr = 'height:40px;padding:0 14px;border-radius:12px;border:0;background:#34d399;color:#06281c;font:inherit;cursor:pointer';
      var ac2 = q('[data-act]'); ac2.style.display = 'flex';
      ac2.innerHTML = '<button data-b="both" style="' + pr + '">احفظ الاتنين</button><button data-b="aud" style="' + bs + '">الصوت بس</button><button data-b="txt" style="' + bs + '">النص بس</button><button data-b="copy" style="' + bs + '">نسخ النص</button><button data-b="x" style="' + bs + ';color:#f87171">امسح الاتنين</button>';
    }
    tx.addEventListener('input', fitT);
    o.addEventListener('click', async function (e) {
      var b = e.target.closest('[data-b]'); if (!b) return; var k = b.dataset.b;
      if (k === 'stop') finish();
      else if (k === 'lang') { S.lang = S.lang === 'en-US' ? 'ar-EG' : 'en-US'; b.textContent = S.lang === 'en-US' ? 'EN' : 'ع'; if (sr) { sr.__off = 1; try { sr.stop(); } catch (x) { } } if (!stopped) { text = ''; startSR(); } }
      else if (k === 'copy') { try { await navigator.clipboard.writeText(tx.value); b.textContent = 'اتنسخ ✓'; } catch (x) { tx.select(); document.execCommand('copy'); b.textContent = 'اتنسخ ✓'; } }
      else if (k === 'x') { if (!stopped && !(await ask('تقفل وتمسح التسجيل؟', 'امسح'))) return; stopped = true; close(); }
      else if (k === 'both' || k === 'aud' || k === 'txt') {
        b.disabled = true; var body = k === 'aud' ? '' : tx.value.trim(), vp = null;
        try { if (k !== 'txt') { if (!blob || !blob.size) throw new Error('التسجيل طلع فاضي'); vp = await upload(blob, /mp4/.test(blob.type) ? 'm4a' : 'webm'); } if (!body && !vp) throw new Error('مفيش حاجة تتحفظ'); await add('note', { voice_path: vp, body: body }); close(); }
        catch (er) { b.disabled = false; S.msg = '❌ ' + er.message; paint(); }
      }
    });
  }

  async function addImage(file) {
    try { S.msg = 'جاري رفع الصورة…'; paint(); var ext = (file.type.split('/')[1] || 'png').replace('jpeg', 'jpg'), p = await upload(file, ext); await add('note', { image_path: p, img_w: 100 }); S.msg = ''; }
    catch (e) { S.msg = '❌ ' + e.message; }
    paint();
  }

  var wired = false;
  function wire() {
    if (wired) return; wired = true;
    document.addEventListener('paste', async function (e) {
      if (!document.getElementById('dl_ui')) return;
      var it = Array.prototype.find.call((e.clipboardData && e.clipboardData.items) || [], function (x) { return x.type.indexOf('image') === 0; }); if (!it) return;
      var f = it.getAsFile(); e.preventDefault();
      if (await ask('لقيت صورة في الكليبورد. تلصقها هنا؟', 'الصق')) addImage(f);
    });
    document.addEventListener('click', async function (e) {
      var root = document.getElementById('dl_ui'); if (!root || !root.contains(e.target)) return;
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, c = b.closest('.c'), id = c ? +c.dataset.id : null;
      if (a === 'new') add(b.dataset.k);
      else if (a === 'rec') recModal();
      else if (a === 'img') root.querySelector('[data-file]').click();
      else if (a === 'ord') { S.order = !S.order; paint(); }
      else if (a === 'x') del(id);
      else if (a === 'done') { var r = S.rows.find(function (x) { return x.id === id; }); patch(id, { done: !r.done }); paint(); }
      else if (a === 'kind') { var r2 = S.rows.find(function (x) { return x.id === id; }); patch(id, { kind: r2.kind === 'todo' ? 'note' : 'todo' }); paint(); }
      else if (a === 'pal') { S.pal = S.pal === id ? null : id; paint(); }
      else if (a === 'lang') { S.lang = S.lang === 'en-US' ? 'ar-EG' : 'en-US'; paint(); }
      else if (a === 'col') { patch(id, { color: b.dataset.c || null }); S.pal = null; paint(); }
      else if (a === 'mv') {
        var i = S.rows.findIndex(function (x) { return x.id === id; }), j = i + (+b.dataset.d); if (j < 0 || j >= S.rows.length) return;
        var p1 = S.rows[i].pos, p2 = S.rows[j].pos; if (p1 === p2) p2 = p1 + (j > i ? 1 : -1);
        patch(S.rows[i].id, { pos: p2 }); patch(S.rows[j].id, { pos: p1 }); S.rows.sort(function (x, y) { return x.pos - y.pos || x.id - y.id; }); paint();
      }
    });
    document.addEventListener('change', function (e) {
      var root = document.getElementById('dl_ui'); if (!root || !root.contains(e.target)) return;
      if (e.target.matches('[data-file]')) { var f = e.target.files && e.target.files[0]; if (f) addImage(f); e.target.value = ''; }
    });
    document.addEventListener('input', function (e) {
      var root = document.getElementById('dl_ui'); if (!root || !root.contains(e.target)) return;
      var c = e.target.closest('.c'); if (!c) return; var id = +c.dataset.id;
      if (e.target.matches('[data-t]')) { var r = S.rows.find(function (x) { return x.id === id; }); if (r) r.body = e.target.value; e.target.style.height = '38px'; e.target.style.height = Math.min(e.target.scrollHeight, 600) + 'px'; clearTimeout(e.target._t); e.target._t = setTimeout(function () { patch(id, { body: e.target.value }); }, 600); }
      else if (e.target.matches('[data-a=w]')) { var im = c.querySelector('img'); if (im) im.style.width = e.target.value + '%'; clearTimeout(e.target._t); e.target._t = setTimeout(function () { patch(id, { img_w: +e.target.value }); }, 500); }
    });
    var dragId = null;
    document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('#dl .c'); if (!c) return; dragId = +c.dataset.id; c.classList.add('drag'); try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(dragId)); } catch (x) { } });
    document.addEventListener('dragend', function (e) { var c = e.target.closest && e.target.closest('#dl .c'); if (c) c.classList.remove('drag'); });
    document.addEventListener('dragover', function (e) { if (dragId != null && e.target.closest && e.target.closest('#dl .c')) e.preventDefault(); });
    document.addEventListener('drop', function (e) {
      var c = e.target.closest && e.target.closest('#dl .c'); if (!c || dragId == null || S.order) return; e.preventDefault();
      var to = +c.dataset.id; if (to === dragId) return;
      var arr = S.rows.filter(function (x) { return x.id !== dragId; }), d = S.rows.find(function (x) { return x.id === dragId; }), k = arr.findIndex(function (x) { return x.id === to; });
      arr.splice(k, 0, d); arr.forEach(function (x, n) { if (x.pos !== n + 1) { x.pos = n + 1; patch(x.id, { pos: n + 1 }); } }); S.rows = arr; dragId = null; paint();
    });
  }

  window.ThabitDevLog = { mount: function () { css(); wire(); paint(); load(); } };
})();
