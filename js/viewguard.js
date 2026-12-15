/* =====================================================================
   VIEW GUARD (viewguard.js)  -  الأدمن يشوف حساب الطالب زي ما هو بالظبط، من غير ما يتسجّل أي حاجة عليه.
   ---------------------------------------------------------------------
   - بيشتغل بس في تبويب فتحه الأدمن من زرار View (home.html#vt=<token مؤقت>&vn=<اسم>). أي تبويب تاني: مفيش أي تأثير.
   - القراءة كلها شغّالة (الصفحات، الرسائل، الملاحظات...) والواجهة تفاعلية.
   - أي كتابة على حساب الطالب بتتمنع قبل ما تطلع من المتصفح: رسائل، علامات "اتقرا"، عدّادات، تشيك على الـtasks، حفظ ملاحظات، رفع، حضور...
   - توكن الطالب بيتقري من sessionStorage بتاع التبويب بس، فمفيش حاجة بتتكتب في login الأدمن أو أي جهاز تاني.
   - لازم يتحمّل أول سكريبت في الصفحة (وفي أي iframe: home.html بيحقنه في الـsrcdoc).
   ===================================================================== */
(function () {
  if (window.__thVG) return; window.__thVG = 1;
  var S; try { S = window.sessionStorage; } catch (e) { return; }
  try {
    var m = /[#&]vt=([A-Za-z0-9]+)/.exec(location.hash || '');
    if (m && window.top === window.self) {
      var n = /[#&]vn=([^&]*)/.exec(location.hash || ''), nm = ''; try { nm = n ? decodeURIComponent(n[1]) : ''; } catch (e) { }
      var vi = /[#&]vi=([0-9a-fA-F-]+)/.exec(location.hash || ''); if (vi) S.setItem('thVWid', vi[1]);
      S.setItem('thVWtok', m[1]); S.setItem('thVWname', nm);
      S.setItem('thVWmem', JSON.stringify({ route: 'dashboard.html', username: nm }));
    }
  } catch (e) { }
  var T = null; try { T = S.getItem('thVWtok'); } catch (e) { }
  if (!T) return;
  window.__thViewMode = true;
  try { document.documentElement.classList.add('viewmode'); } catch (e) { }

  /* 1) the student's login comes from this tab only; nothing about the login is ever written or removed on this browser */
  var P = Storage.prototype, gi = P.getItem, si = P.setItem, ri = P.removeItem, cl = P.clear, KEEP = /^(thabit_|currentTrainee$|thMember$|sb-|thLastPage$)/i;
  P.getItem = function (k) { if (this === window.localStorage) { if (k === 'thabit_trainee_token') return T; if (k === 'thMember') return S.getItem('thVWmem'); } return gi.apply(this, arguments); };
  P.setItem = function (k) { if (this === window.localStorage && KEEP.test(String(k))) return; return si.apply(this, arguments); };
  P.removeItem = function (k) { if (this === window.localStorage && KEEP.test(String(k))) return; return ri.apply(this, arguments); };
  P.clear = function () { if (this === window.localStorage) return; return cl.apply(this, arguments); };

  /* 2) only these server calls are allowed (pure reads); everything else is swallowed and answered with an empty "ok" */
  var RD = /^(assistant_qol|assistant_whoami|public_reviews|trainee_(announcements|attendance_type|billing|bills|calendar|dandana_today|dandana_history|dashboard|dew_list|done_tasks|item_times|items|leave|lib_list|library|msg_folder|msg_list|msg_marks_list|note_list|notifications|path|reports|review_get|review_history|route|safe_profile|session|space_get|space_list|space_me|status|storage_stats|task_uploads|tool_tasks|revision_today|top_buttons|uploads|voice_notes))$/;
  function blocked(url, method) {
    url = String(url || ''); method = String(method || 'GET').toUpperCase();
    var i = url.indexOf('/rest/v1/rpc/');
    if (i >= 0) return !RD.test(url.slice(i + 13).split(/[?#]/)[0]);
    if (/\/(rest|storage)\/v1\//.test(url)) return method !== 'GET' && method !== 'HEAD';
    if (/\/(functions|auth)\/v1\//.test(url)) return true;
    return false;
  }
  var tt = 0;
  function say() {
    var now = Date.now(); if (now - tt < 2500) return; tt = now;
    try {
      var d = document.createElement('div'); d.textContent = 'وضع المشاهدة: ده مش هيتسجّل على حساب الطالب';
      d.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;background:#111;color:#fff;font:700 13px Cairo,Inter,sans-serif;padding:9px 16px;border-radius:999px;box-shadow:0 4px 18px rgba(0,0,0,.4);pointer-events:none;direction:rtl';
      (document.body || document.documentElement).appendChild(d); setTimeout(function () { d.remove(); }, 2200);
    } catch (e) { }
  }
  var f = window.fetch;
  window.__vgFetch = f;
  if (f) window.fetch = function (u, o) {
    var url = u && u.url ? u.url : u, method = (o && o.method) || (u && u.method) || 'GET';
    if (blocked(url, method)) { say(); return Promise.resolve(new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } })); }
    return f.apply(this, arguments);
  };
  if (navigator.sendBeacon) navigator.sendBeacon = function () { return true; };

  /* 3) live boards: listening is fine, announcing yourself (presence, pointers, edits) is not */
  var WS = window.WebSocket;
  if (WS) {
    var ws = WS.prototype.send;
    WS.prototype.send = function (d) {
      try { var j = JSON.parse(d); if (j && (j.event === 'broadcast' || j.event === 'presence')) return; } catch (e) { }
      return ws.apply(this, arguments);
    };
  }

  /* 4) a small label so it is never confused with a real session (top window only) */
  if (window.top === window.self) {
    var tag = function () {
      if (document.getElementById('thVWbar') || !document.body) return;
      var b = document.createElement('div'); b.id = 'thVWbar';
      b.textContent = '👁 وضع المشاهدة' + (S.getItem('thVWname') ? ' · ' + S.getItem('thVWname') : '');
      b.style.cssText = 'position:fixed;top:6px;left:6px;z-index:2147483646;background:rgba(239,68,68,.92);color:#fff;font:800 11px Cairo,Inter,sans-serif;padding:3px 10px;border-radius:999px;pointer-events:none;direction:rtl;letter-spacing:.2px';
      document.body.appendChild(b);
    };
    if (document.body) tag(); else document.addEventListener('DOMContentLoaded', tag);
  }
})();
