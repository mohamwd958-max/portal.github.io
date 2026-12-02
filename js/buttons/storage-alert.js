/* =====================================================================
   STORAGE ALERT (storage-alert.js)  -  تنبيه قوي من "مساعد ثابت" لما الطالب يعدّي 50% من مساحته.
   - بيطلع مرة كل 24 ساعة (لحد ما ينزل تحت 50%)، بعد ما التطبيق يفتح بثواني.
   - بيعرض أكبر الملفات (صور / تسجيلات) والطالب يمسح اللي عايزه من عنده هو بس:
     الداتا بتفضل في قاعدة البيانات (trainee_lib_hide بيخفيها بس)، والأدمن لسه يشوفها.
   - مش بيشتغل في وضع المشاهدة بتاع الأدمن.
   ===================================================================== */
(function () {
  if (window.__thStoAlert) return; window.__thStoAlert = 1;
  var SB = 'https://vkfexceitwjmxncwceqb.supabase.co', LAST = 'thStoAlertAt', THRESH = 0.5;
  var tok = function () { try { return localStorage.getItem('thabit_trainee_token'); } catch (e) { return null; } };
  var hdr = function () { return (typeof sbHeaders === 'function') ? sbHeaders() : null; };
  var rpc = function (fn, body) {
    var h = hdr(); if (!h) return Promise.reject(new Error('no headers'));
    return fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var mb = function (b) { return (b / 1048576 >= 10 ? Math.round(b / 1048576) : Math.round(b / 104857.6) / 10) + ' MB'; };

  function show(S, ar) {
    var T = ar ? { who: 'مساعد ثابت', h: 'مساحتك قربت تخلص', pct: function (p) { return 'استهلكت ' + p + '% من مساحتك'; }, p: 'عشان تكمّل رفع من غير مشاكل، امسح الملفات الكبيرة اللي مش محتاجها. المسح من عندك بس، وبياناتك محفوظة عند المدرّب.', del: 'امسح', later: 'بعدين', done: 'تمام', none: 'مفيش ملفات كبيرة تتمسح دلوقتي.', big: 'أكبر الملفات', photo: 'صورة', audio: 'تسجيل', n: 'قطعة' }
                : { who: 'Thabit Assistant', h: 'Your space is running low', pct: function (p) { return 'You have used ' + p + '% of your space'; }, p: 'To keep uploading without problems, delete the big files you do not need. Deleting is from your side only; your data stays safe with your trainer.', del: 'Delete', later: 'Later', done: 'Done', none: 'No big files to delete right now.', big: 'Biggest files', photo: 'Photo', audio: 'Recording', n: 'Piece' };
    var items = (S.big || []).slice(), used = S.library_bytes, share = S.share_bytes;
    var ov = document.createElement('div'); ov.id = 'thStoAlert'; ov.dir = ar ? 'rtl' : 'ltr';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Cairo,Inter,system-ui,sans-serif';
    var css = '<style>#thStoAlert .c{width:min(440px,100%);max-height:88vh;overflow:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(251,191,36,.55);border-radius:22px;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,.6)}'
      + '#thStoAlert .hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}#thStoAlert .hd img{width:38px;height:38px;object-fit:contain}#thStoAlert .hd b{font-size:15px}#thStoAlert .hd small{display:block;opacity:.65;font-size:11px}'
      + '#thStoAlert h3{margin:6px 0;font-size:18px;color:#fbbf24}#thStoAlert p{margin:6px 0 12px;font-size:13.5px;line-height:1.7;opacity:.9}'
      + '#thStoAlert .bar{height:10px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin:6px 0 4px}#thStoAlert .bar i{display:block;height:100%;background:linear-gradient(90deg,#fbbf24,#ef4444)}'
      + '#thStoAlert .r{display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;background:rgba(255,255,255,.06);margin:6px 0}#thStoAlert .r img{width:44px;height:44px;border-radius:8px;object-fit:cover;flex:none}'
      + '#thStoAlert .r .i{width:44px;height:44px;border-radius:8px;background:rgba(255,255,255,.1);display:grid;place-items:center;flex:none;font-size:20px}#thStoAlert .r span{flex:1;min-width:0;font-size:13px}#thStoAlert .r small{display:block;opacity:.6}'
      + '#thStoAlert button{font:700 13px Cairo,Inter,sans-serif;border:0;border-radius:10px;padding:8px 14px;cursor:pointer}#thStoAlert .d{background:#ef4444;color:#fff}#thStoAlert .ok{background:#fbbf24;color:#111;width:100%;margin-top:10px;padding:11px}</style>';
    function paint() {
      var pc = share ? Math.min(100, Math.round(used / share * 100)) : 0;
      ov.innerHTML = css + '<div class="c"><div class="hd"><img src="assets/thabit-logo.png" alt=""><div><b>' + T.who + '</b><small>Thabit</small></div></div>'
        + '<h3>' + T.h + '</h3><div class="bar"><i style="width:' + pc + '%"></i></div><div style="font-size:12.5px;opacity:.85">' + T.pct(pc) + ' · ' + mb(used) + ' / ' + mb(share) + '</div><p>' + T.p + '</p>'
        + '<b style="font-size:13px">' + T.big + '</b>'
        + (items.length ? items.map(function (x) {
          var thumb = x.kind === 'photo' ? '<img loading="lazy" alt="" src="' + SB + '/storage/v1/object/public/library/' + encodeURI(x.path) + '">' : '<div class="i">🎧</div>';
          return '<div class="r" data-id="' + x.id + '">' + thumb + '<span>' + (x.kind === 'photo' ? T.photo : T.audio) + (x.n ? ' · ' + T.n + ' #' + x.n : '') + '<small>' + mb(x.size) + '</small></span><button class="d" data-del="' + x.id + '">' + T.del + '</button></div>';
        }).join('') : '<p>' + T.none + '</p>')
        + '<button class="ok" data-close="1">' + (items.length ? T.later : T.done) + '</button></div>';
    }
    paint();
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.closest('[data-close]')) { ov.remove(); return; }
      var b = e.target.closest('[data-del]'); if (!b) return;
      var id = +b.dataset.del, x = items.find(function (q) { return q.id === id; }); b.disabled = true;
      rpc('trainee_lib_hide', { p_token: tok(), p_id: id }).then(function (ok) {
        if (ok === false) { b.disabled = false; return; }
        used = Math.max(0, used - (x ? x.size : 0)); items = items.filter(function (q) { return q.id !== id; });
        if (used / share < THRESH) { ov.remove(); try { localStorage.removeItem(LAST); } catch (er) { } return; }
        paint();
      }).catch(function () { b.disabled = false; });
    });
    document.body.appendChild(ov);
    try { localStorage.setItem(LAST, String(Date.now())); } catch (e) { }
  }

  function check() {
    if (window.__thViewMode || !tok() || !document.body) return;
    var last = 0; try { last = +localStorage.getItem(LAST) || 0; } catch (e) { }
    if (Date.now() - last < 24 * 3600 * 1000) return;
    rpc('trainee_storage_stats', { p_token: tok() }).then(function (S) {
      if (!S || !S.share_bytes || S.library_bytes / S.share_bytes < THRESH) return;
      show(S, (typeof thDetectLang === 'function' ? thDetectLang() : 'ar') === 'ar');
    }).catch(function () { });
  }
  window.thStorageAlertCheck = check;
  setTimeout(check, 6000);
})();
