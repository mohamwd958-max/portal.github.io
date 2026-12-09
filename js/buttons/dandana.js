/* =====================================================================
   DANDANA (dandana.js) - دندنة: جمل اليوم (جديد + مراجعة متباعدة) عند الطالب.
   - بيفتح popup لوحده مرة في اليوم لما يكون فيه جمل جديدة أو مستحقة المراجعة (ده بديل الـnotification).
   - الجملة: إنجليزي + معنى عربي. دوس على أي كلمة تسمع نطقها، وزرار 🔊 للجملة كلها.
   - بعد أول سماع بيسأله "نتدرب عليها سوا؟" -> غرفة المماراة.
   - الداتا من RPC: trainee_dandana_today / trainee_dandana_done (الأدمن بيدير الباقي من Profile).
   - window.thDandanaOpen() بيفتحه يدويًا (من قاموسك).
   ===================================================================== */
(function () {
  if (window.__thDnd) return; window.__thDnd = 1;
  var SB = 'https://vkfexceitwjmxncwceqb.supabase.co', SEEN = 'thDndSeen';
  var tok = function () { try { return localStorage.getItem('thabit_trainee_token'); } catch (e) { return null; } };
  var rpc = function (fn, body) {
    var h = (typeof sbHeaders === 'function') ? sbHeaders() : null; if (!h) return Promise.reject(new Error('no headers'));
    return fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ar = function () { return (typeof thDetectLang === 'function' ? thDetectLang() : 'ar') === 'ar'; };
  var today = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); };

  function speak(t, rate) {
    try { var s = window.speechSynthesis; if (!s) return; s.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = rate || 0.85; s.speak(u); } catch (e) { }
  }
  var AUD = null;
  function playA(u) { try { if (AUD) AUD.pause(); AUD = new Audio(u); AUD.play().catch(function () { }); } catch (e) { } }
  function words(t) { return String(t).split(/(\s+)/).map(function (w) { return /\S/.test(w) ? '<span class="w" data-w="' + esc(w.replace(/[^A-Za-z'’-]/g, '')) + '">' + esc(w) + '</span>' : w; }).join(''); }

  /* inline controls used by the Dandana tab in قاموسك (cells call these) */
  window.__dndRate = window.__dndRate || 1;
  window.thDndPlay = function (b) {
    var r = window.__dndRate || 1, cell = b.closest('.dni'), R = b.getRootNode ? b.getRootNode() : document, ex = cell && cell.querySelector('.dpl');
    R.querySelectorAll('.dpl').forEach(function (x) { if (x.parentNode !== cell) x.remove(); });
    if (ex && AUD) { if (AUD.paused) AUD.play().catch(function () { }); else AUD.pause(); return; }
    if (!b.dataset.au) { speak(b.dataset.t, 0.85 * r); return; }
    try { if (AUD) AUD.pause(); AUD = new Audio(b.dataset.au); AUD.playbackRate = r; } catch (e) { return; }
    var a = AUD, p = document.createElement('div'); p.className = 'dpl';
    p.innerHTML = '<button type="button" class="dpp" style="min-width:36px;height:32px;border:0;border-radius:999px;background:rgba(148,163,184,.25);color:inherit">⏸</button><input class="dps" type="range" min="0" max="1000" value="0"><span class="tm">0:00</span><button type="button" class="dnr" onclick="thDndRate(this)" style="min-width:40px;height:32px;border:0;border-radius:999px;background:rgba(148,163,184,.25);color:inherit">' + r + '×</button>';
    cell.appendChild(p); dPrac(p, cell, b.dataset.au, (b.dataset.t || 'sentence').replace(/[^\w\u0600-\u06FF -]+/g, '').slice(0, 30) || 'sentence');
    var rg = p.querySelector('.dps'), tm = p.querySelector('.tm'), pp = p.querySelector('.dpp'), drag = false;
    var fmt = function (s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    a.ontimeupdate = function () { if (!drag && a.duration) rg.value = a.currentTime / a.duration * 1000; tm.textContent = fmt(a.currentTime); };
    a.onplay = function () { pp.textContent = '⏸'; }; a.onpause = a.onended = function () { pp.textContent = '▶'; };
    rg.oninput = function () { drag = true; if (a.duration) { a.currentTime = rg.value / 1000 * a.duration; tm.textContent = fmt(a.currentTime); } };
    rg.onchange = function () { drag = false; };
    pp.onclick = function () { if (a.paused) a.play().catch(function () { }); else a.pause(); };
    a.play().catch(function () { });
  };

  /* ---- "hear yourself" for a Dandana sentence: record, then trainer + you play back to back in a loop until you tap outside ---- */
  var DP = { on: false, a: null, rec: null, stream: null, blob: null, url: null, tr: null, ctx: null };
  var ICO_DL = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 20h14"/></svg>';
  var ICO_MIC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  var DBTN = 'min-width:36px;height:34px;padding:0 12px;border:0;border-radius:999px;background:rgba(148,163,184,.25);color:inherit;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:700 13px Cairo,Inter,sans-serif;cursor:pointer';
  function dLang() { return (typeof thDetectLang === 'function' ? thDetectLang() : 'ar'); }
  function dTone(f, d) { return new Promise(function (res) { try { var c = DP.ctx || (DP.ctx = new (window.AudioContext || window.webkitAudioContext)()), o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = .18; o.connect(g); g.connect(c.destination); o.start(); setTimeout(function () { try { o.stop(); } catch (e) { } res(); }, d * 1000); } catch (e) { res(); } }); }
  function dStopLoop() { DP.on = false; if (DP.a) { try { DP.a.onended = null; DP.a.onerror = null; DP.a.pause(); } catch (e) { } DP.a = null; } }
  function dStopAll() { dStopLoop(); if (DP.rec && DP.rec.state !== 'inactive') { try { DP.rec.onstop = null; DP.rec.stop(); } catch (e) { } } DP.rec = null; if (DP.stream) { DP.stream.getTracks().forEach(function (t) { t.stop(); }); DP.stream = null; } DP.blob = null; DP.url = null; }
  function dWav(bufs) {
    var sr = bufs[0].sampleRate, n = 0; bufs.forEach(function (b) { n += b.length; });
    var buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = function (o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    var o = 44; bufs.forEach(function (b) { var d = b.getChannelData(0); for (var i = 0; i < d.length; i++) { var x = Math.max(-1, Math.min(1, d[i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; } });
    return new Blob([v], { type: 'audio/wav' });
  }
  function dSave(blob, name) { var k = document.createElement('a'); k.href = URL.createObjectURL(blob); k.download = name; document.body.appendChild(k); k.click(); setTimeout(function () { k.remove(); URL.revokeObjectURL(k.href); }, 1500); }
  async function dDlTrainer(u, name) { try { var r = await fetch(u), b = await r.blob(); dSave(b, name + '.' + (/mp4|m4a/.test(b.type) ? 'm4a' : /ogg/.test(b.type) ? 'ogg' : 'mp3')); } catch (e) { var k = document.createElement('a'); k.href = u; k.target = '_blank'; k.rel = 'noopener'; document.body.appendChild(k); k.click(); k.remove(); } }
  async function dDlMix(u, name) { var c = DP.ctx || (DP.ctx = new (window.AudioContext || window.webkitAudioContext)()), a = await c.decodeAudioData(await (await fetch(u)).arrayBuffer()), b = await c.decodeAudioData(await DP.blob.arrayBuffer()); dSave(dWav([a, b]), name + '-trainer-then-you.wav'); }
  function dPracUi(x, cell, au, nm) {
    var ar = dLang() === 'ar', has = !!DP.url, rec = !!DP.rec;
    x.innerHTML = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center">'
      + (rec ? '<button type="button" data-dp="rec" style="' + DBTN + ';background:#ef4444;color:#fff">⏹ ' + (ar ? 'وقّف التسجيل' : 'Stop') + '</button>' : '<button type="button" data-dp="rec" style="' + DBTN + '">' + ICO_MIC + (ar ? 'اسمع نَفْسك' : 'Hear yourself') + '</button>')
      + (has && !rec ? (DP.on ? '<button type="button" data-dp="stop" style="' + DBTN + '">⏹ ' + (ar ? 'وقّف' : 'Stop') + '</button>' : '<button type="button" data-dp="again" style="' + DBTN + '">▶ ' + (ar ? 'تاني' : 'Again') + '</button>') : '')
      + '<button type="button" data-dp="dlo" aria-label="Download" style="' + DBTN + ';min-width:34px;padding:0">' + ICO_DL + '</button>'
      + (has && !rec ? '<button type="button" data-dp="dlm" aria-label="Download you + trainer" style="' + DBTN + '">' + ICO_DL + '<span>' + (ar ? 'صوتك + المدرب' : 'You + trainer') + '</span></button>' : '') + '</div>'
      + (rec ? '<div style="text-align:center;font-size:13px;opacity:.8;margin-top:6px">' + (ar ? 'قول الجملة…' : 'Say the sentence…') + '</div>' : has && DP.on ? '<div style="text-align:center;font-size:13px;opacity:.8;margin-top:6px">' + (ar ? 'هشغّل صوتي وصوتك ورا بعض لحد ما تدوس برّه أو على وقّف.' : 'Trainer, then you, on repeat until you tap outside or Stop.') + '</div>' : '');
  }
  function dLoop(x, cell, au, nm) {
    if (!DP.url) return; if (AUD) { try { AUD.pause(); } catch (e) { } } dStopLoop(); DP.on = true; var seq = [au, DP.url], i = 0; dPracUi(x, cell, au, nm);
    (function play() { if (!DP.on) return; var a = DP.a = new Audio(seq[i]); a.onended = function () { i = (i + 1) % 2; play(); }; a.onerror = function () { i = (i + 1) % 2; setTimeout(play, 300); }; a.play().catch(function () { }); })();
  }
  async function dRecord(x, cell, au, nm) {
    if (DP.rec) { DP.rec.stop(); return; }
    dStopLoop(); if (AUD) { try { AUD.pause(); } catch (e) { } }
    try { DP.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { x.innerHTML = '<div style="text-align:center;font-size:13px">' + (dLang() === 'ar' ? 'مش قادر أوصل للميكروفون. اسمح له من إعدادات المتصفح.' : 'Cannot reach the microphone. Allow it in the browser settings.') + '</div>'; return; }
    var mt = window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''), ch = [], r;
    try { r = mt ? new MediaRecorder(DP.stream, { mimeType: mt }) : new MediaRecorder(DP.stream); } catch (e) { DP.stream.getTracks().forEach(function (t) { t.stop(); }); DP.stream = null; return; }
    r.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
    r.onstop = async function () { DP.rec = null; if (DP.stream) { DP.stream.getTracks().forEach(function (t) { t.stop(); }); DP.stream = null; } await dTone(520, .14); var b = new Blob(ch, { type: r.mimeType || mt || 'audio/webm' }); if (b.size < 800) { dPracUi(x, cell, au, nm); return; } DP.blob = b; DP.url = URL.createObjectURL(b); dLoop(x, cell, au, nm); };
    await dTone(880, .12); if (!DP.stream) return; DP.rec = r; r.start(); dPracUi(x, cell, au, nm);
  }
  function dPrac(p, cell, au, nm) {
    var x = document.createElement('div'); x.className = 'dpx'; x.style.cssText = 'margin-top:8px;width:100%'; p.after(x); DP.cell = cell; DP.x = x; dStopAll(); dPracUi(x, cell, au, nm);
    x.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dp]'); if (!b) return; e.stopPropagation(); var k = b.dataset.dp;
      if (k === 'rec') dRecord(x, cell, au, nm); else if (k === 'stop') { dStopLoop(); dPracUi(x, cell, au, nm); } else if (k === 'again') dLoop(x, cell, au, nm);
      else if (k === 'dlo') dDlTrainer(au, nm); else if (k === 'dlm') dDlMix(au, nm).catch(function () { });
    });
  }
  /* tapping outside the sentence cell closes its player and stops the loop */
  document.addEventListener('click', function (e) {
    if (!DP.cell || !DP.cell.isConnected) { if (DP.cell) { dStopAll(); DP.cell = null; } return; }
    var path = e.composedPath ? e.composedPath() : []; if (path.indexOf(DP.cell) >= 0) return;
    dStopAll(); var c = DP.cell; DP.cell = null; if (DP.x) { DP.x.remove(); DP.x = null; } var pl = c.querySelector('.dpl'); if (pl) pl.remove(); if (AUD) { try { AUD.pause(); } catch (er) { } }
  }, true);
  window.thDndRate = function (b) { var n = window.__dndRate === 1 ? 1.5 : window.__dndRate === 1.5 ? 2 : 1; window.__dndRate = n; if (AUD) AUD.playbackRate = n; var R = b.getRootNode ? b.getRootNode() : document; R.querySelectorAll('.dnr').forEach(function (x) { x.textContent = n + '×'; }); };
  window.thDndWord = function (w) { speak(w.dataset.w || w.textContent, 0.8); };
  window.thDndHear = function (b) { b.textContent = '✓'; try { window.thReviewAuto && window.thReviewAuto('dandana', b.dataset.id); } catch (e) { } rpc('trainee_dandana_done', { p_token: tok(), p_id: +b.dataset.id }).catch(function () { }); };
  window.thDndMir = function () { try { if (window.thOpenLayer) window.thOpenLayer('mirror'); } catch (e) { } };
  function open(D, auto) {
    var SR = (document.getElementById('thApp') || {}).shadowRoot;
    if (document.getElementById('thDnd') || (SR && SR.getElementById('thDnd'))) return;
    var A = ar(), T = A ? { h: 'دندنة النهارده', nw: 'جديد', old: 'مراجعة', hear: 'سمعتها ✓', done: 'تمام ✓', close: 'إغلاق', none: 'مفيش جمل النهارده.', tip: 'دوس على أي كلمة تسمع نطقها.', plan: function (r, h) { return 'دندن كل جملة ' + r + ' مرات خلال ' + h + ' ساعة.'; }, ask: 'نتدرب عليها سوا؟', ok: 'أيوه', no: 'مش دلوقتي' }
      : { h: "Today's Dandana", nw: 'New', old: 'Review', hear: 'Heard it ✓', done: 'Done ✓', close: 'Close', none: 'No sentences today.', tip: 'Tap any word to hear it.', plan: function (r, h) { return 'Hum each sentence ' + r + ' times within ' + h + ' hours.'; }, ask: 'Shall we practise it together?', ok: 'Yes', no: 'Not now' };
    var ov = document.createElement('div'); ov.id = 'thDnd'; ov.dir = A ? 'rtl' : 'ltr';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:14px;font-family:Cairo,Inter,system-ui,sans-serif';
    var css = '<style>#thDnd .c{width:min(480px,100%);max-height:90vh;overflow:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(52,211,153,.5);border-radius:22px;padding:18px}#thDnd h3{margin:0 0 4px;font-size:18px;color:#34d399}#thDnd .tp{font-size:12px;opacity:.7;margin-bottom:8px}#thDnd h4{margin:12px 0 6px;font-size:13px;opacity:.8}'
      + '#thDnd .s{background:rgba(255,255,255,.06);border-radius:14px;padding:11px;margin:7px 0}#thDnd .en{font-size:17px;font-weight:700;direction:ltr;text-align:left;line-height:1.6}#thDnd .w{cursor:pointer;border-bottom:1px dotted rgba(255,255,255,.35)}#thDnd .w:active{background:rgba(52,211,153,.3)}#thDnd .pr{display:flex;gap:16px;direction:ltr;align-items:flex-start}#thDnd .pr[data-au]{cursor:pointer}#thDnd .pr .en{flex:1;min-width:0}#thDnd .pr .ar{flex:1;min-width:0;text-align:right;margin-top:0;font-size:16px;opacity:.9;line-height:1.6}'
      + '#thDnd .b{display:flex;gap:8px;margin-top:8px}#thDnd button{font:700 13px Cairo,Inter,sans-serif;border:0;border-radius:10px;padding:8px 14px;cursor:pointer;background:rgba(255,255,255,.12);color:#fff}#thDnd .g{background:#34d399;color:#062}#thDnd .x{width:100%;margin-top:12px;padding:11px}#thDnd .ask{margin-top:8px;padding:10px;border-radius:12px;background:rgba(52,211,153,.14)}</style>';
    var items = (D.new || []).map(function (x) { x.k = 'n'; return x; }).concat((D.old || []).map(function (x) { x.k = 'o'; return x; }));
    function card(x) {
      return '<div class="s" data-id="' + x.id + '"><div class="pr"' + (x.a ? ' data-au="' + esc(x.a) + '"' : '') + '><div class="en">' + (x.a ? esc(x.t) : words(x.t)) + '</div><div class="ar" dir="rtl">' + esc(x.ar || '') + '</div></div><div class="b"><button data-say="' + x.id + '">🔊</button><button class="g" data-hear="' + x.id + '">' + (x.heard ? T.done : T.hear) + '</button></div><div class="ask" hidden><b>' + T.ask + '</b><div class="b"><button class="g" data-mir="1">' + T.ok + '</button><button data-noask="1">' + T.no + '</button></div></div></div>';
    }
    var nw = items.filter(function (x) { return x.k === 'n'; }), od = items.filter(function (x) { return x.k === 'o'; });
    ov.innerHTML = css + '<div class="c"><h3>' + T.h + '</h3><div class="tp">' + T.tip + ' ' + T.plan(D.reps || 1, D.range_h || 12) + '</div>'
      + (nw.length ? '<h4>' + T.nw + '</h4>' + nw.map(card).join('') : '') + (od.length ? '<h4>' + T.old + '</h4>' + od.map(card).join('') : '') + (items.length ? '' : '<p>' + T.none + '</p>')
      + '<button class="x" data-close="1">' + T.close + '</button></div>';
    ov.addEventListener('click', function (e) {
      var t = e.target;
      if (t === ov || t.closest('[data-close]')) { try { speechSynthesis.cancel(); } catch (er) { } ov.remove(); return; }
      var au = t.closest('[data-au]'); if (au) { playA(au.dataset.au); return; }
      var w = t.closest('.w'); if (w) { speak(w.dataset.w || w.textContent, 0.8); return; }
      var s = t.closest('[data-say]'); if (s) { var it = items.find(function (q) { return q.id === +s.dataset.say; }); if (it) { if (it.a) playA(it.a); else speak(it.t); } return; }
      var h = t.closest('[data-hear]');
      if (h) { var id = +h.dataset.hear, card = h.closest('.s'); h.textContent = T.done; rpc('trainee_dandana_done', { p_token: tok(), p_id: id }).catch(function () { }); var a = card.querySelector('.ask'); if (a) a.hidden = false; return; }
      if (t.closest('[data-noask]')) { t.closest('.ask').hidden = true; return; }
      if (t.closest('[data-mir]')) { ov.remove(); try { if (window.thOpenLayer) window.thOpenLayer('mirror'); } catch (er) { } }
    });
    /* the member app hides every direct child of <body> except #thApp, so the popup must live inside the app's shadow root */
    ((SR && SR.getElementById('W')) || document.body).appendChild(ov);
    try { if (window.__VE && window.__VE.on && window.__VE.dandanaTools) window.__VE.dandanaTools(ov, function () { ov.remove(); window.thDandanaOpen(); }); } catch (e) { }
    if (auto) { try { localStorage.setItem(SEEN, today() + ':' + items.length); } catch (e) { } }
  }

  function load(cb) { if (!tok()) return; rpc('trainee_dandana_today', { p_token: tok() }).then(function (D) { if (D) cb(D); }).catch(function () { }); }
  window.thDandanaOpen = function () { load(function (D) { open(D, false); }); };
  function auto() {
    if (window.__thViewMode || !tok() || !document.body) return;
    var seen = ''; try { seen = localStorage.getItem(SEEN) || ''; } catch (e) { }
    load(function (D) {
      var n = (D.new || []).length + (D.old || []).length; if (!n) return;
      if (seen === today() + ':' + n) return;
      open(D, true);
    });
  }
  /* no automatic opening: the trainee (or the trainer) opens it from the button */
})();
