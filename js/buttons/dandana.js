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
    cell.appendChild(p);
    var rg = p.querySelector('.dps'), tm = p.querySelector('.tm'), pp = p.querySelector('.dpp'), drag = false;
    var fmt = function (s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    a.ontimeupdate = function () { if (!drag && a.duration) rg.value = a.currentTime / a.duration * 1000; tm.textContent = fmt(a.currentTime); };
    a.onplay = function () { pp.textContent = '⏸'; }; a.onpause = a.onended = function () { pp.textContent = '▶'; };
    rg.oninput = function () { drag = true; if (a.duration) { a.currentTime = rg.value / 1000 * a.duration; tm.textContent = fmt(a.currentTime); } };
    rg.onchange = function () { drag = false; };
    pp.onclick = function () { if (a.paused) a.play().catch(function () { }); else a.pause(); };
    a.play().catch(function () { });
  };
  window.thDndRate = function (b) { var n = window.__dndRate === 1 ? 1.5 : window.__dndRate === 1.5 ? 2 : 1; window.__dndRate = n; if (AUD) AUD.playbackRate = n; var R = b.getRootNode ? b.getRootNode() : document; R.querySelectorAll('.dnr').forEach(function (x) { x.textContent = n + '×'; }); };
  window.thDndWord = function (w) { speak(w.dataset.w || w.textContent, 0.8); };
  window.thDndHear = function (b) { b.textContent = '✓'; rpc('trainee_dandana_done', { p_token: tok(), p_id: +b.dataset.id }).catch(function () { }); };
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
