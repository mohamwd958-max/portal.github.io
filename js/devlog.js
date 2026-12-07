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
      (DR.length ? '<div class="bar" style="margin-top:-4px">' + DR.map(function (d) { return '<button data-a="dr" data-did="' + d.id + '" style="' + (d.rec ? 'border-color:#ef4444;color:#ef4444' : '') + '">' + (d.rec ? '● بيسجّل' : '📝 مسودة') + (d.text ? ' · ' + esc(d.text.slice(0, 18)) : '') + '</button>'; }).join('') + '</div>' : '') + '<div class="grid">' + (rows.map(cell).join('') || '<p class="hint">مفيش حاجة لسه. ابدأ بملاحظة.</p>') + '</div></div>';
    e.scrollTop = scr; fit(e);
    e.querySelectorAll('[data-v]').forEach(function (a) { signed(a.dataset.v).then(function (u) { if (u) a.src = u; }); });
    e.querySelectorAll('[data-i]').forEach(function (a) { signed(a.dataset.i).then(function (u) { if (u) a.src = u; }); });
  }

  /* ---- recording: pop-up (top = recorder + wave, bottom = live transcription). Click outside = it goes down as a draft tab. Leaving the page keeps drafts. ---- */
  var DR = []; S.drafts = DR;
  function saveDrafts() { try { localStorage.setItem('thDlDrafts', JSON.stringify(DR.filter(function (d) { return d.text; }).map(function (d) { return { id: d.id, text: d.text }; }))); } catch (e) { } }
  try { (JSON.parse(localStorage.getItem('thDlDrafts') || '[]') || []).forEach(function (x) { DR.push({ id: x.id, text: x.text, blob: null, rec: false }); }); } catch (e) { }
  var ENG = null;   /* the one live recorder */

  function stopEngine(d) {
    if (!ENG || ENG.d !== d) return; var E = ENG; E.stopped = true; clearInterval(E.tm); cancelAnimationFrame(E.raf);
    if (E.sr) { E.sr.__off = 1; try { E.sr.stop(); } catch (e) { } }
    try { E.mr.stop(); } catch (e) { } try { E.st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } try { E.ac.close(); } catch (e) { }
    d.rec = false; ENG = null; saveDrafts(); if (!E.mr || E.dropped) { if (d.ui) d.ui.done(); paint(); }
  }
  function startEngine(d) {
    var E = ENG = { d: d, stopped: false, ch: [], t0: Date.now() }; d.rec = true; d.text = ''; d.blob = null; d.err = '';
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    function say(m) { d.err = m; if (d.ui) d.ui.err(m); }
    /* 1) the speech recogniser FIRST (the same way the home search bar does it): on phones two things fighting for the mic would silence it */
    if (SR) {
      var sr = E.sr = new SR(); sr.lang = 'ar-EG'; sr.continuous = true; sr.interimResults = true; var fails = 0, t1 = Date.now();
      sr.onresult = function (e) { var fin = '', tmp = ''; for (var i = 0; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript + ' '; else tmp += e.results[i][0].transcript; } fails = 0; say(''); d.text = (E.base + fin + tmp).replace(/\s+$/, ''); if (d.ui) d.ui.text(d.text); };
      sr.onerror = function (e) { if (E.micAt && Date.now() - E.micAt < 4000 && (e.error === 'aborted' || e.error === 'audio-capture' || e.error === 'not-allowed')) { E.clash = 1; } if (e.error === 'no-speech') return say('مسمعتش صوت. اتكلم أقرب للميكروفون.'); if (e.error === 'aborted') return; say(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'التفريغ مش مسموح (إذن الميكروفون/خدمة الكلام).' : e.error === 'network' ? 'التفريغ محتاج نت.' : 'مشكلة في التفريغ (' + e.error + ')'); };
      sr.onend = function () { if (E.stopped || sr.__off) return; if (E.micAt && !E.dropped && (E.clash || Date.now() - E.micAt < 2500)) { dropAudio(); return; } fails = Date.now() - t1 < 1500 ? fails + 1 : 0; if (fails > 3) return say('التفريغ وقف. دوس وقّف وجرّب تاني.'); setTimeout(function () { if (!E.stopped) { t1 = Date.now(); try { sr.start(); } catch (x) { } } }, 250); };
      E.base = ''; try { sr.start(); } catch (x) { }
    } else say('المتصفح ده مش بيدعم التفريغ النصي (جرّب Chrome أو Safari). هيتسجّل صوت بس.');
    /* the device cannot give the mic to both: keep the transcript (the priority), drop the audio and say so */
    function dropAudio() {
      E.dropped = true; try { E.mr.onstop = null; E.mr.stop(); } catch (e) { } try { E.st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } try { E.ac.close(); } catch (e) { } cancelAnimationFrame(E.raf); E.mr = null;
      d.noAudio = 1; say('الجهاز ده مش بيسمح بالتسجيل والتفريغ مع بعض، فاتفرّغ النص بس (من غير صوت).'); if (d.ui) d.ui.cv = null;
      if (E.sr) { try { E.sr.start(); } catch (x) { setTimeout(function () { try { E.sr.start(); } catch (y) { } }, 400); } }
    }
    setTimeout(function () { if (!E.stopped && !d.text && !d.err && E.sr) say('لسه ما سمعتش كلام… اتكلم، ولو فضل كده يبقى التفريغ مش شغال على الجهاز ده.'); }, 7000);
    /* 2) then the audio recording */
    setTimeout(async function () {
      if (E.stopped) return;
      try {
        var st = E.st = await navigator.mediaDevices.getUserMedia({ audio: true }), mt = '';
        ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].some(function (m) { if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) { mt = m; return true; } });
        var mr = E.mr = new MediaRecorder(st, mt ? { mimeType: mt } : undefined); mr.ondataavailable = function (e) { if (e.data && e.data.size) E.ch.push(e.data); };
        mr.onstop = function () { d.blob = new Blob(E.ch, { type: mr.mimeType || mt || 'audio/webm' }); if (d.ui) d.ui.done(); paint(); };
        if (E.stopped) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
        E.micAt = Date.now(); mr.start(1000);
        try { var ac = E.ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); var an = ac.createAnalyser(); an.fftSize = 256; ac.createMediaStreamSource(st).connect(an); var dd = new Uint8Array(an.frequencyBinCount);
          (function draw() { if (E.stopped) return; E.raf = requestAnimationFrame(draw); var cv = d.ui && d.ui.cv; if (!cv) return; an.getByteFrequencyData(dd); var c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#34d399'; var n = 52, w = cv.width / n; for (var i = 0; i < n; i++) { var v = dd[Math.floor(i * dd.length / n / 1.6)] / 255, h = Math.max(3, v * cv.height); c.fillRect(i * w + 1, (cv.height - h) / 2, w - 3, h); } })(); } catch (e) { }
      } catch (e) { say('مفيش إذن للميكروفون: ' + e.message); }
    }, 350);
    E.tm = setInterval(function () { if (d.ui) d.ui.time(Math.floor((Date.now() - E.t0) / 1000)); }, 500);
  }

  function openDraft(d) {
    if (d.ui) { d.ui.el.style.display = 'flex'; return; }
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:14px';
    o.innerHTML = '<div data-box dir="rtl" style="background:#1b1f2b;color:#ece8df;border-radius:20px;width:min(560px,100%);max-height:92vh;display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(255,255,255,.14)">' +
      '<div style="padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.1)"><div style="display:flex;align-items:center;gap:10px"><span data-dot style="width:11px;height:11px;border-radius:50%;background:#ef4444;animation:dlp 1s infinite"></span><b data-st>بيسجّل</b><span data-tm dir="ltr" style="opacity:.8">0:00</span><span style="flex:1"></span><span style="font-size:11px;opacity:.6">دوس بره = ينزل تحت كمسودة</span></div>' +
      '<canvas data-wv width="520" height="56" style="width:100%;height:56px;margin-top:10px;border-radius:10px;background:rgba(255,255,255,.05)"></canvas><audio data-au controls style="display:none;width:100%;height:38px;margin-top:10px"></audio>' +
      '<div style="display:flex;justify-content:center;margin-top:10px"><button data-b="stop" style="height:40px;padding:0 22px;border:0;border-radius:12px;background:#ef4444;color:#fff;font:inherit;cursor:pointer">⏹ وقّف</button></div></div>' +
      '<div style="padding:14px 16px;overflow:auto;flex:1"><div data-er style="font-size:12px;color:#fbbf24;margin-bottom:6px"></div><div style="font-size:12px;opacity:.7;margin-bottom:6px">النص (تقدر تعدّله)</div><textarea data-tx dir="auto" placeholder="اتكلم… الكلام هيتكتب هنا" style="width:100%;box-sizing:border-box;min-height:70px;height:70px;resize:none;overflow:hidden;border:1px solid rgba(255,255,255,.15);border-radius:12px;background:rgba(255,255,255,.05);color:inherit;font:inherit;padding:10px;outline:none"></textarea></div>' +
      '<div data-act style="display:none;padding:12px 16px;border-top:1px solid rgba(255,255,255,.1);gap:8px;flex-wrap:wrap;justify-content:center"></div></div>';
    document.body.appendChild(o);
    var q = function (x) { return o.querySelector(x); }, tx = q('[data-tx]');
    var fitT = function () { tx.style.height = '70px'; tx.style.height = Math.min(Math.max(tx.scrollHeight, 70), 380) + 'px'; };
    var U = d.ui = { el: o, cv: q('[data-wv]'),
      text: function (t) { tx.value = t; fitT(); }, err: function (m) { q('[data-er]').textContent = m || ''; },
      time: function (n) { q('[data-tm]').textContent = Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); },
      done: function () { q('[data-st]').textContent = 'اتوقّف'; q('[data-dot]').style.animation = 'none'; q('[data-b=stop]').style.display = 'none'; var a = q('[data-au]'); if (d.blob) { a.src = URL.createObjectURL(d.blob); a.style.display = 'block'; } q('[data-wv]').style.display = 'none'; U.cv = null;
        var bs = 'height:40px;padding:0 14px;border-radius:12px;border:1px solid #555;background:transparent;color:inherit;font:inherit;cursor:pointer', pr = 'height:40px;padding:0 14px;border-radius:12px;border:0;background:#34d399;color:#06281c;font:inherit;cursor:pointer', ac = q('[data-act]'); ac.style.display = 'flex';
        ac.innerHTML = (d.blob ? '<button data-b="both" style="' + pr + '">احفظ الاتنين</button><button data-b="aud" style="' + bs + '">الصوت بس</button>' : '') + '<button data-b="txt" style="' + (d.blob ? bs : pr) + '">النص بس</button><button data-b="copy" style="' + bs + '">نسخ النص</button><button data-b="x" style="' + bs + ';color:#f87171">امسح</button>'; } };
    U.text(d.text || ''); if (d.err) U.err(d.err);
    if (!d.rec) { if (!d.blob) { q('[data-wv]').style.display = 'none'; q('[data-st]').textContent = 'مسودة'; q('[data-dot]').style.animation = 'none'; q('[data-b=stop]').style.display = 'none'; var ac0 = q('[data-act]'); ac0.style.display = 'flex'; U.cv = null; U.done(); q('[data-st]').textContent = 'مسودة'; } else U.done(); }
    tx.addEventListener('input', function () { d.text = tx.value; if (ENG && ENG.d === d) ENG.base = tx.value ? tx.value.replace(/\s+$/, '') + ' ' : ''; fitT(); saveDrafts(); });
    function drop() { stopEngine(d); if (d.ui && d.ui.el) d.ui.el.remove(); d.ui = null; var i = DR.indexOf(d); if (i >= 0) DR.splice(i, 1); saveDrafts(); paint(); }
    o.addEventListener('click', async function (e) {
      if (e.target === o) { o.style.display = 'none'; paint(); return; }   /* outside = down as a draft tab */
      var b = e.target.closest('[data-b]'); if (!b) return; var k = b.dataset.b;
      if (k === 'stop') stopEngine(d);
      else if (k === 'copy') { try { await navigator.clipboard.writeText(tx.value); } catch (x) { tx.select(); try { document.execCommand('copy'); } catch (y) { } } b.textContent = 'اتنسخ ✓'; }
      else if (k === 'x') { if (!(await ask('تمسح المسودة دي؟', 'امسح'))) return; drop(); }
      else if (k === 'both' || k === 'aud' || k === 'txt') {
        b.disabled = true; var body = k === 'aud' ? '' : tx.value.trim(), vp = null;
        try { if (k !== 'txt') { if (!d.blob || !d.blob.size) throw new Error('التسجيل طلع فاضي'); vp = await upload(d.blob, /mp4/.test(d.blob.type) ? 'm4a' : 'webm'); } if (!body && !vp) throw new Error('مفيش حاجة تتحفظ'); await add('note', { voice_path: vp, body: body }); drop(); }
        catch (er) { b.disabled = false; S.msg = '❌ ' + er.message; paint(); }
      }
    });
    d.ui.fit = fitT; setTimeout(fitT, 0);
  }
  function recModal(quick) {
    if (ENG) { var cd = ENG.d; openDraft(cd); return; }
    var d = { id: Date.now(), text: '', blob: null, rec: true, quick: !!quick }; DR.push(d); startEngine(d); openDraft(d); paint();
  }
  /* leaving the Development log (any other button) closes the pop-up and stops the recording, everything stays as a draft */
  setInterval(function () {
    var here = typeof page !== 'undefined' && page === 'dlog';
    DR.forEach(function (d) { if (here || d.quick) return; if (d.rec) stopEngine(d); if (d.ui && d.ui.el) { d.ui.el.remove(); d.ui = null; } });
  }, 250);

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
      else if (a === 'dr') { var dd = DR.find(function (x) { return String(x.id) === b.dataset.did; }); if (dd) openDraft(dd); }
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

  /* ---- floating shortcut (top-right, on every admin screen): a small pop-up to report a problem fast ---- */
  function ctxLine() {
    try { var pg = typeof page !== 'undefined' ? page : ''; var nm = (typeof cur !== 'undefined' && cur != null && typeof ST !== 'undefined' && ST[cur]) ? ST[cur][0] : ''; return '— صفحة: ' + (pg || 'الرئيسية') + (nm ? ' · طالب: ' + nm : ''); } catch (e) { return ''; }
  }
  function quick() {
    if (document.getElementById('dlq')) return;
    var o = document.createElement('div'); o.id = 'dlq'; o.style.cssText = 'position:fixed;inset:0;z-index:99997;background:rgba(0,0,0,.5);display:flex;align-items:flex-start;justify-content:center;padding:70px 14px 14px';
    o.innerHTML = '<div dir="rtl" style="background:#1b1f2b;color:#ece8df;border-radius:18px;width:min(460px,100%);padding:14px;border:1px solid rgba(255,255,255,.14)"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><b>سجّل مشكلة / ملاحظة</b><span style="flex:1"></span><button data-q="open" style="border:0;background:transparent;color:#34d399;cursor:pointer;font:inherit">افتح الـ Dev log ›</button></div>' +
      '<textarea data-qt dir="auto" placeholder="اكتب اللي حصل…" style="width:100%;box-sizing:border-box;min-height:80px;resize:none;overflow:hidden;border:1px solid rgba(255,255,255,.15);border-radius:12px;background:rgba(255,255,255,.05);color:inherit;font:inherit;padding:10px;outline:none"></textarea>' +
      '<div style="font-size:11px;opacity:.6;margin:6px 0">' + esc(ctxLine()) + ' (بتتسجّل تلقائي)</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button data-q="save" style="height:40px;padding:0 18px;border:0;border-radius:12px;background:#34d399;color:#06281c;font:inherit;cursor:pointer">احفظ</button><button data-q="rec" style="height:40px;padding:0 14px;border-radius:12px;border:1px solid #555;background:transparent;color:inherit;font:inherit;cursor:pointer">🎙 صوت</button><button data-q="x" style="height:40px;padding:0 14px;border-radius:12px;border:1px solid #555;background:transparent;color:inherit;font:inherit;cursor:pointer">إغلاق</button></div><p data-qm class="hint" style="margin:8px 0 0"></p></div>';
    document.body.appendChild(o);
    var t = o.querySelector('[data-qt]'); t.addEventListener('input', function () { t.style.height = '80px'; t.style.height = Math.min(t.scrollHeight, 300) + 'px'; }); setTimeout(function () { t.focus(); }, 50);
    var ctx = ctxLine();
    o.addEventListener('click', async function (e) {
      if (e.target === o) { o.remove(); return; }
      var b = e.target.closest('[data-q]'); if (!b) return; var k = b.dataset.q;
      if (k === 'x') o.remove();
      else if (k === 'open') { o.remove(); if (typeof openPage === 'function') openPage('dlog'); }
      else if (k === 'rec') { o.style.display = 'none'; recModal(true); var w = setInterval(function () { if (!DR.some(function (d) { return d.quick && d.ui && d.ui.el && d.ui.el.style.display !== 'none'; })) { clearInterval(w); o.style.display = 'flex'; } }, 400); }
      else if (k === 'save') {
        var v = t.value.trim(); if (!v) { o.querySelector('[data-qm]').textContent = 'اكتب حاجة الأول.'; return; }
        b.disabled = true; try { await add('note', { body: v + '\n' + ctx }); o.remove(); toast0('اتسجّلت في الـ Dev log ✓'); } catch (er) { b.disabled = false; o.querySelector('[data-qm]').textContent = '❌ ' + er.message; }
      }
    });
  }
  function toast0(m) { var d = document.createElement('div'); d.textContent = m; d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99999;background:#111;color:#fff;padding:10px 16px;border-radius:12px;font:14px Cairo,sans-serif'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); }
  function floatBtn() {
    if (!document.getElementById('layer') || document.getElementById('dlfab')) return;
    var b = document.createElement('button'); b.id = 'dlfab'; b.type = 'button'; b.setAttribute('aria-label', 'Dev log'); b.title = 'Dev log';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    b.style.cssText = 'position:fixed;z-index:9990;top:calc(8px + env(safe-area-inset-top,0px));right:10px;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(27,31,43,.92);color:#34d399;display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);padding:0';
    b.onclick = quick; document.body.appendChild(b);
    setInterval(function () { var lg = document.getElementById('login'); b.style.display = (lg && lg.classList.contains('on')) || !(typeof sess !== 'undefined' && sess.get && sess.get()) ? 'none' : 'flex'; }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', floatBtn); else floatBtn();

  window.ThabitDevLog = { mount: function () { css(); wire(); paint(); load(); } };
})();
