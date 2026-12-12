/* VIEW EDIT (viewedit.js) - زرار Profile للأدمن جوّه وضع المشاهدة: تعديل بيانات الطالب بجد (بتتحفظ)، وبعدها سؤال "تبعت إشعار؟".
   بيشتغل بس في تبويب View (وفي النافذة العليا). بيستخدم جلسة الأدمن المحفوظة في المتصفح. */
(function () {
  if (window.top !== window.self) return;
  var S; try { S = window.sessionStorage; } catch (e) { return; }
  var ID = S.getItem('thVWid'), RF = window.__vgFetch || window.fetch;
  if (!S.getItem('thVWtok') || !ID) return;
  var SB = 'https://vkfexceitwjmxncwceqb.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI';
  const PFG=[
   ['الأساسي · Basic',[['trainee','الاسم','text'],['joining_date','تاريخ الانضمام','date'],['status_as_of_today','الحالة النهاردة','area']]],
   ['الدفع · Payment',[['subscription','الاشتراك الشهري (جنيه)','num'],['past_due','متأخر (جنيه)','num'],['pre_pay_due','مدفوع مقدّمًا (جنيه)','num'],['paid_month','آخر شهر اتدفع','text'],['paid_amount','آخر مبلغ اتدفع','num'],['due_date','ميعاد الاستحقاق','text'],['early_bill','فاتورة مبكرة (يوم 24)','bool'],['bill_mode','طريقة الدفع: advance مقدّمًا / arrears بعد الشهر','text'],['billing_note','ملاحظة الدفع (طريقة/ميعاد التذكير)','area']]],
   ['المواعيد · Schedule',[['days_a_week','الأيام','text'],['session_time','الساعة','text'],['session_tz','التوقيت (Timezone)','text'],['place','المكان (Online/Offline)','text'],['first_session','أول جلسة','date']]],
   ['التواصل · Contact',[['preferred_phone','الموبايل','text'],['preferred_email','الإيميل','text'],['preferred_language','اللغة','text'],['birth_date','تاريخ الميلاد','date'],['location','البلد/المدينة','text'],['residence_mostly','الإقامة','text'],['education_on_joining','التعليم عند الانضمام','text'],['schooling','الدراسة','text']]],
   ['التقييم · Assessment',[['status_as_of_today','الحالة النهاردة','area'],['current_plan','الخطة الحالية','area'],['specification','التخصص','area'],['personal_skills_strength_points','نقاط القوة (شخصية)','area'],['personal_skills_weakness_points','نقاط الضعف (شخصية)','area'],['linguistic_strengths','نقاط القوة (لغوية)','area'],['linguistic_lacking','النقص اللغوي','area'],['consistency_issues','مشاكل الانتظام','area'],['protocols','Protocols','area'],['first_thabit_scoring','أول تقييم ثابت','text'],['first_approved_english_test','أول اختبار إنجليزي','text'],['first_psychological_approved_test','أول اختبار نفسي','text']]]];
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function tok() {
    var s = null; try { s = JSON.parse(localStorage.getItem('thabit_admin_session') || 'null'); } catch (e) { }
    var t = s && (s.access_token || s.access), ex = s && (s.expires_at || (s.exp && s.exp / 1000));
    if (!t || (ex && ex < Date.now() / 1000 + 20)) throw new Error('جلسة الأدمن خلصت. افتح لوحة الأدمن في تبويب تاني (هتتجدد لوحدها) وجرّب تاني.');
    return t;
  }
  async function api(path, method, body) {
    var r = await RF(SB + '/rest/v1/' + path, { method: method || 'GET', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: body ? JSON.stringify(body) : undefined });
    var j = null; try { j = await r.json(); } catch (e) { }
    if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('خطأ ' + r.status));
    return j;
  }
  function host() {
    var h = document.getElementById('thVEhost');
    if (!h) {
      h = document.createElement('div'); h.id = 'thVEhost'; document.body.appendChild(h);
      var st = document.createElement('style'); st.textContent = 'html body:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f)>#thVEhost{display:block!important;visibility:visible!important}';
      document.head.appendChild(st);
      var sp = document.createElement('style'); sp.textContent = '#thVEpw button{font-variant-numeric:tabular-nums;white-space:nowrap}#thVEhost button{white-space:normal;line-height:1.35;overflow-wrap:anywhere}#thVEhost button:not([id]){min-height:40px}#thVEhost [style*="position:fixed"]>div>*+*{margin-top:10px}#thVEhost textarea,#thVEhost input:not([type=checkbox]){margin-top:6px;margin-bottom:6px}';
      document.head.appendChild(sp);
    }
    return h;
  }
  var row = null, orig = {}, dirty = false, ov = null;
  var FL = {}; PFG.forEach(function (g) { g[1].forEach(function (f) { FL[f[0]] = f; }); });
  function close(force) {
    if (!ov) return;
    if (dirty && !force && !confirm('فيه تعديلات ما اتحفظتش. تقفل من غير حفظ؟')) return;
    ov.remove(); ov = null; dirty = false;
  }
  function collect() {
    var body = {}, ch = [];
    ov.querySelectorAll('[data-pf]').forEach(function (el) {
      var k = el.dataset.pf, f = FL[k], old = row[k] == null ? null : row[k], v;
      if (f[2] === 'bool') v = el.checked; else { v = el.value.trim(); if (v === '') v = null; else if (f[2] === 'num') { v = +v; if (!isFinite(v)) v = old; } }
      if (old !== v && !(f[2] === 'bool' && !old && !v)) { body[k] = v; ch.push(f[1]); }
    });
    return { body: body, ch: ch };
  }
  /* ---------- 📍 pointing at something on the page (the student sees a glowing ring there) ---------- */
  var APP = function () { var h = document.getElementById('thApp'); return h && h.shadowRoot; };
  function pathIn(node, root) {
    var parts = [];
    while (node && node !== root) {
      if (node.id && !/\d{3,}/.test(node.id)) { parts.unshift('#' + CSS.escape(node.id)); break; }
      var par = node.parentNode; if (!par || !par.children) break;
      parts.unshift(node.tagName.toLowerCase() + ':nth-child(' + (Array.prototype.indexOf.call(par.children, node) + 1) + ')'); node = par;
    }
    return parts.join('>');
  }
  function locate(el) {
    var segs = [], node = el, g = 0;
    while (node && g++ < 12) {
      var root = node.getRootNode(), how = '', next = null;
      if (root && root.host) { how = 's'; next = root.host; }
      else if (root && root.nodeType === 9 && root.defaultView && root.defaultView.frameElement) { how = 'f'; next = root.defaultView.frameElement; }
      segs.unshift({ s: pathIn(node, root), how: how }); node = next;
    }
    return segs;   /* segs[k].how = how segs[k]'s context is entered from segs[k-1]'s element: 's' shadow root, 'f' iframe document */
  }
  function ring(el) {
    var w = el.ownerDocument.defaultView, r = el.getBoundingClientRect(), x = r.left, y = r.top;
    while (w && w.frameElement) { var f = w.frameElement.getBoundingClientRect(); x += f.left; y += f.top; w = w.parent; }
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;z-index:2147483646;pointer-events:none;border:3px solid #f59e0b;border-radius:12px;box-shadow:0 0 0 4px rgba(245,158,11,.35),0 0 24px rgba(245,158,11,.9);left:' + (x - 6) + 'px;top:' + (y - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px;transition:opacity .3s';
    host().appendChild(d); setTimeout(function () { d.style.opacity = '0'; setTimeout(function () { d.remove(); }, 400); }, 2200);
  }
  /* ---------- 🖱 Guide: record the admin's taps as steps, then send them as a guided tour ---------- */
  var REC = { on: false, steps: [], docs: [], timer: 0, down: null };
  function recDocs() {
    var found = [document];
    (function walk(root, depth) {
      if (depth > 4 || !root.querySelectorAll) return;
      var all = root.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (e.shadowRoot) walk(e.shadowRoot, depth + 1);
        if (e.tagName === 'IFRAME') { try { if (e.contentDocument) { found.push(e.contentDocument); walk(e.contentDocument, depth + 1); } } catch (x) { } }
      }
    })(document, 0);
    return found;
  }
  function recDown(e) {
    var path = e.composedPath ? e.composedPath() : [e.target];
    if (path.some(function (n) { return n && n.id === 'thVEhost'; })) { REC.down = null; return; }
    var el = path[0]; if (!el || el.nodeType !== 1) el = e.target;
    REC.down = { el: el, t: Date.now() };
  }
  function recUp() {
    var d = REC.down; REC.down = null; if (!d || !d.el || !d.el.isConnected) return;
    var app = APP(), on = app && app.querySelector('#side .sdi.on'), page = on ? on.dataset.k : 'home';
    var el = d.el, t = (el.innerText || el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    REC.steps.push({ page: page, chain: locate(el), text: t, kind: Date.now() - d.t > 450 ? 'long' : 'tap', msg: '' });
    ring(el); recPaint();
  }
  function recAttach() { recDocs().forEach(function (dc) { if (dc.__thRec) return; dc.__thRec = 1; try { dc.addEventListener('pointerdown', recDown, true); dc.addEventListener('pointerup', recUp, true); } catch (e) { } }); }
  function recDetach() { recDocs().forEach(function (dc) { if (!dc.__thRec) return; dc.__thRec = 0; try { dc.removeEventListener('pointerdown', recDown, true); dc.removeEventListener('pointerup', recUp, true); } catch (e) { } }); }
  function recPaint() { var b = document.getElementById('thVEgd'); if (!b) return; b.textContent = REC.on ? '⏺' + REC.steps.length : '🖱'; b.style.fontSize = REC.on ? '14px' : '20px'; b.title = REC.on ? REC.steps.length + ' خطوة · دوس للإنهاء' : 'Guide'; b.style.background = REC.on ? '#dc2626' : '#7c3aed'; }
  function guideToggle() {
    if (!REC.on) { REC.on = true; REC.steps = []; recAttach(); REC.timer = setInterval(recAttach, 1000); recPaint(); return; }
    REC.on = false; clearInterval(REC.timer); recDetach(); recPaint();
    if (!REC.steps.length) return;
    guideEditor();
  }
  /* ---------- 🎙 short voice notes (small, kept for a few days only) ---------- */
  var VR = { rec: null, chunks: [], target: null, stream: null };
  async function vStart(target, onDone) {
    try {
      VR.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      var mt = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].filter(function (t) { return window.MediaRecorder && MediaRecorder.isTypeSupported(t); })[0] || '';
      VR.rec = new MediaRecorder(VR.stream, mt ? { mimeType: mt, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 }); VR.chunks = [];
      VR.rec.ondataavailable = function (e) { if (e.data && e.data.size) VR.chunks.push(e.data); };
      VR.rec.onstop = function () { VR.stream.getTracks().forEach(function (t) { t.stop(); }); var b = new Blob(VR.chunks, { type: VR.rec.mimeType || 'audio/webm' }); VR.rec = null; clearTimeout(VR.cut); onDone(b); };
      VR.rec.start(); VR.cut = setTimeout(function () { vStop(); }, 60000); return true;
    } catch (e) { alert('مش قادر أفتح المايك: ' + e.message); return false; }
  }
  function vStop() { if (VR.rec && VR.rec.state !== 'inactive') VR.rec.stop(); }
  async function vUpload(blob, tag) {
    var ext = /mp4/.test(blob.type) ? 'm4a' : 'webm', path = ID + '/' + Date.now() + '-' + tag + '.' + ext;
    var r = await RF(SB + '/storage/v1/object/guide-voice/' + path, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': (blob.type || 'audio/webm').split(';')[0], 'x-upsert': 'true' }, body: blob });
    if (!r.ok) { var j = null; try { j = await r.json(); } catch (e) { } throw new Error((j && (j.message || j.error)) || ('رفع الصوت فشل ' + r.status)); }
    return SB + '/storage/v1/object/public/guide-voice/' + path;
  }
  /* voice notes are only needed for a short while: every time the admin opens this student, anything older than 3 days is deleted */
  async function voiceCleanup() {
    try {
      var r = await RF(SB + '/storage/v1/object/list/guide-voice', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: JSON.stringify({ prefix: ID, limit: 200 }) });
      var l = r.ok ? await r.json() : []; var old = (l || []).filter(function (o) { return o.name && o.created_at && Date.now() - new Date(o.created_at).getTime() > 3 * 864e5; }).map(function (o) { return ID + '/' + o.name; });
      if (old.length) await RF(SB + '/storage/v1/object/guide-voice', { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: old }) });
    } catch (e) { }
  }
  /* a tiny mic widget: returns html + wires itself; item = object that gets .blob */
  function micHtml(k, item) { return '<span data-mic="' + k + '" style="display:inline-flex;gap:6px;align-items:center;margin-top:6px"><button data-mr="' + k + '" style="border:1px solid #7c3aed;background:#f5f3ff;border-radius:999px;padding:5px 12px;font:700 12px inherit">' + (item.blob ? '🎙 سجّل تاني' : '🎙 سجّل صوت') + '</button>' + (item.blob ? '<audio controls src="' + URL.createObjectURL(item.blob) + '" style="height:30px;max-width:160px"></audio><a href="#" data-mx="' + k + '" style="color:#dc2626">✕</a>' : '') + '</span>'; }
  function micWire(root, get, repaint) {
    root.querySelectorAll('[data-mr]').forEach(function (b) {
      b.onclick = async function () {
        var it = get(b.dataset.mr);
        if (VR.rec) { vStop(); return; }
        b.textContent = '⏹ وقّف التسجيل'; b.style.background = '#fee2e2';
        var ok = await vStart(it, function (blob) { it.blob = blob; repaint(); });
        if (!ok) repaint();
      };
    });
    root.querySelectorAll('[data-mx]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); get(a.dataset.mx).blob = null; repaint(); }; });
  }
  function guideEditor() {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.6);overflow:auto;padding:14px 14px calc(var(--thVEh,0px) + 20px);direction:rtl;font-family:Cairo,Inter,sans-serif';
    function paint() {
      d.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;padding:14px;max-width:460px;margin:0 auto"><b>🖱 الإرشاد · ' + REC.steps.length + ' خطوة</b><p style="font-size:12px;margin:6px 0">اكتب رسالة صغيرة لكل خطوة (بتظهر جنب العنصر عند الطالب). الخطوة من غير رسالة بتتعرض بالإشارة بس.</p>'
        + REC.steps.map(function (st, i) { return '<div style="border:1px solid #e5e7eb;border-radius:12px;padding:8px;margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:12px"><span>' + (i + 1) + '. ' + (st.kind === 'long' ? 'ضغطة مطولة' : 'ضغطة') + ' على: <b>' + esc(st.text || '(عنصر)') + '</b></span><a href="#" data-del="' + i + '" style="color:#dc2626">✕</a></div><input data-m="' + i + '" dir="auto" placeholder="رسالة الخطوة دي (أو سجّل صوت)" value="' + esc(st.msg) + '" style="width:100%;box-sizing:border-box;margin-top:6px;padding:8px;border:1px solid #ccc;border-radius:10px;font:inherit">' + micHtml('s' + i, st) + '</div>'; }).join('')
        + '<label style="font-size:12px">رسالة الإشعار</label><textarea data-main dir="auto" style="width:100%;box-sizing:border-box;min-height:70px;padding:8px;border:1px solid #ccc;border-radius:10px;font:inherit">' + esc(d._main || 'مدرّبك جهّزلك شرح خطوة بخطوة. دوس «ابدأ الإرشاد» وهيوريك.') + '</textarea>' + micHtml('main', d._mv || (d._mv = {}))
        + '<div style="display:flex;gap:8px;margin-top:10px"><button data-go style="flex:1;padding:10px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font:700 14px inherit">ابعت الإرشاد</button><button data-x style="flex:1;padding:10px;border:0;border-radius:10px;background:#e5e7eb;font:700 14px inherit">إلغاء</button></div><p data-st style="font-size:12px;margin:6px 0 0"></p></div>';
      micWire(d, function (k) { return k === 'main' ? d._mv : REC.steps[+k.slice(1)]; }, function () { var sc = d.scrollTop; paint(); d.scrollTop = sc; });
      d.querySelectorAll('[data-m]').forEach(function (i) { i.oninput = function () { REC.steps[+i.dataset.m].msg = i.value; }; });
      d.querySelector('[data-main]').oninput = function () { d._main = this.value; };
      d.querySelectorAll('[data-del]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); REC.steps.splice(+a.dataset.del, 1); if (!REC.steps.length) { d.remove(); return; } paint(); }; });
      d.querySelector('[data-x]').onclick = function () { if (!REC.steps.some(function (x) { return x.msg; }) || confirm('تلغي الإرشاد من غير إرسال؟')) d.remove(); };
      d.querySelector('[data-go]').onclick = async function () {
        var st = d.querySelector('[data-st]'), main = (d._main || d.querySelector('[data-main]').value).trim();
        st.textContent = 'جاري الإرسال…';
        try {
          var vs = [];
          for (var q = 0; q < REC.steps.length; q++) vs.push(REC.steps[q].blob ? await vUpload(REC.steps[q].blob, 's' + q) : null);
          var mv = d._mv && d._mv.blob ? await vUpload(d._mv.blob, 'main') : null;
          await api('notifications', 'POST', [{ trainee_id: ID, kind: 'message', title: '🖱 إرشاد من مدرّبك', body: main, meta: { category: 'general', persist: 'ack', voice: mv, guide: { steps: REC.steps.map(function (x, q) { return { page: x.page, chain: x.chain, text: x.text, kind: x.kind, msg: x.msg, voice: vs[q] }; }) } } }]);
          REC.steps = []; d.remove(); recPaint();
        } catch (e) { st.textContent = '❌ ' + e.message; }
      };
    }
    host().appendChild(d); paint();
  }
  async function save() {
    var c = collect(), m = ov.querySelector('[data-msg]');
    if (!c.ch.length) { m.textContent = 'مفيش تغيير.'; return; }
    m.textContent = 'جاري الحفظ…';
    try {
      await api('basic_info?id=eq.' + encodeURIComponent(ID), 'PATCH', c.body);
      Object.assign(row, c.body); dirty = false; m.textContent = 'اتحفظ ✓'; 
    } catch (e) { m.textContent = '❌ ' + e.message; }
  }
  async function open() {
    if (ov) return;
    ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:#0b1220;color:#e5e7eb;overflow:auto;direction:rtl;font-family:Cairo,Inter,sans-serif;padding:14px 14px 90px';
    ov.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:17px">👤 Profile · ' + esc(S.getItem('thVWname') || '') + '</b><button data-x style="background:#374151;color:#fff;border:0;border-radius:999px;width:34px;height:34px;font-size:16px">✕</button></div><p data-msg style="font-size:13px">جاري التحميل…</p><div data-body></div>';
    host().appendChild(ov);
    ov.querySelector('[data-x]').onclick = function () { close(); };
    try {
      var r = await api('basic_info?id=eq.' + encodeURIComponent(ID) + '&select=*'); row = r[0]; if (!row) throw new Error('الطالب مش موجود');
      var inp = 'width:100%;box-sizing:border-box;background:#111827;color:#fff;border:1px solid #374151;border-radius:10px;padding:8px;font:inherit';
      ov.querySelector('[data-body]').innerHTML = PFG.map(function (g) {
        return '<div style="background:#111827;border:1px solid #1f2937;border-radius:14px;padding:12px;margin-bottom:12px"><b>' + g[0] + '</b>' + g[1].map(function (f) {
          var k = f[0], v = row[k] == null ? '' : row[k], lab = '<label style="display:block;font-size:12px;opacity:.7;margin:10px 0 3px">' + esc(f[1]) + '</label>';
          if (f[2] === 'bool') return '<label style="display:flex;gap:8px;margin:10px 0"><input type="checkbox" data-pf="' + k + '"' + (v ? ' checked' : '') + '> ' + esc(f[1]) + '</label>';
          if (f[2] === 'area') return lab + '<textarea dir="auto" data-pf="' + k + '" style="' + inp + ';min-height:64px">' + esc(v) + '</textarea>';
          return lab + '<input dir="auto" data-pf="' + k + '" type="' + (f[2] === 'num' ? 'number' : f[2] === 'date' ? 'date' : 'text') + '"' + (f[2] === 'num' ? ' step="any"' : '') + ' value="' + esc(v) + '" style="' + inp + '">';
        }).join('') + '</div>';
      }).join('') + '<div style="position:fixed;right:14px;bottom:calc(var(--thVEh,0px) + 14px);padding:0"><button data-save style="padding:12px 22px;border:0;border-radius:999px;box-shadow:0 8px 26px rgba(0,0,0,.45);background:#0f766e;color:#fff;font:800 15px inherit">Save · حفظ</button></div>';
      ov.querySelector('[data-msg]').textContent = '';
      ov.addEventListener('input', function () { dirty = true; }); ov.addEventListener('change', function () { dirty = true; });
      ov.querySelector('[data-save]').onclick = save;
    } catch (e) { ov.querySelector('[data-msg]').textContent = '❌ ' + e.message; }
  }
  /* a new thing added for the student only raises a silent number on his sidebar button (no message, no question to you) */
  function logAdd(t, k, n) { if (!t || !k) return; try { if (k !== 'dash' && k !== 'compass') VE.track('add', t, 'add:' + t); } catch (e) { } var bd = {}; bd[k] = n || 1; api('notifications', 'POST', [{ trainee_id: ID, kind: 'badge', title: t, body: '', meta: { category: 'general', persist: '24h', silent: true, badge: bd } }]).catch(function () { }); }
  var VE = window.__VE = { on: true, id: ID, dirtyFns: [], rpc: async function (fn, args) {
    var r = await RF(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    var t = await r.text(), j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { }
    if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('خطأ ' + r.status)); return j;
  } };
  function toggle() {
    var b = document.getElementById('thVEtog');
    if (VE.on && VE.dirtyFns.some(function (f) { try { return f(); } catch (e) { return false; } }) && !confirm('فيه تعديلات ما اتطبّقتش. تقفل وضع التعديل من غير ما تطبّقها؟')) return;
    VE.on = !VE.on;
    b.style.background = VE.on ? '#f59e0b' : '#374151'; b.textContent = '🔧'; b.style.outline = VE.on ? '3px solid #fbbf24' : '';
    window.dispatchEvent(new Event('thve-toggle'));
  }
  /* ---------- 🧭 Compass editor: level, progress, stations, pace, tip, skills (incl. personal skills) ---------- */
  var LV = ['wood', 'bronze', 'gold', 'diamond', 'legend'], LVN = { wood: 'خشبي', bronze: 'برونزي', gold: 'ذهبي', diamond: 'ألماسي', legend: 'أسطوري' };
  var SKN = { creative: 'الملَكة الإبداعية', rasf: 'القدرة على الرصف', tone: 'التحكم في النبرة' };
  async function compassEditor() {
    if (document.getElementById('thVEcp')) return;
    var o = document.createElement('div'); o.id = 'thVEcp';
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:#0b1220;color:#e5e7eb;overflow:auto;direction:rtl;font-family:Cairo,Inter,sans-serif;padding:14px 14px calc(var(--thVEh,0px) + 96px)';
    o.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:17px">🧭 Compass · ' + esc(S.getItem('thVWname') || '') + '</b><button data-x style="background:#374151;color:#fff;border:0;border-radius:999px;width:34px;height:34px;font-size:16px">✕</button></div><p data-msg style="font-size:13px">جاري التحميل…</p><div data-body></div>';
    host().appendChild(o);
    var dirty = false, msg = o.querySelector('[data-msg]');
    function close() { if (dirty && !confirm('فيه تعديلات ما اتحفظتش. تقفل من غير حفظ؟')) return; o.remove(); }
    o.querySelector('[data-x]').onclick = close;
    try {
      var row = (await api('basic_info?id=eq.' + encodeURIComponent(ID) + '&select=level,level_note,path,skills'))[0];
      var cur = (await api('thabit_curriculum?id=eq.1&select=data'))[0];
      var levels = (cur && cur.data && cur.data.levels) || [];
      if (!row) throw new Error('الطالب مش موجود');
      var st = { level: row.level || 'wood', note: row.level_note || '', path: JSON.parse(JSON.stringify(row.path || {})), skills: JSON.parse(JSON.stringify(row.skills || {})) };
      st.path.milestones = st.path.milestones || {};
      var oldLevel = st.level, inp = 'width:100%;box-sizing:border-box;background:#111827;color:#fff;border:1px solid #374151;border-radius:10px;padding:8px;font:inherit', box = 'background:#111827;border:1px solid #1f2937;border-radius:14px;padding:12px;margin-bottom:12px', lab = 'display:block;font-size:12px;opacity:.7;margin:10px 0 3px';
      function partsOf() { var lv = levels.filter(function (l) { return l.key === st.level; })[0] || {}, ps = (st.path.track === 'practical' && lv.alt ? lv.alt : lv.parts) || [], od = (st.path.order || {})[st.level] || [];
        return ps.map(function (p, n) { var k = od.indexOf(p.id); return [k < 0 ? 1000 + n : k, p]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (z) { return z[1]; }); }
      function ie(i) { return 1 + (i.commit || []).length; }
      function calcPct() { var T = 0, D = 0, it = st.path.items || {}; partsOf().forEach(function (p) { var all = true; (p.items || []).forEach(function (i) { T += ie(i); if (it[i.id] === 'done') D += ie(i); else all = false; }); var c = (p.commit || []).length; T += c; if (all && (p.items || []).length) D += c; }); return T ? Math.round(D * 100 / T) : 0; }
      function paint() {
        var lv = levels.filter(function (l) { return l.key === st.level; })[0], ms = ((lv && lv.milestones) || []).filter(function (m) { return !m.removed; });
        o.querySelector('[data-body]').innerHTML =
          '<div style="' + box + '"><b>المستوى</b><label style="' + lab + '">المستوى الحالي</label><select data-f="level" style="' + inp + '">' + LV.map(function (k) { return '<option value="' + k + '"' + (k === st.level ? ' selected' : '') + '>' + LVN[k] + ' (' + k + ')</option>'; }).join('') + '</select>'
          + '<label style="' + lab + '">نسبة التقدّم في المستوى (%) — بتتحسب لوحدها من جهد العناصر اللي ثبتت: <b data-calc>' + calcPct() + '%</b>. اكتب رقم بس لو عايز تغيّرها بإيدك</label><input data-f="percent" type="number" min="0" max="100" value="' + (st.path.manual == null ? '' : st.path.manual) + '" placeholder="' + calcPct() + '" style="' + inp + '">'
          + '<label style="' + lab + '">ملاحظة على المستوى (بتظهر للطالب)</label><textarea dir="auto" data-f="note" style="' + inp + ';min-height:56px">' + esc(st.note) + '</textarea></div>'
          + partsOf().map(function (p, pn, arr) { var it = st.path.items || {}; return '<div style="' + box + '"><div style="display:flex;gap:6px;align-items:center"><b style="flex:1">' + esc(p.name) + '</b><button data-up="' + esc(p.id) + '" style="border:0;background:#1f2937;color:#fff;border-radius:8px;width:34px;height:30px"' + (pn === 0 ? ' disabled' : '') + '>▲</button><button data-dn="' + esc(p.id) + '" style="border:0;background:#1f2937;color:#fff;border-radius:8px;width:34px;height:30px"' + (pn === arr.length - 1 ? ' disabled' : '') + '>▼</button></div>' + (p.items || []).map(function (m) { var v = it[m.id] || ''; return '<label style="' + lab + ';margin-inline-start:18px">' + esc(m.t) + '</label><select data-it="' + esc(m.id) + '" style="' + inp + ';margin-inline-start:18px;width:calc(100% - 18px)">' + [['', 'لسه'], ['doing', 'شغالين عليه'], ['done', 'ثبت ✓']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; }).join('') + '</div>'; }).join('')
          + '<div style="' + box + '"><b>الوتيرة والنصيحة</b><label style="' + lab + '">الوتيرة</label><select data-f="pace" style="' + inp + '">' + [['', '— من غير —'], ['slow', 'محتاجين نزوّد الخطوة'], ['steady', 'ماشي بمعدل كويس'], ['fast', 'ماشي بسرعة حلوة']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (st.path.pace || '') ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'
          + '<label style="' + lab + '">نصيحة المدرّب</label><textarea dir="auto" data-f="tip" style="' + inp + ';min-height:56px">' + esc(st.path.tip || '') + '</textarea></div>'
          + '<div style="' + box + '"><b>المهارات</b>' + Object.keys(st.skills).map(function (k) { return '<div style="display:flex;gap:6px;align-items:end"><div style="flex:1"><label style="' + lab + '">' + esc(SKN[k] || k) + '</label><input dir="auto" data-sk="' + esc(k) + '" value="' + esc(st.skills[k]) + '" style="' + inp + '"></div><button data-skx="' + esc(k) + '" style="background:#7f1d1d;color:#fff;border:0;border-radius:10px;padding:9px 11px">✕</button></div>'; }).join('')
          + '<div style="display:flex;gap:6px;margin-top:12px"><input data-nsk placeholder="مهارة شخصية جديدة (الاسم)" dir="auto" style="' + inp + ';flex:1"><button data-add style="background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:0 14px;font-weight:800">+ ضيف</button></div>'
          + '<p style="font-size:11px;opacity:.6;margin:6px 0 0">المهارات الجاهزة: ' + Object.keys(SKN).map(function (k) { return '<a href="#" data-pre="' + k + '" style="color:#a78bfa">' + SKN[k] + '</a>'; }).join(' · ') + '</p></div>'
          + '<div style="position:fixed;right:14px;bottom:calc(var(--thVEh,0px) + 14px);padding:0"><button data-save style="padding:12px 22px;border:0;border-radius:999px;box-shadow:0 8px 26px rgba(0,0,0,.45);background:#0f766e;color:#fff;font:800 15px inherit">Save · حفظ</button></div>';
        wire();
      }
      function pull() {
        var g = function (q) { return o.querySelector(q); }, v;
        if ((v = g('[data-f=level]'))) st.level = v.value;
        if ((v = g('[data-f=percent]'))) { if (v.value === '') delete st.path.manual; else st.path.manual = Math.max(0, Math.min(100, +v.value)); }
        if ((v = g('[data-f=note]'))) st.note = v.value.trim();
        if ((v = g('[data-f=pace]'))) { if (v.value) st.path.pace = v.value; else delete st.path.pace; }
        if ((v = g('[data-f=tip]'))) { if (v.value.trim()) st.path.tip = v.value.trim(); else delete st.path.tip; }
        var md = st.path.idates = st.path.idates || {}, td0 = new Date().toLocaleDateString('en-CA'); st.path.items = st.path.items || {};
        o.querySelectorAll('[data-it]').forEach(function (e) { var k = e.dataset.it; if (e.value) st.path.items[k] = e.value; else delete st.path.items[k]; if (e.value === 'done') { if (!md[k]) md[k] = td0; } else delete md[k]; });
        o.querySelectorAll('[data-sk]').forEach(function (e) { st.skills[e.dataset.sk] = e.value; });
      }
      function wire() {
        o.querySelector('[data-f=level]').onchange = function () { pull(); dirty = true; paint(); };
        o.querySelectorAll('input,select,textarea').forEach(function (e) { e.addEventListener('input', function () { dirty = true; }); });
        o.querySelectorAll('[data-it]').forEach(function (e) { e.addEventListener('change', function () { pull(); var c = o.querySelector('[data-calc]'), f = o.querySelector('[data-f=percent]'); if (c) c.textContent = calcPct() + '%'; if (f) f.placeholder = calcPct(); }); });
        function mv(id, d) { pull(); var ids = partsOf().map(function (p) { return p.id; }), k = ids.indexOf(id), t = k + d; if (k < 0 || t < 0 || t >= ids.length) return; ids.splice(t, 0, ids.splice(k, 1)[0]); (st.path.order = st.path.order || {})[st.level] = ids; dirty = true; paint(); }
        o.querySelectorAll('[data-up]').forEach(function (b) { b.onclick = function () { mv(b.dataset.up, -1); }; });
        o.querySelectorAll('[data-dn]').forEach(function (b) { b.onclick = function () { mv(b.dataset.dn, 1); }; });
        o.querySelector('[data-add]').onclick = function () { pull(); var n = o.querySelector('[data-nsk]').value.trim(); if (n && !(n in st.skills)) { st.skills[n] = ''; dirty = true; paint(); } };
        o.querySelectorAll('[data-skx]').forEach(function (b) { b.onclick = function () { pull(); delete st.skills[b.dataset.skx]; dirty = true; paint(); }; });
        o.querySelectorAll('[data-pre]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); pull(); if (!(a.dataset.pre in st.skills)) { st.skills[a.dataset.pre] = ''; dirty = true; paint(); } }; });
        o.querySelector('[data-save]').onclick = save;
      }
      async function save() {
        pull(); msg.textContent = 'جاري الحفظ…';
        var today = new Date().toLocaleDateString('en-CA'), ch = [];
        if (st.level !== oldLevel) {
          var hi = st.path.history = st.path.history || [], a = LV.indexOf(oldLevel), b = LV.indexOf(st.level);
          if (b > a) hi.push({ level: oldLevel, from: st.path.since || today, to: today }); else st.path.history = hi.filter(function (h) { return LV.indexOf(h.level) < b; });
          st.path.since = today; ch.push('المستوى ← ' + LVN[st.level]);
        }
        st.path.percent = st.path.manual != null ? st.path.manual : calcPct();
        if ((row.path || {}).percent !== st.path.percent) ch.push('نسبة التقدّم ' + st.path.percent + '%');
        if (JSON.stringify((row.path || {}).items || {}) !== JSON.stringify(st.path.items || {}) || JSON.stringify((row.path || {}).order || {}) !== JSON.stringify(st.path.order || {})) ch.push('عناصر المنهج وترتيبها');
        if ((row.path || {}).pace !== st.path.pace || (row.path || {}).tip !== st.path.tip) ch.push('الوتيرة والنصيحة');
        if (JSON.stringify(row.skills || {}) !== JSON.stringify(st.skills)) ch.push('المهارات');
        if ((row.level_note || '') !== st.note) ch.push('ملاحظة المستوى');
        if (!ch.length) { msg.textContent = 'مفيش تغيير.'; return; }
        try {
          await api('basic_info?id=eq.' + encodeURIComponent(ID), 'PATCH', { level: st.level, level_note: st.note || null, path: st.path, skills: st.skills });
          row = { level: st.level, level_note: st.note, path: JSON.parse(JSON.stringify(st.path)), skills: JSON.parse(JSON.stringify(st.skills)) }; oldLevel = st.level;
          dirty = false; msg.textContent = 'اتحفظ ✓';
        } catch (e) { msg.textContent = '❌ ' + e.message; }
      }
      msg.textContent = ''; paint();
    } catch (e) { msg.textContent = '❌ ' + e.message; }
  }

  /* ---------- ⏱ Punch: session timer. Step 2 = button + timer + 1h alert + auto-pause. Saving the session = Step 3 ---------- */
  var HOUR = 3600000, GRACE = 600000, STALE = 30000, PK = 'thVEpunch:' + ID, PL = 'thVEpunchLast:' + ID;
  var P = { st: 'idle', startAt: 0, acc: 0, since: 0, next: HOUR, alertAt: 0, split: false };
  try { var sv = JSON.parse(localStorage.getItem(PK) || 'null'); if (sv && sv.st) { P = Object.assign(P, sv); P.split = false; } } catch (e) { }
  var pSave = function () { try { localStorage.setItem(PK, JSON.stringify(P)); } catch (e) { } };
  var pEl = function () { return P.acc + (P.st === 'run' ? Date.now() - P.since : 0); };
  var pFmt = function (ms) { var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(h) + ':' + z(m) + ':' + z(s % 60); };
  function pToast(t) {
    var o = document.getElementById('thVEtoast'); if (o) o.remove();
    var d = document.createElement('div'); d.id = 'thVEtoast'; d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--thVEh,0px) + 10px);z-index:2147483646;background:#111827;color:#fff;border:1px solid #374151;border-radius:12px;padding:9px 14px;font:700 13px Cairo,Inter,sans-serif;direction:rtl;max-width:calc(100vw - 20px);text-align:center';
    host().appendChild(d); setTimeout(function () { if (d.parentNode) d.remove(); }, 6000);
  }
  function pAlertClose() { var a = document.getElementById('thVEal'); if (a) a.remove(); }
  function pAlertShow() {
    if (document.getElementById('thVEal')) return;
    if (!P.alertAt) { P.alertAt = Date.now(); pSave(); try { if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) { } }
    var d = document.createElement('div'); d.id = 'thVEal';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:Cairo,Inter,sans-serif';
    d.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;padding:16px;max-width:380px;width:100%;text-align:center"><b style="font-size:17px">⏱ عدّى ' + pFmt(P.next).slice(0, 5) + ' ساعة</b>'
      + '<p style="font-size:13px;color:#555;margin:8px 0 14px">لو ما ردّيتش خلال 10 دقايق هوقّف التايمر لوحدي.</p>'
      + '<div style="display:flex;gap:8px"><button data-a="go" style="flex:1;padding:10px;border:0;border-radius:10px;background:#16a34a;color:#fff;font:800 13px Cairo,sans-serif">كمّل</button>'
      + '<button data-a="pause" style="flex:1;padding:10px;border:0;border-radius:10px;background:#d97706;color:#fff;font:800 13px Cairo,sans-serif">⏸ Pause</button>'
      + '<button data-a="end" style="flex:1;padding:10px;border:0;border-radius:10px;background:#dc2626;color:#fff;font:800 13px Cairo,sans-serif">⏹ End</button></div></div>';
    d.onclick = function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'go') { P.next += HOUR; P.alertAt = 0; pSave(); pAlertClose(); }
      else if (a === 'pause') { pAlertClose(); pPause(); }
      else { pAlertClose(); pEnd(); }
    };
    host().appendChild(d);
  }
  /* one session system: the View punch also writes the shared session_live row (same one the admin panel's timer / 🧩 / review use) */
  function cNow() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Cairo' })); }
  function c2(n) { return (n < 10 ? '0' : '') + n; }
  function cDay() { var c = cNow(); return c.getFullYear() + '-' + c2(c.getMonth() + 1) + '-' + c2(c.getDate()); }
  function cHms() { var c = cNow(); return c2(c.getHours()) + ':' + c2(c.getMinutes()) + ':' + c2(c.getSeconds()); }
  async function liveStart() {
    try {
      var d = cDay(), ex = await api('session_live?select=id&trainee_id=eq.' + ID + '&day=eq.' + d + '&status=in.(running,pending)');
      if (ex && ex.length) return;
      var a = await api('daily_supply?select=session_number&trainee_id=eq.' + ID + '&order=session_number.desc.nullslast&limit=1'), b = await api('session_live?select=session_number&trainee_id=eq.' + ID + '&status=in.(running,pending,done)&order=session_number.desc.nullslast&limit=1');
      var n = Math.max((a && a[0] && +a[0].session_number) || 0, (b && b[0] && +b[0].session_number) || 0) + 1;
      var sa = new Date(new Date(P.startAt || Date.now()).toLocaleString('en-US', { timeZone: 'Africa/Cairo' })); await api('session_live', 'POST', { trainee_id: ID, day: d, session_number: n, start_time: c2(sa.getHours()) + ':' + c2(sa.getMinutes()) + ':' + c2(sa.getSeconds()) }); setTimeout(function () { try { VE.reqDot(); } catch (e) { } }, 900);
    } catch (e) { }
  }
  async function liveEnd() {
    try {
      var d = cDay(), rows = await api('session_live?select=*&trainee_id=eq.' + ID + '&status=eq.running&order=id.desc&limit=1'), r = rows && rows[0]; if (!r) return;
      var en = cHms(); var ps = (r.paused_s || 0) + (r.paused_at ? Math.max(0, Math.round((Date.now() - new Date(r.paused_at)) / 1000)) : 0);
      if (ps > 0) { var ec = cNow(); ec.setSeconds(ec.getSeconds() - ps); en = c2(ec.getHours()) + ':' + c2(ec.getMinutes()) + ':' + c2(ec.getSeconds()); } /* paused minutes are not counted */
      await api('session_live?id=eq.' + r.id, 'PATCH', { end_time: en, status: 'pending', ask_at: null, paused_at: null, updated_at: new Date().toISOString() });
      var sm = /^(\d+):(\d+)/.exec(r.start_time), em = /^(\d+):(\d+)/.exec(en), mn = sm && em ? (+em[1] * 60 + +em[2]) - (+sm[1] * 60 + +sm[2]) : 0;
      if (mn > 0) {
        var bd = { session_number: r.session_number, start_time: r.start_time.slice(0, 5), end_time: en.slice(0, 5), total_minutes: mn, parts_count: 1, session_type: 'mono' };
        try { /* the Revision number (if the review was finished today) and Attendance (10 when we started on time) are filled in; both can be edited later */
          var rp = await api('revision_plan?trainee_id=eq.' + ID + '&status=eq.reviewed&reviewed_day=eq.' + r.day + '&order=id.desc&limit=1'); if (rp && rp[0] && rp[0].score != null) bd.revision = String(rp[0].score);
          var bi = await api('basic_info?select=session_time&id=eq.' + ID), mt = /(\d{1,2}):(\d{2})\s*([AP]M)?/i.exec(String((bi && bi[0] && bi[0].session_time) || ''));
          if (mt) { var hh = +mt[1], ap = (mt[3] || '').toUpperCase(); if (ap === 'PM' && hh < 12) hh += 12; if (ap === 'AM' && hh === 12) hh = 0; var sch = hh * 60 + +mt[2], sm0 = /^(\d+):(\d+)/.exec(r.start_time), st0 = +sm0[1] * 60 + +sm0[2]; if (st0 <= sch + 15) bd.attendance = 10; }
        } catch (e) { }
        var ex = await api('daily_supply?select=id&trainee_id=eq.' + ID + '&supply_date=eq.' + r.day + '&limit=1');
        if (ex && ex[0]) { delete bd.attendance; await api('daily_supply?id=eq.' + ex[0].id, 'PATCH', bd); } else await api('daily_supply', 'POST', Object.assign({ trainee_id: ID, supply_date: r.day }, bd));
      }
    } catch (e) { }
  }
  /* a session already running (started from the admin panel, auto punch-in or another tab): continue it here instead of offering Punch again */
  async function adoptLive() {
    try {
      if (P.st !== 'idle' && P.live) return;   /* an older local timer (started before sessions were shared) is re-synced to the real start */
      var rows = await api('session_live?select=day,start_time&trainee_id=eq.' + ID + '&status=eq.running&order=id.desc&limit=1'), r = rows && rows[0]; if (!r) return;
      var el = Math.max(0, cNow().getTime() - new Date(r.day + 'T' + r.start_time).getTime());
      P = { st: 'run', startAt: Date.now() - el, acc: 0, since: Date.now() - el, next: HOUR * (Math.floor(el / HOUR) + 1), alertAt: 0, split: false, live: true }; pSave(); pPaint();
    } catch (e) { }
  }
  /* opening the View page near his session time punches in by itself (no need to press Punch) */
  async function autoPunch() {
    return; /* punch in is never automatic any more: the app asks first ("session time started - punch in?") */
    try {
      if (P.st !== 'idle') return;
      var r = await api('basic_info?select=session_time,first_session,days_a_week,status_as_of_today&id=eq.' + ID); r = r && r[0]; if (!r) return;
      var m = /(\d{1,2}):(\d{2})\s*([AP]M)?/i.exec(String(r.session_time || '')); if (!m) return;
      var h = +m[1], ap = (m[3] || '').toUpperCase(); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
      var t = h * 60 + +m[2], c = cNow(), nm = c.getHours() * 60 + c.getMinutes(); if (nm < t - 30 || nm > t + 180) return;
      var d = cDay(), ex = await api('session_live?select=id&trainee_id=eq.' + ID + '&day=eq.' + d + '&status=neq.dropped'), sp = await api('daily_supply?select=start_time,session_number,total_minutes&trainee_id=eq.' + ID + '&supply_date=eq.' + d);
      if ((ex && ex.length) || (sp && sp.some(function (q) { return q.start_time || q.session_number || q.total_minutes; }))) return;
      if (P.st === 'idle') { pIn(); pToast('بدأت الجلسة تلقائي ⏱'); }
    } catch (e) { }
  }
  function pIn() { P = { st: 'run', startAt: Date.now(), acc: 0, since: Date.now(), next: HOUR, alertAt: 0, split: false, live: true }; pSave(); pPaint(); liveStart(); setTimeout(function () { try { VE.flagsAuto(); } catch (e) { } }, 600); }
  async function livePause(on) { /* pause/resume lives on the shared session_live row, so the admin Open tab and the app count the same minutes */
    try {
      var rows = await api('session_live?select=id,paused_at,paused_s&trainee_id=eq.' + ID + '&status=eq.running&order=id.desc&limit=1'), r = rows && rows[0]; if (!r) return; var now = new Date();
      if (on) { if (!r.paused_at) await api('session_live?id=eq.' + r.id, 'PATCH', { paused_at: now.toISOString() }); }
      else if (r.paused_at) { var add = Math.max(0, Math.round((now - new Date(r.paused_at)) / 1000)); await api('session_live?id=eq.' + r.id, 'PATCH', { paused_s: (r.paused_s || 0) + add, paused_at: null }); }
    } catch (e) { }
  }
  function pPause() { livePause(true); P.note = ''; P.acc = pEl(); P.st = 'pause'; P.split = false; P.alertAt = 0; pSave(); pPaint(); }
  function pResume() { livePause(false); P.note = ''; P.since = Date.now(); P.st = 'run'; P.split = false; pSave(); pPaint(); }
  function pEnd() {
    var ms = pEl(), rec = { startAt: P.startAt, endAt: Date.now(), ms: ms };
    try { localStorage.setItem(PL, JSON.stringify(rec)); } catch (e) { }
    P = { st: 'idle', startAt: 0, acc: 0, since: 0, next: HOUR, alertAt: 0, split: false }; pSave(); pAlertClose(); pPaint(); liveEnd();
    pToast('الجلسة خلصت · ' + pFmt(ms)); setTimeout(function () { try { VE.nextRev(); } catch (e) { } }, 900);
  }
  function pAuto() { /* nobody answered: pause, and don't count the minutes nobody was there */
    livePause(true);
    var ms = Math.min(pEl(), P.next); pAlertClose(); P.acc = ms; P.st = 'pause'; P.alertAt = 0; P.split = false; pSave(); pPaint();
    P.note = 'في جلسة مفتوحة · التايمر اتوقّف لوحده عند ' + pFmt(ms) + ' (محدّش رد)'; pSave(); pPaint();
  }
  function pStale(last) { /* page was closed, locked, or left: stop at the last moment we really saw it alive */
    pAlertClose(); var ms = P.acc + Math.max(0, last - P.since);
    P.acc = ms; P.st = 'pause'; P.alertAt = 0; P.split = false;
    P.note = 'في جلسة مفتوحة · اتوقّفت تلقائي عند ' + pFmt(ms) + ' لما الصفحة اتقفلت أو اتساب'; pSave(); pPaint();
  }
  var wl = null;
  function pWake() { try { if (P.st === 'run' && !document.hidden && navigator.wakeLock && !wl) { navigator.wakeLock.request('screen').then(function (l) { wl = l; l.addEventListener('release', function () { wl = null; }); }).catch(function () { }); } else if (P.st !== 'run' && wl) { wl.release(); wl = null; } } catch (e) { } }
  function pTick() {
    if (document.hidden) return;
    if (P.st === 'run') {
      var last = P.beat || P.since; if (Date.now() - last > STALE && !P.live) { pStale(last); return; }   /* a live session keeps counting wall time, same as the admin panel's timer */
      P.beat = Date.now(); pSave();
      if (!P.alertAt && pEl() >= P.next) pAlertShow();
      if (P.alertAt) { if (Date.now() - P.alertAt >= GRACE) pAuto(); else pAlertShow(); }
    }
    pPaint();
  }
  function pBtn(id, txt, bg, fn) {
    var b = document.createElement('button'); b.type = 'button'; if (id) b.id = id; b.textContent = txt;
    b.style.cssText = 'background:' + bg + ';color:#fff;border:0;flex:1;padding:9px 12px;font:800 13px Cairo,Inter,sans-serif;text-align:center'; b.onclick = fn; return b;
  }
  function pPaint() {
    var w = document.getElementById('thVEpw'); if (!w) return;
    var split = P.st === 'pause' || P.split, key = P.st + (split ? 's' : '');
    if (w.getAttribute('data-k') !== key) {
      w.setAttribute('data-k', key); w.innerHTML = '';
      if (P.st === 'idle') w.appendChild(pBtn('thVEpt', '▶ Punch', '#16a34a', pIn));
      else if (P.st === 'run' && !split) w.appendChild(pBtn('thVEpt', '', '#0d9488', function () { P.split = true; pPaint(); setTimeout(function () { if (P.split && P.st === 'run') { P.split = false; pPaint(); } }, 6000); }));
      else if (P.st === 'run') { w.appendChild(pBtn('thVEpt', '', '#d97706', pPause)); w.appendChild(pBtn('thVEpe', '⏹ End', '#dc2626', pEnd)); }
      else { w.appendChild(pBtn('thVEpt', '', '#16a34a', pResume)); w.appendChild(pBtn('thVEpe', '⏹ End', '#dc2626', pEnd)); }
    }
    var n = document.getElementById('thVEnote');
    if (P.note && P.st !== 'run') { if (!n) { n = document.createElement('div'); n.id = 'thVEnote'; n.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--thVEh,0px) + 10px);z-index:2147483646;background:#111827;color:#fff;border:1px solid #374151;border-radius:12px;padding:9px 14px;font:700 13px Cairo,Inter,sans-serif;direction:rtl;width:calc(100vw - 24px);max-width:420px;box-sizing:border-box;text-align:center;line-height:1.6'; host().appendChild(n); } n.textContent = P.note; } else if (n) n.remove();
    pWake();
    var t = document.getElementById('thVEpt');
    if (t && P.st === 'run') t.textContent = (split ? '⏸ Pause · ' : '⏱ ') + pFmt(pEl());
    else if (t && P.st === 'pause') t.textContent = '▶ Resume · ' + pFmt(pEl());
  }

  /* ---------- 🎵 Dandana: admin adds whole sentences (Arabic + English, optional voice) in the student's own popup ---------- */
  async function uploadAudio(blob, folder) {
    var ext = /mp4/.test(blob.type) ? 'm4a' : 'webm', path = folder + '/' + ID + '/' + Date.now() + '.' + ext;
    var r = await RF(SB + '/storage/v1/object/audio-files/' + path, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': (blob.type || 'audio/webm').split(';')[0], 'x-upsert': 'true' }, body: blob });
    if (!r.ok) { var j = null; try { j = await r.json(); } catch (e) { } throw new Error((j && (j.message || j.error)) || ('رفع الصوت فشل ' + r.status)); }
    return SB + '/storage/v1/object/public/audio-files/' + path;
  }
  VE.yesno = function (msg, yl, nl) {
    return new Promise(function (res) {
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:Cairo,Inter,sans-serif';
      d.innerHTML = '<div style="background:#1b1f2b;color:#ece8df;border-radius:18px;padding:18px;max-width:340px;width:100%;text-align:center"><div style="font:700 15px/1.7 inherit;margin-bottom:14px">' + esc(msg) + '</div><div style="display:flex;gap:10px"><button data-y style="flex:1;padding:11px;border:0;border-radius:12px;background:#ef4444;color:#fff;font:800 14px inherit">' + esc(yl || 'أيوه، امسح') + '</button><button data-n style="flex:1;padding:11px;border:0;border-radius:12px;background:#374151;color:#fff;font:800 14px inherit">' + esc(nl || 'لأ') + '</button></div></div>';
      host().appendChild(d); d.querySelector('[data-y]').onclick = function () { d.remove(); res(true); }; d.querySelector('[data-n]').onclick = function () { d.remove(); res(false); };
    });
  };
  VE.logAdd = logAdd; VE.api = api; VE.refresh = function () { window.dispatchEvent(new Event('thve-refresh')); };
  /* admin-only things are amber so they are never mistaken for what the student sees */
  VE.dandanaAdd = function () {
    var ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.6);overflow:auto;padding:14px;direction:rtl';
    ov.innerHTML = '<div class="c" style="position:relative;max-width:460px;margin:0 auto;background:#1b1f2b;color:#ece8df;border-radius:18px;padding:14px;overflow:auto"><button type="button" data-x style="position:absolute;top:10px;left:10px;border:0;background:rgba(255,255,255,.14);color:inherit;border-radius:50%;width:30px;height:30px">✕</button><h3 style="margin:0 0 8px;font:800 15px Cairo,sans-serif">🎵 دندنة</h3></div>';
    host().appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-x]')) ov.remove(); });
    VE.dandanaTools(ov, function () { ov.remove(); VE.refresh(); });
  };
  /* words & sounds: a cell = lines "English | Arabic". The 🎙 between the two fields: tap = recording goes to words_table (everyone), long-press = choose voice note (this cell only) */
  var wkey = function (w) { return String(w).toLowerCase().replace(/[.,\/#!$%^&*;:{}=\-_`~()?'"“”‘’]/g, '').replace(/\s+/g, ' ').trim(); };
  /* insert-or-replace by the exact word OR its key (the primary key is the exact word, so a duplicate must update, never insert) */
  async function putWord(word, url) {
    word = String(word).trim(); var k = wkey(word);
    var ex = await api('words_table?word=eq.' + encodeURIComponent(word) + '&select=word&limit=1');
    if (!(ex && ex.length)) ex = await api('words_table?word_key=eq.' + encodeURIComponent(k) + '&select=word&limit=1');
    if (ex && ex.length) await api('words_table?word=eq.' + encodeURIComponent(ex[0].word), 'PATCH', { audio_url: url });
    else { try { await api('words_table', 'POST', { word: word, audio_url: url }); } catch (e) { if (/409|duplicate|unique/i.test(String(e && e.message))) await api('words_table?word=eq.' + encodeURIComponent(word), 'PATCH', { audio_url: url }); else throw e; } }
  }
  VE.putWord = putWord;
  async function saveAudio(en, blob, mode, dte) {
    var k0 = wkey(en);
    if (mode === 'word') {
      await putWord(en, await uploadAudio(blob, 'words'));
      return '✓ «' + en + '» اتحفظت في الـ Word table.';
    }
    var vu = await uploadAudio(blob, 'voice');
    await api('voice_notes', 'POST', { trainee_id: ID, scope: dte + '|qol', word: en, occ: 0, start_idx: -1, audio_url: vu, status: 'active', trainee_name: S.getItem('thVWname') || null });
    return '✓ Voice note على «' + en + '».';
  }
  /* ===== packs: ready-made sets of words / sentences (NATO alphabet, feelings, family …) you can pour into a cell ===== */
  function packSheet(kind, onPick) {
    var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;font-family:Cairo,Inter,sans-serif';
    var packs = [], cur = null, sel = {}, kd = kind || 'words', msg = '';
    var box = document.createElement('div'); box.style.cssText = 'background:#1b1f2b;color:#ece8df;border-radius:20px;padding:16px;max-width:460px;width:100%;max-height:calc(100vh - 40px);overflow:auto;box-sizing:border-box;position:relative'; d.appendChild(box);
    var B = 'border:0;border-radius:10px;padding:9px 12px;font:800 13px inherit;cursor:pointer';
    async function load() { try { packs = await api('word_packs?select=*&order=sort.asc,id.asc') || []; } catch (e) { msg = '❌ ' + e.message; } paint(); }
    function items() { return cur ? (cur.items || []) : []; }
    function paint() {
      var kids = packs.filter(function (p) { return p.kind === kd; });
      var h = '<button type="button" data-x style="position:absolute;top:8px;left:10px;border:0;background:rgba(148,163,184,.2);color:inherit;width:30px;height:30px;border-radius:50%;font-size:18px">×</button><b style="display:block;text-align:center;margin-bottom:10px">⬇ Export · ' + (kd === 'words' ? 'باكتس الكلمات' : 'باكتس الجمل') + '</b>'
        + '<div style="display:flex;gap:6px;margin-bottom:10px"><button type="button" data-kd="words" style="' + B + ';flex:1;background:' + (kd === 'words' ? '#7c3aed' : '#374151') + ';color:#fff">كلمات</button><button type="button" data-kd="sentences" style="' + B + ';flex:1;background:' + (kd === 'sentences' ? '#7c3aed' : '#374151') + ';color:#fff">جمل</button></div>';
      if (!cur) {
        h += kids.map(function (p) { return '<button type="button" data-pk="' + p.id + '" style="' + B + ';display:flex;justify-content:space-between;width:100%;margin:4px 0;background:#232a3b;color:#ece8df"><span dir="auto">' + esc(p.name) + '</span><span style="opacity:.6">' + (p.items || []).length + '</span></button>'; }).join('') || '<p style="font-size:12px;opacity:.7">مفيش باكتس هنا لسه.</p>';
        h += '<button type="button" data-new style="' + B + ';width:100%;margin-top:8px;background:#0f766e;color:#fff">+ باكت جديد</button>';
      } else {
        var its = items(), n = its.filter(function (x, i) { return sel[i]; }).length;
        h += '<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px"><button type="button" data-back style="' + B + ';background:#374151;color:#fff">→</button><b dir="auto" style="flex:1">' + esc(cur.name) + '</b><button type="button" data-edit style="' + B + ';background:#374151;color:#fff">✎</button></div>'
          + '<div style="font-size:11px;opacity:.65;margin-bottom:6px">دوس على أي عنصر لتحديده، أو دوس مطوّل وامشي بإيدك على اللي عايزه. بينزلوا بنفس ترتيبهم هنا.</div>'
          + '<div data-grid style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;touch-action:pan-y">' + its.map(function (x, i) { return '<div data-pi="' + i + '" style="padding:9px;border-radius:10px;border:1px solid ' + (sel[i] ? '#34d399' : '#374151') + ';background:' + (sel[i] ? 'rgba(52,211,153,.18)' : '#232a3b') + ';-webkit-user-select:none;user-select:none"><div dir="auto" style="font-weight:700;font-size:13px">' + esc(x.en || '') + '</div><div dir="auto" style="font-size:12px;opacity:.7">' + esc(x.ar || '') + '</div></div>'; }).join('') + '</div>'
          + '<div style="display:flex;gap:6px;margin-top:10px"><button type="button" data-all style="' + B + ';background:#374151;color:#fff">الكل</button><button type="button" data-none style="' + B + ';background:#374151;color:#fff">مسح</button><button type="button" data-go style="' + B + ';flex:1;background:#34d399;color:#06281b"' + (n ? '' : ' disabled') + '>نزّل المختار (' + n + ')</button></div>';
      }
      h += '<div style="text-align:center;font-size:12px;margin-top:8px">' + esc(msg) + '</div>';
      var sc = box.scrollTop; box.innerHTML = h; box.scrollTop = sc; wire();
    }
    function wire() {
      var q = function (s) { return box.querySelector(s); };
      q('[data-x]').onclick = function () { d.remove(); };
      box.querySelectorAll('[data-kd]').forEach(function (b) { b.onclick = function () { kd = b.dataset.kd; cur = null; sel = {}; paint(); }; });
      box.querySelectorAll('[data-pk]').forEach(function (b) { b.onclick = function () { cur = packs.filter(function (p) { return String(p.id) === b.dataset.pk; })[0]; sel = {}; paint(); }; });
      var nb = q('[data-new]'); if (nb) nb.onclick = function () { editPack(null); };
      var bk = q('[data-back]'); if (bk) bk.onclick = function () { cur = null; sel = {}; paint(); };
      var ed = q('[data-edit]'); if (ed) ed.onclick = function () { editPack(cur); };
      var al = q('[data-all]'); if (al) al.onclick = function () { items().forEach(function (x, i) { sel[i] = true; }); paint(); };
      var no = q('[data-none]'); if (no) no.onclick = function () { sel = {}; paint(); };
      var go = q('[data-go]'); if (go) go.onclick = function () { var out = items().filter(function (x, i) { return sel[i]; }); d.remove(); onPick(out); };
      var g = q('[data-grid]'); if (!g) return;
      var cells = [].slice.call(g.querySelectorAll('[data-pi]')), t = null, drag = false, mode = true;
      function paintCell(c) { var i = c.dataset.pi; c.style.borderColor = sel[i] ? '#34d399' : '#374151'; c.style.background = sel[i] ? 'rgba(52,211,153,.18)' : '#232a3b'; var b = q('[data-go]'); if (b) { var n = Object.keys(sel).filter(function (k) { return sel[k]; }).length; b.textContent = 'نزّل المختار (' + n + ')'; b.disabled = !n; } }
      function at(e) { var el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest ? el.closest('[data-pi]') : null; }
      cells.forEach(function (c) {
        c.onpointerdown = function (e) { var i = c.dataset.pi, x0 = e.clientX, y0 = e.clientY; drag = false; clearTimeout(t); t = setTimeout(function () { drag = true; mode = !sel[i]; sel[i] = mode; paintCell(c); try { g.style.touchAction = 'none'; c.setPointerCapture(e.pointerId); } catch (z) { } if (navigator.vibrate) try { navigator.vibrate(15); } catch (z) { } }, 380); c._m = function (m) { if (!drag && (Math.abs(m.clientX - x0) > 8 || Math.abs(m.clientY - y0) > 8)) clearTimeout(t); }; };
        c.onpointermove = function (e) { if (c._m) c._m(e); if (!drag) return; e.preventDefault(); var o = at(e); if (o && !!sel[o.dataset.pi] !== mode) { sel[o.dataset.pi] = mode; paintCell(o); } };
        c.onpointerup = c.onpointercancel = function () { clearTimeout(t); g.style.touchAction = 'pan-y'; if (!drag) { var i = c.dataset.pi; sel[i] = !sel[i]; paintCell(c); } drag = false; };
      });
    }
    function editPack(p) {
      var kdx = p ? p.kind : kd;
      box.innerHTML = '<b style="display:block;text-align:center;margin-bottom:8px">' + (p ? '✎ تعديل الباكت' : '+ باكت جديد') + '</b><input data-n dir="auto" placeholder="اسم الباكت" value="' + esc(p ? p.name : '') + '" style="width:100%;box-sizing:border-box;background:#0b1220;color:#fff;border:1px solid #374151;border-radius:8px;padding:8px;font:inherit;margin-bottom:8px">'
        + '<textarea data-t dir="auto" placeholder="كل عنصر في سطر:  English | عربي" style="width:100%;box-sizing:border-box;min-height:200px;background:#0b1220;color:#fff;border:1px solid #374151;border-radius:8px;padding:8px;font:inherit">' + esc(p ? (p.items || []).map(function (x) { return (x.en || '') + ' | ' + (x.ar || ''); }).join('\n') : '') + '</textarea>'
        + '<div style="display:flex;gap:6px;margin-top:8px"><button type="button" data-s style="' + B + ';flex:1;background:#34d399;color:#06281b">حفظ</button><button type="button" data-c style="' + B + ';flex:1;background:#374151;color:#fff">رجوع</button>' + (p ? '<button type="button" data-d style="' + B + ';background:#ef4444;color:#fff">مسح</button>' : '') + '</div><div data-m style="text-align:center;font-size:12px;margin-top:6px"></div>';
      box.querySelector('[data-c]').onclick = paint;
      box.querySelector('[data-s]').onclick = async function () {
        var nm = box.querySelector('[data-n]').value.trim(), its = box.querySelector('[data-t]').value.split('\n').map(function (l) { l = l.trim(); if (!l) return null; var k = l.indexOf('|'); return k < 0 ? { en: l, ar: '' } : { en: l.slice(0, k).trim(), ar: l.slice(k + 1).trim() }; }).filter(Boolean), m = box.querySelector('[data-m]');
        if (!nm) { m.textContent = 'اكتب اسم الباكت.'; return; }
        try { if (p) { await api('word_packs?id=eq.' + p.id, 'PATCH', { name: nm, items: its }); p.name = nm; p.items = its; } else { var r = await api('word_packs', 'POST', { name: nm, kind: kdx, items: its, sort: 100 + packs.length }); if (r && r[0]) { packs.push(r[0]); cur = r[0]; } } sel = {}; msg = 'اتحفظ ✓'; paint(); } catch (e) { m.textContent = '❌ ' + e.message; }
      };
      var dl = box.querySelector('[data-d]'); if (dl) dl.onclick = function () { VE.yesno('تمسح الباكت ده؟').then(async function (ok) { if (!ok) return; try { await api('word_packs?id=eq.' + p.id, 'DELETE'); packs = packs.filter(function (z) { return z.id !== p.id; }); cur = null; sel = {}; paint(); } catch (e) { msg = '❌ ' + e.message; paint(); } }); };
    }
    host().appendChild(d); load();
  }
  /* real translation (free MyMemory API), used to fill the other field while typing */
  var TRC = {};
  async function trans(text, from, to) {
    var k = from + '|' + to + '|' + text; if (TRC[k] != null) return TRC[k];
    var r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + from + '|' + to); var j = await r.json(), t = j && j.responseData && j.responseData.translatedText;
    if (!t || /MYMEMORY WARNING|INVALID|QUERY LENGTH/i.test(t)) throw new Error('الترجمة مش متاحة دلوقتي'); return (TRC[k] = t);
  }
  var wvoice = {};
  async function voiceOf(word) {
    var k = wkey(word); if (wvoice[k] !== undefined) return wvoice[k];
    var u = null; try { var r = await api('words_table?word=eq.' + encodeURIComponent(word) + '&select=audio_url&limit=1'); if (!(r && r.length)) r = await api('words_table?word_key=eq.' + encodeURIComponent(k) + '&select=audio_url&limit=1'); u = (r && r[0] && r[0].audio_url) || null; } catch (e) { }
    return (wvoice[k] = u);
  }
  var WPLAY = null;
  VE.wordsAdd = function (cur) {
    var today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), dte = cur ? String(cur.entry_date).slice(0, 10) : today, rows = [], uid = 0, rec = null, pickId = null, msg = '', added = 0;
    function mk(en, ar) { return { id: ++uid, en: en || '', ar: ar || '', rec: null, aen: false, aar: false }; }
    if (cur) String(cur.text || '').replace(/<\s*br\s*\/?>|<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').split('\n').forEach(function (l) { l = l.trim(); if (!l) return; var k = l.indexOf('|'); rows.push(k < 0 ? mk(l, '') : mk(l.slice(0, k).trim(), l.slice(k + 1).trim())); });
    else rows.push(mk('', ''));
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px 14px calc(var(--thVEh,0px) + 14px);direction:rtl;font-family:Cairo,Inter,sans-serif';
    var IN = 'min-width:0;width:100%;box-sizing:border-box;background:#0b1220;color:#fff;border:1px solid #374151;border-radius:8px;padding:7px;font:inherit;font-size:13px';
    var MIC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>', STP = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>', PLY = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
    var box = document.createElement('div'); box.style.cssText = 'position:relative;background:#1b1f2b;color:#ece8df;border-radius:20px;padding:16px;max-width:460px;width:100%;max-height:calc(100vh - var(--thVEh,0px) - 30px);overflow:auto;box-sizing:border-box;-webkit-overflow-scrolling:touch;overscroll-behavior:contain';
    box.innerHTML = '<button type="button" data-x style="position:absolute;top:8px;left:10px;border:0;background:rgba(148,163,184,.2);color:inherit;width:30px;height:30px;border-radius:50%;font-size:18px;z-index:3">×</button>'
      + '<b style="display:block;text-align:center;margin-bottom:8px">' + (cur ? '✎ تعديل الخانة' : '➕ خانة النهارده') + ' · ' + dte + '</b>'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><button type="button" data-exp style="border:1px solid #7c3aed;background:rgba(124,58,237,.18);color:#c4b5fd;border-radius:10px;padding:6px 12px;font:800 12px inherit">⬇ Export</button><span data-cnt style="font-size:12px;opacity:.6"></span></div>'
      + '<div data-wl></div>'
      + '<div style="position:sticky;bottom:14px;margin-top:15px;display:flex;justify-content:flex-end;pointer-events:none;z-index:2"><button type="button" data-add aria-label="إضافة" style="pointer-events:auto;width:46px;height:46px;border-radius:50%;border:0;background:#34d399;color:#06281b;font:900 26px/1 inherit;box-shadow:0 6px 18px rgba(0,0,0,.45)">+</button></div>'
      + '<div style="font-size:11px;opacity:.65;text-align:center;margin:8px 0">ميك: ضغطة = Word table · ضغطة مطوّلة = Voice note · ▶ بيشغّل الصوت الحالي · الإضافة بتنزل فوق</div>'
      + '<div style="position:sticky;bottom:6px;display:flex;justify-content:center;pointer-events:none;margin-top:8px"><div data-st style="padding:4px 14px;border-radius:99px;background:rgba(15,23,42,.9);color:#ece8df;font:700 12px inherit;opacity:0;transition:opacity .25s"></div></div>';
    ov.appendChild(box);
    var wl = box.querySelector('[data-wl]'), st = box.querySelector('[data-st]');
    function byId(id) { for (var i = 0; i < rows.length; i++) if (String(rows[i].id) === String(id)) return rows[i]; return null; }
    function cnt() { var n = rows.filter(function (r) { return r.en || r.ar; }).length; box.querySelector('[data-cnt]').textContent = n ? n + ' عنصر' : ''; }
    function rowHtml(r) {
      var on = rec && rec.id === r.id, has = !!r.rec, dis = !r.en;
      return '<div data-wr="' + r.id + '" style="position:relative;border-radius:10px"><div style="display:grid;grid-template-columns:minmax(0,1fr) 30px 32px minmax(0,1fr) 18px 16px;gap:5px;direction:ltr;margin:0 0 7px;align-items:center">'
        + '<input data-le dir="ltr" placeholder="English" value="' + esc(r.en) + '" style="' + IN + ';font-weight:700">'
        + '<button type="button" data-pl title="تشغيل" style="width:30px;height:30px;min-width:30px;padding:0;display:grid;place-items:center;border-radius:50%;border:0;background:#0f766e;color:#fff;opacity:' + (dis && !has ? .4 : 1) + '">' + PLY + '</button>'
        + '<button type="button" data-mic ' + (dis && !on ? 'disabled ' : '') + 'style="width:32px;height:32px;min-width:32px;padding:0;display:grid;place-items:center;border-radius:50%;border:0;background:' + (on ? '#ef4444' : has ? '#34d399' : '#374151') + ';color:' + (has && !on ? '#06281b' : '#fff') + ';touch-action:none;-webkit-user-select:none;user-select:none;opacity:' + (dis && !on ? .4 : 1) + '">' + (on ? STP : MIC) + '</button>'
        + '<input data-la dir="rtl" placeholder="عربي" value="' + esc(r.ar) + '" style="' + IN + '">'
        + '<a href="#" data-del style="color:#f87171;text-decoration:none;text-align:center">✕</a>'
        + '<span data-drag title="اسحب للترتيب" style="touch-action:none;cursor:grab;display:flex;flex-direction:column;gap:3px;padding:8px 2px;-webkit-user-select:none;user-select:none"><i style="display:block;height:2px;width:12px;background:#94a3b8;border-radius:2px"></i><i style="display:block;height:2px;width:12px;background:#94a3b8;border-radius:2px"></i><i style="display:block;height:2px;width:12px;background:#94a3b8;border-radius:2px"></i></span></div>'
        + (has ? '<div style="font-size:11px;opacity:.7;margin:-3px 0 6px;direction:ltr">🎙 ' + (r.rec.mode === 'word' ? 'Word table' : 'Voice note') + ' جاهز · بيتحفظ لوحده <a href="#" data-rx style="color:#f87171;text-decoration:none">✕</a></div>' : '')
        + (pickId === r.id ? '<div style="display:flex;gap:6px;margin:0 0 8px"><button type="button" data-cm="word" style="flex:1;padding:8px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:800 12px inherit">Word table</button><button type="button" data-cm="voice" style="flex:1;padding:8px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font:800 12px inherit">Voice note</button></div>' : '') + '</div>';
    }
    function render() { var sc = box.scrollTop; wl.innerHTML = rows.map(rowHtml).join(''); box.scrollTop = sc; cnt(); st.textContent = msg; }
    function persist() { if (!cur) return Promise.resolve(); var now = new Date().toISOString(), ls = rows.filter(function (l) { return l.en || l.ar; }); return api('trainee_notes?id=eq.' + cur.id, 'PATCH', { text: ls.map(function (l) { return l.en + ' | ' + l.ar; }).join('\n'), updated_at: now, deleted_at: ls.length ? null : now }).then(function () { msg = 'اتحفظ ✓'; }).catch(function (x) { msg = '❌ ' + x.message; }); }
    /* typing: no repaint (no jump). The other field fills itself with a real translation until you edit it by hand */
    var tmr = {}, auto = function () { };
    wl.addEventListener('input', function (e) {
      var w = e.target.closest('[data-wr]'); if (!w) return; var r = byId(w.dataset.wr); if (!r) return; var isEn = e.target.hasAttribute('data-le'), isAr = e.target.hasAttribute('data-la'); if (!isEn && !isAr) return;
      if (isEn) { r.en = e.target.value; r.aen = false; } else { r.ar = e.target.value; r.aar = false; }
      var mic = w.querySelector('[data-mic]'); if (mic && !rec) { mic.disabled = !r.en; mic.style.opacity = r.en ? 1 : .4; }
      cnt(); auto(); clearTimeout(tmr[r.id]);
      var src = (isEn ? r.en : r.ar).trim(), tgtEmpty = isEn ? true : (!r.en.trim() || r.aen);   /* English always becomes Arabic (you can edit the Arabic after); Arabic fills English only when it is empty */ if (!src || !tgtEmpty) return;
      tmr[r.id] = setTimeout(async function () {
        try { var t = await trans(src, isEn ? 'en' : 'ar', isEn ? 'ar' : 'en'); if ((isEn ? r.en : r.ar).trim() !== src) return; var tgt = w.querySelector(isEn ? '[data-la]' : '[data-le]'); if (!tgt || document.activeElement === tgt) return; if (isEn) { r.ar = t; r.aar = true; } else { r.en = t; r.aen = true; } tgt.value = t; auto(); var mic2 = w.querySelector('[data-mic]'); if (mic2 && !rec) { mic2.disabled = !r.en; mic2.style.opacity = r.en ? 1 : .4; } cnt(); } catch (x) { }
      }, 800);
    });
    function startRec(r, mode) {
      if (VR.rec) { vStop(); return; }
      if (!r.en) return; rec = { id: r.id, mode: mode }; render();
      vStart({}, async function (blob) {
        var rr = rec; rec = null; var t = byId(rr.id);
        if (t) t.rec = { blob: blob, mode: rr.mode, url: URL.createObjectURL(blob) };
        msg = ''; render(); auto();
      }).then(function (ok) { if (!ok) { rec = null; render(); } });
    }
    wl.addEventListener('click', async function (e) {
      var w = e.target.closest('[data-wr]'); if (!w) return; var r = byId(w.dataset.wr); if (!r) return;
      if (e.target.closest('[data-del]')) { e.preventDefault(); rows = rows.filter(function (x) { return x !== r; }); await persist(); auto(); if (cur && !rows.some(function (x) { return x.en || x.ar; })) { ov.remove(); VE.refresh(); } else render(); return; }
      if (e.target.closest('[data-rx]')) { e.preventDefault(); r.rec = null; render(); return; }
      var cm = e.target.closest('[data-cm]'); if (cm) { var m0 = cm.dataset.cm; pickId = null; startRec(r, m0); return; }
      if (e.target.closest('[data-pl]')) {
        try { if (WPLAY) { WPLAY.pause(); WPLAY = null; } var u = r.rec ? r.rec.url : (r.en ? await voiceOf(r.en) : null); if (!u) { msg = 'مفيش صوت للكلمة دي.'; st.textContent = msg; return; } WPLAY = new Audio(u); WPLAY.play().catch(function () { }); } catch (x) { }
      }
    });
    wl.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('[data-mic]'); if (b) {
        var w = b.closest('[data-wr]'), r = byId(w.dataset.wr), t = null, fired = false; e.preventDefault(); if (VR.rec || !r) return;
        t = setTimeout(function () { fired = true; pickId = r.id; render(); }, 500);
        var up = async function () { clearTimeout(t); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', cn); if (fired) return; var ex = !r.rec ? await voiceOf(r.en) : null; if (ex) { var ok = await VE.yesno('الكلمة دي ليها نطق موجود. متأكد إنك عايز تعدّل نطقها؟', 'أيوه، أعدّل', 'لأ'); if (!ok) return; } startRec(r, 'word'); }, cn = function () { clearTimeout(t); };
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', cn); b.addEventListener('pointerleave', cn); return;
      }
      var h = e.target.closest('[data-drag]'); if (!h) return;
      e.preventDefault(); var w0 = h.closest('[data-wr]'), r0 = byId(w0.dataset.wr), els = [].slice.call(wl.querySelectorAll('[data-wr]')), from = rows.indexOf(r0), el = els[from]; if (!el) return;
      try { h.setPointerCapture(e.pointerId); } catch (x) { }
      var y = e.clientY, sc0 = box.scrollTop, to = from, raf = 0; el.style.zIndex = 5; el.style.opacity = .9; el.style.background = '#232a3b'; el.style.boxShadow = '0 8px 24px rgba(0,0,0,.5)';
      var base = els.map(function (x) { var rc = x.getBoundingClientRect(); return { top: rc.top + box.scrollTop, h: rc.height }; });   /* content coordinates, stable while scrolling */
      var first = base[0].top, last = base[base.length - 1].top + base[base.length - 1].h, mine = base[from];
      function frame() {
        var br = box.getBoundingClientRect(), zone = 80, v = 0;
        if (y < br.top + zone) v = -Math.min(1.6, (br.top + zone - y) / zone) * 22; else if (y > br.bottom - zone) v = Math.min(1.6, (y - (br.bottom - zone)) / zone) * 22;   /* closer to / past the edge = faster */
        if (v) box.scrollTop += v;
        var cy = y - br.top + box.scrollTop, dy = cy - (mine.top + mine.h / 2); dy = Math.max(first - mine.top, Math.min(last - mine.top - mine.h, dy)); el.style.transform = 'translateY(' + dy + 'px)';
        var t = from; base.forEach(function (b, i) { if (i === from) return; var mid = b.top + b.h / 2; if (i < from && cy < mid) t = Math.min(t, i); if (i > from && cy > mid) t = Math.max(t, i); });
        if (t !== to) { els.forEach(function (x) { x.style.borderTop = ''; x.style.borderBottom = ''; }); if (t !== from) els[t].style[t < from ? 'borderTop' : 'borderBottom'] = '2px solid #34d399'; to = t; }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
      h.onpointermove = function (m) { y = m.clientY; m.preventDefault(); };
      h.onpointerup = h.onpointercancel = async function () { cancelAnimationFrame(raf); h.onpointermove = h.onpointerup = h.onpointercancel = null; if (to !== from) { var it = rows.splice(from, 1)[0]; rows.splice(to, 0, it); await persist(); auto(); } render(); };
    });
    box.querySelector('[data-add]').onclick = function () { var r = mk('', ''); rows.unshift(r); render(); box.scrollTop = 0; var i = wl.querySelector('[data-le]'); if (i) i.focus({ preventScroll: true }); };
    box.querySelector('[data-exp]').onclick = function () {
      packSheet('words', function (items) {
        var have = {}; rows.forEach(function (r) { have[wkey(r.en)] = 1; }); var add = items.filter(function (x) { return x.en && !have[wkey(x.en)]; }).map(function (x) { return mk(x.en, x.ar || ''); });
        rows = add.concat(rows); msg = add.length ? '✓ نزلت ' + add.length + ' عنصر فوق — دوس حفظ.' : 'كلهم موجودين في الخانة أصلاً.'; render(); box.scrollTop = 0;
      });
    };
    /* autosave: about a second after the last change, nothing to press */
    var asT = 0, asBusy = null, asAgain = false;
    function ind(t) { st.textContent = t; st.style.opacity = t ? 1 : 0; clearTimeout(ind.h); if (t && t.indexOf('…') < 0 && t.indexOf('❌') < 0) ind.h = setTimeout(function () { st.style.opacity = 0; }, 1500); }
    async function save() {
      clearTimeout(asT); asT = 0;
      if (asBusy) { asAgain = true; return asBusy; }
      asBusy = (async function () {
        ind('بيحفظ…');
        try {
          var ls = rows.filter(function (l) { return l.en || l.ar; });
          if (!ls.length && !cur) { ind(''); return; }
          for (var q = 0; q < ls.length; q++) if (ls[q].rec && ls[q].en) { await saveAudio(ls[q].en, ls[q].rec.blob, ls[q].rec.mode, dte); delete wvoice[wkey(ls[q].en)]; ls[q].rec = null; render(); }
          var text = ls.map(function (l) { return l.en + ' | ' + l.ar; }).join('\n'), now = new Date().toISOString();
          if (cur) await api('trainee_notes?id=eq.' + cur.id, 'PATCH', { text: text, updated_at: now, deleted_at: ls.length ? null : now });
          else if (ls.length) { var rr = await api('trainee_notes?select=id,entry_date,text', 'POST', [{ trainee_id: ID, list_key: 'qol', entry_date: today, author: 'trainer', text: text }]); var a0 = Array.isArray(rr) ? rr[0] : rr; if (a0 && a0.id) { cur = a0; logAdd('كلمة جديدة في قاموسك', 'ydict', 1); } }
          ind('اتحفظ ✓'); VE.dirty = 1;
        } catch (e) { ind('❌ ' + e.message); }
      })().then(function () { asBusy = null; if (asAgain) { asAgain = false; return save(); } });
      return asBusy;
    }
    auto = function () { clearTimeout(asT); asT = setTimeout(save, 1000); };
    box.querySelector('[data-x]').onclick = async function () { if (VR.rec) vStop(); await save(); ov.remove(); VE.refresh(); };
    host().appendChild(ov); render(); if (!cur) { var f0 = wl.querySelector('[data-le]'); if (f0) f0.focus({ preventScroll: true }); }
  };
  document.addEventListener('click', async function (e) {
    var t = (e.composedPath && e.composedPath()[0]) || e.target, b = t && t.closest && t.closest('[data-vea]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var id = b.dataset.id, kind = b.dataset.vea;
    try {
      if (kind === 'del') { if (!(await VE.yesno('متأكد إنك عايز تمسح الجملة دي من عند الطالب؟'))) return; var dtx = ((b.closest('.dni') || {}).textContent || '').replace(/[✎🗑]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50); await api('dandana_items?id=eq.' + id, 'DELETE'); try { VE.track('del', 'مسحنا جملة: ' + dtx, 'dn:' + id); } catch (e) { } VE.refresh(); }
      else if (kind === 'ed') {
        var cur = (await api('dandana_items?id=eq.' + id + '&select=text,ar,audio_url'))[0] || {}, eit = {};
        var d = modal('<b>✎ تعديل الجملة</b><div style="display:flex;gap:6px;margin:8px 0;direction:ltr"><textarea data-en dir="ltr" style="flex:1;min-height:90px;border:1px solid #f59e0b;border-radius:8px;padding:6px;font:inherit"></textarea><textarea data-ar dir="rtl" style="flex:1;min-height:90px;border:1px solid #f59e0b;border-radius:8px;padding:6px;font:inherit"></textarea></div><div data-eaw style="margin:6px 0;font-size:12px"></div><div style="display:flex;gap:8px"><button data-ok style="flex:1;padding:10px;border:0;border-radius:10px;background:#f59e0b;font:800 14px inherit">حفظ</button><button data-x style="flex:1;padding:10px;border:0;border-radius:10px;background:#e5e7eb;font:800 14px inherit">إلغاء</button></div>');
        d.querySelector('[data-en]').value = cur.text || ''; d.querySelector('[data-ar]').value = cur.ar || '';
        var eaw = d.querySelector('[data-eaw]');
        function eRepaint() { eaw.innerHTML = '🔊 الصوت: ' + (cur.audio_url ? '<audio controls src="' + cur.audio_url + '" style="height:30px;max-width:180px;vertical-align:middle"></audio>' : 'مفيش صوت') + '<br>' + micHtml('e', eit).replace('سجّل صوت', eit.blob ? '🎙 سجّل تاني' : '🎙 سجّل صوت جديد (هيستبدل القديم)'); micWire(eaw, function () { return eit; }, eRepaint); }
        eRepaint();
        d.querySelector('[data-x]').onclick = function () { d.remove(); };
        d.querySelector('[data-ok]').onclick = async function () { try { var body = { text: d.querySelector('[data-en]').value.trim(), ar: d.querySelector('[data-ar]').value.trim() || null }; if (eit.blob) body.audio_url = await uploadAudio(eit.blob, 'dandana'); await api('dandana_items?id=eq.' + id, 'PATCH', body); d.remove(); if (eit.blob)  VE.refresh(); } catch (x) { alert(x.message); } };
      }
    } catch (x) { alert('❌ ' + x.message); }
  }, true);
  VE.dandanaTools = function (ov, reload) {
    var c = ov.querySelector('.c'); if (!c) return;
    ov.style.paddingBottom = 'calc(var(--thVEh,0px) + 14px)'; c.style.maxHeight = 'calc(100vh - var(--thVEh,0px) - 40px)';
    var item = {}, w = document.createElement('div'), cairoToday = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
    w.style.cssText = 'background:rgba(245,158,11,.12);border:1px dashed #f59e0b;border-radius:14px;padding:10px;margin:8px 0;font:600 13px Cairo,Inter,sans-serif';
    function paint() {
      var keep = { en: (w.querySelector('[data-en]') || {}).value || '', ar: (w.querySelector('[data-ar]') || {}).value || '' };
      w.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>➕ جملة جديدة لدندنة</b><button data-sug style="background:#34d399;color:#062;border:0;border-radius:999px;padding:5px 12px;font:800 12px inherit">💡 اقتراح</button></div><div style="display:flex;gap:8px;margin:8px 0;direction:ltr"><textarea data-en dir="ltr" placeholder="English" style="flex:1;min-height:70px;background:#0b1220;color:#fff;border:1px solid #374151;border-radius:10px;padding:8px;font:inherit"></textarea><textarea data-ar dir="rtl" placeholder="عربي" style="flex:1;min-height:70px;background:#0b1220;color:#fff;border:1px solid #374151;border-radius:10px;padding:8px;font:inherit"></textarea></div>' + micHtml('d', item) + '<div style="margin-top:8px"><button data-add style="background:#f59e0b;color:#111;border:0;border-radius:10px;padding:8px 16px;font:800 13px inherit">إضافة وإرسال للطالب</button> <span data-st></span></div>';
      w.querySelector('[data-en]').value = keep.en; w.querySelector('[data-ar]').value = keep.ar;
      micWire(w, function () { return item; }, paint);
      w.querySelector('[data-sug]').onclick = function () { VE.dandanaSuggest(); };
      w.querySelector('[data-add]').onclick = async function () {
        var en = w.querySelector('[data-en]').value.trim(), ar = w.querySelector('[data-ar]').value.trim(), st = w.querySelector('[data-st]');
        if (!en && !ar) { st.textContent = 'اكتب الجملة الأول.'; return; }
        st.textContent = 'جاري الإضافة…';
        try {
          var au = item.blob ? await uploadAudio(item.blob, 'dandana') : null;
          await api('dandana_items', 'POST', [{ trainee_id: ID, text: en, ar: ar || null, audio_url: au, domain: 'admin', sent_on: cairoToday, next_due: new Date(Date.now() + 2 * 864e5).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }) }]);
          logAdd('جملة جديدة في دندنة', 'ydict'); item.blob = null; reload();
        } catch (e) { st.textContent = '❌ ' + e.message; }
      };
    }
    paint(); c.insertBefore(w, c.querySelector('h3').nextSibling);
    c.querySelectorAll('.s[data-id]').forEach(function (card) {
      var id = card.dataset.id, x = document.createElement('button'); x.textContent = '🗑 مسح'; x.style.cssText = 'margin-top:6px;background:#7f1d1d!important;color:#fff';
      x.onclick = async function () { if (!(await VE.yesno('تمسح الجملة دي من عند الطالب؟'))) return; try { await api('dandana_items?id=eq.' + id, 'DELETE'); reload(); } catch (e) { alert(e.message); } };
      card.appendChild(x);
    });
  };

  /* ---------- 💡 Dandana daily suggestion: ask, use the student's preferences (Profile "spec"), preview AR/EN, edit, send ---------- */
  var DOM = { accounting: 'محاسبة', engineering: 'هندسة', medical: 'طب', retail: 'تجزئة', cafes: 'كافيهات', general: 'عام' }, STY = { mix: 'مختلط', jargon: 'مصطلحات متخصصة', everyday: 'يومي بسيط' };
  var DNK = 'thVEdnSug:' + ID + ':' + new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  function specNow(sp) {
    var fl = sp.flow || []; if (!fl.length) return sp;
    var st = sp.flow_start ? new Date(sp.flow_start) : new Date(), el = Math.max(0, Math.floor((Date.now() - st.getTime()) / 864e5)), acc = 0;
    for (var i = 0; i < fl.length; i++) { acc += Math.max(+fl[i].days || 30, 1); if (el < acc || i === fl.length - 1) return fl[i]; }
    return sp;
  }
  function modal(html) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.6);overflow:auto;padding:14px 14px calc(var(--thVEh,0px) + 20px);direction:rtl;font-family:Cairo,Inter,sans-serif';
    d.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;padding:14px;max-width:460px;margin:0 auto">' + html + '</div>'; host().appendChild(d); return d;
  }
  async function dandanaSuggest() {
    var row = (await api('basic_info?id=eq.' + encodeURIComponent(ID) + '&select=spec,trainee'))[0] || {}, spec = JSON.parse(JSON.stringify(row.spec || {}));
    var eff = specNow(spec), doms = eff.domains || [];
    if (!doms.length) {
      var picked = {}, style = 'mix';
      var d = modal('<b>🎯 إيه اهتمامات ' + esc(row.trainee || S.getItem('thVWname') || 'الطالب') + ' في دندنة؟</b><p style="font-size:12px;margin:6px 0">هتتحفظ في الـ Profile وتتطبّق على الجمل والكلمات التانية.</p><div data-ch style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">' + Object.keys(DOM).map(function (k) { return '<button data-d="' + k + '" style="padding:7px 12px;border-radius:999px;border:1px solid #7c3aed;background:#fff;font:700 13px inherit">' + DOM[k] + '</button>'; }).join('') + '</div><div data-sty style="display:flex;gap:6px;margin:8px 0">' + Object.keys(STY).map(function (k) { return '<button data-s="' + k + '" style="flex:1;padding:7px;border-radius:10px;border:1px solid #0f766e;background:' + (k === 'mix' ? '#ccfbf1' : '#fff') + ';font:700 12px inherit">' + STY[k] + '</button>'; }).join('') + '</div><div style="display:flex;gap:8px"><button data-ok style="flex:1;padding:10px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font:700 14px inherit">حفظ وكمّل</button><button data-x style="flex:1;padding:10px;border:0;border-radius:10px;background:#e5e7eb;font:700 14px inherit">إلغاء</button></div><p data-m style="font-size:12px;margin:6px 0 0"></p>');
      d.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { picked[b.dataset.d] = !picked[b.dataset.d]; b.style.background = picked[b.dataset.d] ? '#ede9fe' : '#fff'; }; });
      d.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { style = b.dataset.s; d.querySelectorAll('[data-s]').forEach(function (x) { x.style.background = x === b ? '#ccfbf1' : '#fff'; }); }; });
      d.querySelector('[data-x]').onclick = function () { d.remove(); };
      d.querySelector('[data-ok]').onclick = async function () {
        var ds = Object.keys(picked).filter(function (k) { return picked[k]; }), m = d.querySelector('[data-m]');
        if (!ds.length) { m.textContent = 'اختار مجال واحد على الأقل.'; return; }
        try { spec.domains = ds; spec.style = style; await api('basic_info?id=eq.' + encodeURIComponent(ID), 'PATCH', { spec: spec }); d.remove(); dandanaPreview(spec, row); } catch (e) { m.textContent = '❌ ' + e.message; }
      };
      return;
    }
    dandanaPreview(spec, row);
  }
  async function dandanaPreview(spec, row) {
    var eff = specNow(spec), doms = eff.domains || ['general'], lv = eff.levels || [], ln = eff.len || [], st = eff.style || 'mix';
    var N = 3;
    var q = 'thabit_phrases?select=id,text,ar,domain&domain=in.(' + doms.join(',') + ')&limit=600';
    if (lv.length) q += '&level=in.(' + lv.join(',') + ')'; if (ln.length) q += '&len=in.(' + ln.join(',') + ')'; if (st === 'jargon') q += '&jargon=is.true'; else if (st === 'everyday') q += '&jargon=is.false';
    var cand = await api(q), used = (await api('dandana_items?trainee_id=eq.' + encodeURIComponent(ID) + '&select=phrase_id')).map(function (x) { return x.phrase_id; });
    cand = cand.filter(function (c) { return used.indexOf(c.id) < 0; }).sort(function () { return Math.random() - .5; });
    var pick = cand.splice(0, N);
    var d = modal('');
    function paint() {
      d.firstChild.innerHTML = '<b>🎵 دندنة النهارده · ' + esc(row.trainee || '') + '</b><p style="font-size:12px;margin:4px 0">حسب اهتماماته: ' + doms.map(function (k) { return DOM[k] || k; }).join('، ') + ' · ' + (STY[st] || st) + ' <a href="#" data-pref style="color:#7c3aed">غيّر</a></p>'
        + (pick.length ? pick.map(function (p, i) { return '<div style="border:1px solid #e5e7eb;border-radius:12px;padding:8px;margin:8px 0"><div style="display:flex;gap:6px;direction:ltr"><textarea data-en="' + i + '" dir="ltr" style="flex:1;min-height:56px;border:1px solid #ccc;border-radius:8px;padding:6px;font:inherit">' + esc(p.text) + '</textarea><textarea data-ar="' + i + '" dir="rtl" style="flex:1;min-height:56px;border:1px solid #ccc;border-radius:8px;padding:6px;font:inherit">' + esc(p.ar || '') + '</textarea></div><div style="margin-top:4px;font-size:12px"><a href="#" data-sw="' + i + '" style="color:#0f766e">🔄 غيّرها</a> · <a href="#" data-rm="' + i + '" style="color:#dc2626">✕ شيلها</a></div></div>'; }).join('') : '<p>مفيش جمل متاحة بالاهتمامات دي (كلها اتبعتت قبل كده).</p>')
        + '<div style="display:flex;gap:8px;margin-top:8px"><button data-go style="flex:1;padding:10px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:700 14px inherit"' + (pick.length ? '' : ' disabled') + '>أضف ' + pick.length + ' وابعت</button><button data-more style="padding:10px;border:0;border-radius:10px;background:#fde68a;font:700 13px inherit">+ واحدة كمان</button><button data-x style="padding:10px;border:0;border-radius:10px;background:#e5e7eb;font:700 13px inherit">إلغاء</button></div><p data-m style="font-size:12px;margin:6px 0 0"></p>';
      var sync = function () { d.querySelectorAll('[data-en]').forEach(function (e) { pick[+e.dataset.en].text = e.value; }); d.querySelectorAll('[data-ar]').forEach(function (e) { pick[+e.dataset.ar].ar = e.value; }); };
      d.querySelectorAll('[data-sw]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); sync(); var n = cand.shift(); if (n) pick[+a.dataset.sw] = n; paint(); }; });
      d.querySelectorAll('[data-rm]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); sync(); pick.splice(+a.dataset.rm, 1); paint(); }; });
      d.querySelector('[data-more]').onclick = function () { sync(); var n = cand.shift(); if (n) pick.push(n); paint(); };
      d.querySelector('[data-pref]').onclick = function (e) { e.preventDefault(); d.remove(); spec.domains = []; if (spec.flow && spec.flow.length) { alert('اهتمامات الطالب ده متقسّمة على مراحل. عدّلها من Profile على لوحة الأدمن.'); return; } dandanaSuggest(); };
      d.querySelector('[data-x]').onclick = function () { d.remove(); };
      d.querySelector('[data-go]').onclick = async function () {
        sync(); var m = d.querySelector('[data-m]'), today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), due = new Date(Date.now() + 2 * 864e5).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
        var rows = pick.filter(function (p) { return (p.text || '').trim() || (p.ar || '').trim(); }).map(function (p) { return { trainee_id: ID, phrase_id: p.id, text: (p.text || '').trim(), ar: (p.ar || '').trim() || null, domain: p.domain || 'admin', sent_on: today, next_due: due }; });
        if (!rows.length) return; m.textContent = 'جاري الإرسال…';
        try { await api('dandana_items', 'POST', rows); try { S.setItem(DNK, 'done'); localStorage.setItem(DNK, 'done'); } catch (e) { } d.remove(); logAdd(rows.length + ' جمل جديدة في دندنة', 'ydict', rows.length); }
        catch (e) { m.textContent = '❌ ' + e.message; }
      };
    }
    paint();
  }
  VE.dandanaSuggest = function () { dandanaSuggest().catch(function (e) { alert('❌ ' + e.message); }); };

  /* ---------- 🎙 edit the recording of one word (words_table): yours or the system's ---------- */
  VE.wordVoice = async function (word) {
    var k = String(word || '').toLowerCase().replace(/[.,\/#!$%^&*;:{}=\-_`~()?'"“”‘’]/g, '').replace(/\s+/g, ' ').trim(); if (!k) return;
    var it = {}, cur = null, d = modal('');
    try { var j = await api('words_table?word_key=eq.' + encodeURIComponent(k) + '&select=word,audio_url&order=word.asc'); cur = j && j.length ? j : null; } catch (e) { }
    function paint(msg) {
      d.firstChild.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b dir="ltr">🎙 ' + esc(word) + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div><p style="font-size:12px;margin:8px 0">' + (cur ? 'الصوت الحالي (' + cur.length + '):' : 'الكلمة دي مالهاش صوت لسه.') + '</p>'
        + (cur ? cur.map(function (r) { return '<audio controls src="' + r.audio_url + '" style="height:30px;width:100%;margin:2px 0"></audio>'; }).join('') : '') + '<div>' + micHtml('wv', it) + '</div>'
        + '<button data-ok style="width:100%;margin-top:10px;padding:11px;border:0;border-radius:12px;background:#f59e0b;font:800 14px inherit">' + (cur ? 'استبدل الصوت' : 'احفظ الصوت') + '</button><p data-m style="font-size:12px;margin:6px 0 0">' + (msg || '') + '</p>';
      d.firstChild.querySelector('[data-x]').onclick = function () { d.remove(); };
      micWire(d.firstChild, function () { return it; }, function () { paint(); });
      d.firstChild.querySelector('[data-ok]').onclick = async function () {
        var m = d.firstChild.querySelector('[data-m]'); if (!it.blob) { m.textContent = 'سجّل الصوت الأول.'; return; } m.textContent = 'جاري الرفع…';
        try { var url = await uploadAudio(it.blob, 'words');
          await putWord(word, url);
          try { window.__thWiReset && window.__thWiReset(); } catch (e) { }  VE.refresh(); d.remove();
        } catch (e) { m.textContent = '❌ ' + e.message; }
      };
    }
    paint();
  };

  /* ---------- 🎙 pick words in a text: voice message (a trigger) or the word's own pronunciation (words table) ---------- */
  VE.pickWords = function (key, n) {
    var it = (window.__thLists && window.__thLists[key] || [])[n]; if (!it) return;
    var raw = String(it.own ? (it.own.text || '') : (it.text || '')).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' '), date = String(it.date).slice(0, 10);
    var toks = [], re = /\S+/g, m; while ((m = re.exec(raw))) toks.push({ w: m[0], s: m.index });
    if (!toks.length) { alert('الخانة دي مفيهاش نص.'); return; }
    var set = [], blob = null, d = modal('');
    d.firstChild.style.maxWidth = '480px';
    function runs() { var ix = set.slice().sort(function (x, y) { return x - y; }), out = [], cu = null; ix.forEach(function (k) { if (cu && k === cu.hi + 1) cu.hi = k; else { cu = { lo: k, hi: k }; out.push(cu); } }); return out; }
    function sel() { var rs = runs(); if (!rs.length) return null; var arr = rs.map(function (r) { var s0 = toks[r.lo].s, e0 = toks[r.hi].s + toks[r.hi].w.length, txt = raw.slice(s0, e0), occ = 0, p = -1; while ((p = raw.indexOf(txt, p + 1)) >= 0 && p < s0) occ++; return { text: txt, s: s0, occ: occ, n: r.hi - r.lo + 1 }; }); return { runs: arr, text: arr.map(function (r) { return r.text; }).join(' … '), n: arr.reduce(function (t, r) { return t + r.n; }, 0), one: arr.length === 1 }; }
    function paint(msg) {
      var S0 = sel();
      d.firstChild.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🎙 ' + esc(date) + ' · ' + esc(key) + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div><p style="font-size:12px;margin:6px 0">دوس على أي كلمة أو أكتر (وتقدر تدوس تاني تشيلها). الصوت هيتحط على كل اللي اخترته، وما بيغيّرش نطقهم في أي مكان تاني. <a href="#" data-all style="color:#7c3aed">اختار الكل</a> · <a href="#" data-none style="color:#7c3aed">امسح الاختيار</a></p>'
        + '<div dir="auto" style="line-height:2.3;max-height:34vh;overflow:auto;border:1px dashed #f59e0b;border-radius:12px;padding:8px">' + toks.map(function (t, i) { return '<span data-t="' + i + '" style="cursor:pointer;padding:2px 3px;border-radius:6px;' + (set.indexOf(i) >= 0 ? 'background:#f59e0b;color:#111' : '') + '">' + esc(t.w) + '</span> '; }).join('') + '</div>'
        + (S0 ? '<div style="margin-top:8px;font-size:13px"><b dir="auto">' + esc(S0.text) + '</b> <span id="thVEex" style="font-size:12px"></span></div>'
          + '<div style="margin:8px 0"><button data-rec style="border:1px solid #7c3aed;background:#f5f3ff;border-radius:999px;padding:6px 14px;font:700 13px inherit">' + (blob ? '🎙 سجّل تاني' : '🎙 سجّل') + '</button>' + (blob ? ' <audio controls src="' + URL.createObjectURL(blob) + '" style="height:30px;vertical-align:middle;max-width:170px"></audio>' : '') + '</div>'
          + '<div style="display:flex;gap:8px"><button data-vm ' + (blob ? '' : 'disabled ') + 'style="flex:1;padding:10px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font:800 13px inherit;opacity:' + (blob ? 1 : .4) + '">📩 رسالة صوتية (Trigger)</button><button data-wt ' + (blob ? '' : 'disabled ') + 'style="flex:1;padding:10px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:800 13px inherit;opacity:' + (blob ? 1 : .4) + '">' + (S0.one && S0.n <= 3 ? '📚 نطق الكلمة (Word table)' : '🎧 ملاحظة صوتية') + '</button></div>' : '')
        + '<p data-m style="font-size:12px;margin:6px 0 0">' + (msg || '') + '</p>';
      d.firstChild.querySelector('[data-x]').onclick = function () { d.remove(); };
      var ha = d.firstChild.querySelector('[data-all]'), hn = d.firstChild.querySelector('[data-none]'); if (ha) ha.onclick = function (e) { e.preventDefault(); set = toks.map(function (t, i) { return i; }); blob = null; paint(); }; if (hn) hn.onclick = function (e) { e.preventDefault(); set = []; blob = null; paint(); };
      d.firstChild.querySelectorAll('[data-t]').forEach(function (e) { e.onclick = function () { var i = +e.dataset.t, k = set.indexOf(i); if (k >= 0) set.splice(k, 1); else set.push(i); blob = null; paint(); }; });
      if (S0 && S0.one && S0.n <= 3) { var key2 = S0.text.toLowerCase().replace(/[.,\/#!$%^&*;:{}=\-_`~()?'"“”‘’]/g, '').replace(/\s+/g, ' ').trim(); api('words_table?word_key=eq.' + encodeURIComponent(key2) + '&select=word,audio_url&limit=1').then(function (r) { var ex = document.getElementById('thVEex'); if (ex) ex.innerHTML = r && r[0] ? '✅ موجودة في الـ Word table <a href="#" data-pl="' + esc(r[0].audio_url) + '">▶ اسمعها</a>' : '⚠ مش موجودة في الـ Word table'; var pl = d.querySelector('[data-pl]'); if (pl) pl.onclick = function (e) { e.preventDefault(); new Audio(pl.dataset.pl).play(); }; }).catch(function () { }); }
      var rb = d.firstChild.querySelector('[data-rec]');
      if (rb) rb.onclick = async function () { if (VR.rec) { vStop(); return; } rb.textContent = '⏹ وقّف'; rb.style.background = '#fee2e2'; var ok = await vStart({}, function (bl) { blob = bl; paint(); }); if (!ok) paint(); };
      var vm = d.firstChild.querySelector('[data-vm]'), wt = d.firstChild.querySelector('[data-wt]');
      function note(kind) {
        return async function () {
          var m = d.firstChild.querySelector('[data-m]'), x = sel(); m.textContent = 'جاري الحفظ…';
          try {
            var url = await uploadAudio(blob, kind === 'word' ? 'words' : 'voice');
            if (kind === 'word') { await putWord(x.runs[0].text, url); }
            else await api('voice_notes', 'POST', x.runs.map(function (r) { return { trainee_id: ID, scope: date + '|' + key, word: r.text, occ: r.occ, start_idx: r.s, audio_url: url, status: 'active', trainee_name: S.getItem('thVWname') || null }; }));
             VE.refresh(); blob = null; paint('✓ اتحفظت' + (kind === 'word' ? ' في الـ Word table.' : ' وبتظهر للطالب على الكلمة (لو زرار السمّاعة شغّال عنده).'));
          } catch (e) { m.textContent = '❌ ' + e.message; }
        };
      }
      if (vm) vm.onclick = note('trigger'); if (wt) wt.onclick = note(sel() && sel().one && sel().n <= 3 ? 'word' : 'trigger');
    }
    paint();
  };

  /* long-press on a word with no pronunciation: record it once for everybody (words_table) or only for this cell (voice note) */
  VE.wordMenu = function (word, key, date) {
    word = String(word || '').trim(); if (!word) return;
    var blob = null, d = modal(''), k0 = word.toLowerCase().replace(/[.,\/#!$%^&*;:{}=\-_`~()?'"“”‘’]/g, '').replace(/\s+/g, ' ').trim();
    d.firstChild.style.maxWidth = '380px';
    function paint(msg) {
      d.firstChild.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b dir="ltr" style="font-size:18px">' + esc(word) + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div>'
        + '<div style="margin:12px 0;text-align:center"><button data-rec style="border:1px solid #7c3aed;background:#f5f3ff;border-radius:999px;padding:8px 18px;font:800 14px inherit">' + (blob ? '🎙 سجّل تاني' : '🎙 سجّل نطق الكلمة') + '</button>' + (blob ? '<div style="margin-top:8px"><audio controls src="' + URL.createObjectURL(blob) + '" style="height:32px;max-width:100%"></audio></div>' : '') + '</div>'
        + '<div style="display:flex;flex-direction:column;gap:8px"><button data-w ' + (blob ? '' : 'disabled ') + 'style="padding:11px;border:0;border-radius:12px;background:#0f766e;color:#fff;font:800 13px inherit;opacity:' + (blob ? 1 : .4) + '">📚 نطق للكلمة (لكل الطلبة · Word table)</button><button data-v ' + (blob ? '' : 'disabled ') + 'style="padding:11px;border:0;border-radius:12px;background:#7c3aed;color:#fff;font:800 13px inherit;opacity:' + (blob ? 1 : .4) + '">📩 تعليق صوتي هنا بس</button></div><p data-m style="font-size:12px;margin:8px 0 0;text-align:center">' + (msg || '') + '</p>';
      var b = d.firstChild;
      b.querySelector('[data-x]').onclick = function () { if (VR.rec) vStop(); d.remove(); };
      b.querySelector('[data-rec]').onclick = async function () { var rb = this; if (VR.rec) { vStop(); return; } rb.textContent = '⏹ وقّف'; rb.style.background = '#fee2e2'; var ok = await vStart({}, function (bl) { blob = bl; paint(); }); if (!ok) paint(); };
      function save(kind) {
        return async function () {
          var m = b.querySelector('[data-m]'); m.textContent = 'جاري الحفظ…';
          try {
            var url = await uploadAudio(blob, kind === 'word' ? 'words' : 'voice');
            if (kind === 'word') {
              await putWord(word, url);
            } else await api('voice_notes', 'POST', { trainee_id: ID, scope: String(date).slice(0, 10) + '|' + key, word: word, occ: 0, start_idx: -1, audio_url: url, status: 'active', trainee_name: S.getItem('thVWname') || null });
             VE.refresh(); blob = null;
            paint('✓ اتحفظت' + (kind === 'word' ? ' في الـ Word table، وبتشتغل لأي طالب عنده الكلمة دي.' : ' للكلمة دي في الخانة دي بس.'));
            setTimeout(function () { d.remove(); }, 900);
          } catch (e) { m.textContent = '❌ ' + e.message; }
        };
      }
      b.querySelector('[data-w]').onclick = save('word'); b.querySelector('[data-v]').onclick = save('voice');
    }
    paint();
  };

  /* ---------- 📊 Vitals: pick a day + session, set the scores out of 10 and a comment for each; shows exactly what the student will see ---------- */
  var VM = [['attendance', 'الحضور'], ['attitude', 'السلوك'], ['soft_skills', 'المهارات الشخصية'], ['performance', 'الأداء'], ['revision', 'المراجعة']];
  async function vitals() {
    var d = modal(''), box = d.firstChild, SS = [], flt = 'all', cur = null, today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
    box.style.maxWidth = '480px';
    async function load() { SS = await api('daily_supply?trainee_id=eq.' + encodeURIComponent(ID) + '&select=id,supply_date,session_number,session_title,attendance,attitude,soft_skills,performance,revision,attendance_details,attitude_details,soft_skills_details,performance_details,revision_details&order=supply_date.desc,session_number.desc&limit=300'); }
    function inFlt(x) { if (flt === 'all') return true; var dd = (new Date(today) - new Date(x.supply_date)) / 864e5; return flt === 'day' ? dd < 1 : flt === 'week' ? dd < 7 : dd < 31; }
    function list() {
      var rows = SS.filter(inFlt);
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>📊 العلامات الحيوية · ' + esc(S.getItem('thVWname') || '') + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div>'
        + '<div style="display:flex;gap:6px;margin:8px 0">' + [['day', 'النهارده'], ['week', 'أسبوع'], ['month', 'شهر'], ['all', 'الكل']].map(function (f) { return '<button data-f="' + f[0] + '" style="flex:1;padding:6px;border-radius:999px;border:1px solid #f59e0b;background:' + (flt === f[0] ? '#f59e0b' : '#fff') + ';font:700 12px inherit">' + f[1] + '</button>'; }).join('') + '</div>'
        + '<button data-new style="width:100%;padding:9px;border:1px dashed #f59e0b;border-radius:12px;background:rgba(245,158,11,.12);font:800 13px inherit">＋ جلسة / علامات جديدة</button>'
        + (rows.length ? rows.map(function (x) { var miss = VM.filter(function (m) { return x[m[0]] == null || x[m[0]] === ''; }).length; return '<div data-s="' + x.id + '" style="border:1px solid #e5e7eb;border-radius:12px;padding:8px;margin:8px 0;cursor:pointer"><div style="display:flex;justify-content:space-between"><b>' + esc(String(x.supply_date)) + ' · جلسة ' + x.session_number + '</b><span style="font-size:12px;color:' + (miss ? '#dc2626' : '#16a34a') + '">' + (miss ? 'ناقص ' + miss : '✓ كاملة') + '</span></div><div style="font-size:12px;opacity:.75">' + esc(x.session_title || '') + '</div><div style="font-size:12px;margin-top:3px">' + VM.map(function (m) { return m[1] + ' ' + (x[m[0]] == null || x[m[0]] === '' ? '—' : x[m[0]]); }).join(' · ') + '</div></div>'; }).join('') : '<p style="font-size:13px;opacity:.7">مفيش جلسات في الفترة دي.</p>');
      box.querySelector('[data-x]').onclick = function () { d.remove(); };
      box.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { flt = b.dataset.f; list(); }; });
      box.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { cur = SS.filter(function (x) { return x.id === b.dataset.s; })[0]; edit(); }; });
      box.querySelector('[data-new]').onclick = function () { var mx = SS.reduce(function (a, x) { return Math.max(a, x.session_number || 0); }, 0); cur = { _new: true, supply_date: today, session_number: SS.length ? SS[0].session_number + 1 : mx + 1 }; edit(); };
    }
    function edit() {
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + (cur._new ? 'جلسة جديدة' : 'تعديل') + '</b><button data-b style="border:0;background:#e5e7eb;border-radius:8px;padding:4px 10px">← رجوع</button></div>'
        + '<div style="display:flex;gap:8px;margin:8px 0"><label style="flex:1;font-size:12px">اليوم<input data-date type="date" ' + (cur._new ? '' : 'disabled ') + 'style="width:100%;padding:6px;border:1px solid #f59e0b;border-radius:8px"></label><label style="flex:1;font-size:12px">رقم الجلسة<input data-no type="number" min="1" ' + (cur._new ? '' : 'disabled ') + 'style="width:100%;padding:6px;border:1px solid #f59e0b;border-radius:8px"></label></div>'
        + VM.map(function (m) { return '<div style="border:1px solid #e5e7eb;border-radius:12px;padding:8px;margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px">' + m[1] + '</b><span><input data-v="' + m[0] + '" type="number" min="0" max="10" step="0.5" style="width:70px;padding:6px;border:1px solid #f59e0b;border-radius:8px;text-align:center"> / 10</span></div><textarea data-c="' + m[0] + '" dir="auto" placeholder="تعليق للطالب (يظهر لما يدوس على النقطة)" style="width:100%;box-sizing:border-box;min-height:44px;margin-top:6px;border:1px solid #ddd;border-radius:8px;padding:6px;font:inherit;font-size:13px"></textarea></div>'; }).join('')
        + '<button data-save style="width:100%;padding:11px;border:0;border-radius:12px;background:#f59e0b;font:800 14px inherit">حفظ</button><p data-m style="font-size:12px;margin:6px 0 0"></p>';
      box.querySelector('[data-date]').value = String(cur.supply_date).slice(0, 10); box.querySelector('[data-no]').value = cur.session_number;
      VM.forEach(function (m) { var v = cur[m[0]]; box.querySelector('[data-v="' + m[0] + '"]').value = v == null ? '' : v; box.querySelector('[data-c="' + m[0] + '"]').value = cur[m[0] + '_details'] || ''; });
      box.querySelector('[data-b]').onclick = list;
      box.querySelector('[data-save]').onclick = async function () {
        var m = box.querySelector('[data-m]'), row = {}, bad = false;
        VM.forEach(function (x) { var v = box.querySelector('[data-v="' + x[0] + '"]').value.trim(), c = box.querySelector('[data-c="' + x[0] + '"]').value.trim(); if (v !== '' && !(+v >= 0 && +v <= 10)) bad = true; row[x[0]] = v === '' ? null : (x[0] === 'revision' ? String(+v) : +v); row[x[0] + '_details'] = c || null; });
        if (bad) { m.textContent = 'الأرقام من 0 لـ 10.'; return; }
        var dt = box.querySelector('[data-date]').value, no = +box.querySelector('[data-no]').value; if (!dt || !(no >= 1)) { m.textContent = 'اختار اليوم ورقم الجلسة.'; return; }
        m.textContent = 'جاري الحفظ…'; row.updated_at = new Date().toISOString();
        try {
          if (cur._new) { var ex = SS.filter(function (x) { return String(x.supply_date) === dt && x.session_number === no; })[0]; if (ex) { m.textContent = 'الجلسة دي موجودة. اختارها من القايمة.'; return; } await api('daily_supply', 'POST', Object.assign({ trainee_id: ID, supply_date: dt, session_number: no }, row)); }
          else await api('daily_supply?id=eq.' + cur.id, 'PATCH', row);
          /* saving the session's details closes its open (pending) session */
          try { await api('session_live?trainee_id=eq.' + ID + '&day=eq.' + dt + '&session_number=eq.' + no + '&status=eq.pending', 'PATCH', { status: 'done', updated_at: new Date().toISOString() }); } catch (e) { }
          /* check it really reached the student: read it back the way the student's app does */
          var t = S.getItem('thVWtok'), ok = false;
          if (t) { var r = await RF(SB + '/rest/v1/rpc/trainee_dashboard', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: t }) }), j = await r.json(), hit = ((j && j.rows) || []).filter(function (x) { return String(x.supply_date).slice(0, 10) === dt && x.session_number === no; })[0];
            ok = !!hit && VM.every(function (x) { return String(hit[x[0]] == null ? '' : hit[x[0]]) === String(row[x[0]] == null ? '' : row[x[0]]); }); }
          logAdd('علامات حيوية جلسة ' + no + ' (' + dt + ')', 'dash'); VE.refresh();
          await load(); m.style.color = ok ? '#16a34a' : '#b45309'; m.textContent = ok ? '✓ اتحفظت وبتظهر عند الطالب دلوقتي.' : '✓ اتحفظت (مقدرتش أتأكد من ظهورها عند الطالب).';
          cur = SS.filter(function (x) { return String(x.supply_date) === dt && x.session_number === no; })[0] || cur; if (cur) cur._new = false;
        } catch (e) { m.style.color = '#dc2626'; m.textContent = '❌ ' + e.message; }
      };
    }
    try { await load(); } catch (e) { box.textContent = '❌ ' + e.message; return; }
    list();
  }
  /* ---------- 📝 Activity log: what the trainer did in this student's page today (short, final results only) ---------- */
  var LGK = 'thVElog:' + ID, LG = { day: cDay(), items: [], frozen: false };
  try { var l0 = JSON.parse(localStorage.getItem(LGK) || 'null'); if (l0 && l0.day === cDay()) LG = l0; } catch (e) { }
  var lgT = null;
  function lgSave() { try { localStorage.setItem(LGK, JSON.stringify(LG)); } catch (e) { } clearTimeout(lgT); lgT = setTimeout(lgSync, 2500); }
  async function lgSync() { try { var r = await api('session_log?trainee_id=eq.' + ID + '&day=eq.' + LG.day, 'PATCH', { items: LG.items, updated_at: new Date().toISOString() }); if (!r || !r.length) await api('session_log', 'POST', { trainee_id: ID, day: LG.day, items: LG.items }); } catch (e) { } }
  function lgPush(kind, text, key) {
    if (LG.frozen || !text) return; if (LG.day !== cDay()) { LG = { day: cDay(), items: [], frozen: false }; }
    key = key || kind + ':' + text; var it = LG.items.filter(function (x) { return x.key === key; })[0];
    if (kind === 'del') { if (it && (it.k === 'add' || it.k === 'gone')) { it.k = 'gone'; it.t = String(it.t).replace(/ \(اتعملت واتمسحت\)$/, '') + ' (اتعملت واتمسحت)'; } else if (it) { it.k = 'del'; it.t = text; } else LG.items.push({ key: key, k: 'del', t: text, n: 1 }); }
    else if (it) { it.n = (it.n || 1) + 1; if (it.k !== 'add' && it.k !== 'gone') it.k = kind; if (kind !== 'add') it.t = text; }
    else LG.items.push({ key: key, k: kind, t: text, n: 1 });
    lgSave();
  }
  VE.track = lgPush;
  function lgLabel(x) { return (x.k === 'add' && x.n > 1 ? x.t + ' (×' + x.n + ')' : x.t); }
  (function lgHook() {
    var R = APP(); if (!R) { setTimeout(lgHook, 700); return; } if (R.__lg) return; R.__lg = 1;
    R.addEventListener('click', function (e) {
      try {
        var t = (e.composedPath && e.composedPath()[0]) || e.target; if (!t || !t.closest) return;
        if (t.closest('#sbtn')) { lgPush('nav', 'ضغطنا على القائمة الرئيسية', 'nav:menu'); return; }
        var sd = t.closest('.sdi[data-k]'); if (sd) { lgPush('nav', 'دخلنا على ' + (sd.textContent || '').replace(/\d+\s*$/, '').trim().slice(0, 30), 'nav:' + sd.dataset.k); return; }
        if (t.closest('[data-vea]')) return;
        var w = t.closest('.w,.vx,.dni,.ce'); if (w) { var x = (w.textContent || '').replace(/[✎🗑🎙⬇▶⏸]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60); if (x) lgPush('play', 'سمعنا: ' + x, 'play:' + x); }
      } catch (err) { }
    }, true);
  })();

  /* ---------- 📚 Revision (the trainer's, not the student's): ✓ reviewed / ✗ not reviewed, nothing in between. The share of ✓ is the session's Revision number. ---------- */
  function rvBtn(on, ch, bg) { return 'border:0;border-radius:999px;width:56px;height:44px;font:800 18px inherit;' + (on ? 'background:' + bg + ';color:#fff' : 'background:#e5e7eb;color:#374151'); }
  /* things typed before, most used first: offered while typing (any student) */
  var SUG = null;
  async function sugLoad() { if (SUG) return SUG; var c = {}; try { (await api('revision_plan?select=items,plan_text&order=id.desc&limit=150') || []).forEach(function (r) { ((r.items || []).map(function (x) { return x.t; }).concat(r.plan_text ? [r.plan_text] : [])).forEach(function (t) { t = String(t || '').trim(); if (t) c[t] = (c[t] || 0) + 1; }); }); } catch (e) { } SUG = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 40); return SUG; }
  function sugHtml() { return '<datalist id="thVEsug">' + (SUG || []).map(function (t) { return '<option value="' + esc(t).replace(/"/g, '&quot;') + '">'; }).join('') + '</datalist>'; }
  VE.revReview = async function () {
    var d = modal(''), box = d.firstChild, plan = null, today = cDay();
    box.style.maxWidth = '480px';
    async function load() {
      var r = await api('revision_plan?trainee_id=eq.' + ID + '&order=id.desc&limit=3') || [];
      plan = r.filter(function (x) { return x.status === 'planned'; })[0] || r.filter(function (x) { return x.status === 'reviewed' && String(x.reviewed_day) === today; })[0] || null;
    }
    function cnt() { var it = (plan && plan.items) || []; return { y: it.filter(function (x) { return x.res === 1; }).length, n: it.filter(function (x) { return x.res === 0; }).length, t: it.length }; }
    function paint(msg) {
      var c = cnt(), it = (plan && plan.items) || [];
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>📚 Revision · ' + esc(S.getItem('thVWname') || '') + ' · ✓ ' + c.y + ' · ✗ ' + c.n + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div>'
        + (plan && (plan.plan_text || plan.plan_voice) ? '<details style="margin:8px 0;border:1px solid #ddd6fe;border-radius:12px;padding:8px 10px;background:#faf5ff"><summary style="font-weight:800;font-size:13px;cursor:pointer">🗒 خطتك من المرة اللي فاتت</summary><div dir="auto" style="margin-top:8px;font-size:14px">' + esc(plan.plan_text || '') + '</div>' + (plan.plan_voice ? '<audio controls src="' + plan.plan_voice + '" style="width:100%;height:34px;margin-top:6px"></audio>' : '') + '</details>' : '')
        + (it.length ? '<p style="font-size:12px;margin:8px 0">اللي اتفقنا نراجعه النهارده. اسأله في كل واحدة: ✓ راجعها، أو ✗ ماراجعهاش.</p>' : '<p style="font-size:13px;margin:12px 0">مفيش حاجة متحددة للمراجعة دلوقتي. حدّد من آخر الجلسة اللي فاتت.</p>')
        + it.map(function (x, i) { return '<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;border-bottom:1px solid #e5e7eb;padding:10px 0"><span dir="auto" style="flex:1;font-weight:700;font-size:14px;overflow-wrap:anywhere">' + esc(x.t) + '</span><span style="display:flex;gap:8px;direction:ltr"><button data-r="' + i + '" data-v="0" style="' + rvBtn(x.res === 0, '✗', '#dc2626') + '">✗</button><button data-r="' + i + '" data-v="1" style="' + rvBtn(x.res === 1, '✓', '#16a34a') + '">✓</button></span></div>'; }).join('')
        + (it.length && c.y + c.n === c.t ? '<div style="margin-top:12px;padding:10px;border-radius:12px;background:rgba(22,163,74,.12);font-weight:800;text-align:center">Revision: ' + (Math.round(c.y / c.t * 100) / 10) + ' / 10</div>' : '')
        + '<button data-next style="width:100%;margin-top:12px;padding:11px;border:1px dashed #7c3aed;border-radius:12px;background:rgba(124,58,237,.08);font:800 13px inherit">⏭ حدّد مراجعة الجلسة الجاية</button><p data-m style="font-size:12px;margin:6px 0 0">' + (msg || '') + '</p>';
      box.querySelector('[data-x]').onclick = function () { d.remove(); };
      box.querySelector('[data-next]').onclick = function () { d.remove(); VE.nextRev(); };
      box.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = async function () { plan.items[+b.dataset.r].res = +b.dataset.v; await save(); }; });
    }
    async function save() {
      var c = cnt(), done = c.t > 0 && c.y + c.n === c.t, sc = done ? Math.round(c.y / c.t * 100) / 10 : null;
      try {
        var bd = { items: plan.items }; if (done) { bd.status = 'reviewed'; bd.score = sc; bd.reviewed_day = today; bd.reviewed_at = new Date().toISOString(); plan.status = 'reviewed'; plan.score = sc; } else if (plan.status === 'reviewed') { bd.status = 'planned'; bd.score = null; plan.status = 'planned'; }
        await api('revision_plan?id=eq.' + plan.id, 'PATCH', bd); var msg = '';
        if (done) { var ss = await api('daily_supply?select=id,session_number&trainee_id=eq.' + ID + '&supply_date=eq.' + today + '&order=session_number.desc&limit=1'); if (ss && ss[0]) { await api('daily_supply?id=eq.' + ss[0].id, 'PATCH', { revision: String(sc) }); msg = '✅ اتسجّل Revision ' + sc + '/10 في جلسة ' + ss[0].session_number; } else msg = '✅ الرقم ' + sc + '/10 اتحفظ وهيتسجّل مع الجلسة.'; }
        paint(msg);
      } catch (e) { paint('❌ ' + e.message); }
    }
    paint('جاري التحميل…');
    try { await load(); paint(''); } catch (e) { paint('❌ ' + e.message); }
  };
  /* what to revise NEXT session: today's log (nothing more is added once this opens) + anything typed by hand; saved as the next session's Revision list */
  VE.nextRev = function () {
    LG.frozen = true; lgSave();
    var d = modal(''), box = d.firstChild, ptxt = '', pv = { blob: null }, rows = LG.items.filter(function (x) { return x.k !== 'del'; }).map(function (x) { return { t: lgLabel(x), on: x.k === 'play' || x.k === 'add' || x.k === 'edit' }; });
    sugLoad().then(function () { var o = box.querySelector('datalist'); if (o) o.outerHTML = sugHtml(); });
    box.style.maxWidth = '480px';
    function paint(msg) {
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>⏭ هنراجع على إيه الجلسة الجاية؟</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div>'
        + '<p style="font-size:12px;margin:8px 0">اللي عملناه النهارده. علّم على اللي هتسأله فيه، وعدّل الكلام لو عايز.</p>'
        + (rows.length ? rows.map(function (r, i) { return '<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid #e5e7eb;padding:8px 0"><input type="checkbox" data-c="' + i + '"' + (r.on ? ' checked' : '') + ' style="width:22px;height:22px"><input data-t="' + i + '" dir="auto" value="' + esc(r.t).replace(/"/g, '&quot;') + '" style="flex:1;min-width:0;padding:8px;border:1px solid #e5e7eb;border-radius:8px;font:inherit"></div>'; }).join('') : '<p style="font-size:13px;margin:10px 0">مفيش حاجة متسجّلة النهارده. ضيف من تحت.</p>')
 + sugHtml()
        + '<div style="margin-top:12px;border:1px solid #fde68a;background:#fffbeb;border-radius:12px;padding:8px 10px"><b style="font-size:13px">⚠ خد بالك</b><div data-fl></div></div>'
        + '<div style="display:flex;gap:8px;margin-top:12px"><input data-add list="thVEsug" dir="auto" placeholder="ضيف حاجة بإيدك…" style="flex:1;min-width:0;padding:10px;border:1px solid #f59e0b;border-radius:10px;font:inherit"><button data-addb style="border:0;border-radius:10px;background:#f59e0b;padding:0 16px;font:800 16px inherit">＋</button></div>'
        + '<div style="margin-top:14px;border-top:1px solid #e5e7eb;padding-top:10px"><b style="font-size:13px">🗒 هنعمل إيه الجلسة الجاية؟</b><input data-pt list="thVEsug" dir="auto" value="' + esc(ptxt).replace(/"/g, '&quot;') + '" placeholder="اكتب خطتك (أو سجّل صوت)…" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit">' + micHtml('p', pv) + '</div>'
        + '<button data-ok style="width:100%;margin-top:12px;padding:12px;border:0;border-radius:12px;background:#7c3aed;color:#fff;font:800 14px inherit">💾 حفظ للجلسة الجاية</button><p data-m style="font-size:12px;margin:6px 0 0">' + (msg || '') + '</p>';
      box.querySelector('[data-x]').onclick = function () { d.remove(); };
      flagsRender(box.querySelector('[data-fl]'));
      box.querySelectorAll('[data-c]').forEach(function (c) { c.onchange = function () { rows[+c.dataset.c].on = c.checked; }; });
      box.querySelectorAll('[data-t]').forEach(function (c) { c.oninput = function () { rows[+c.dataset.t].t = c.value; }; });
      box.querySelector('[data-pt]').oninput = function () { ptxt = this.value; };
      micWire(box, function () { return pv; }, function () { var sc = d.scrollTop; paint(''); d.scrollTop = sc; });
      var add = function () { var v = box.querySelector('[data-add]').value.trim(); if (!v) return; rows.push({ t: v, on: true }); paint(''); };
      box.querySelector('[data-addb]').onclick = add; box.querySelector('[data-add]').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } };
      box.querySelector('[data-ok]').onclick = async function () {
        var sel = rows.filter(function (r) { return r.on && String(r.t).trim(); }); var m = box.querySelector('[data-m]');
        if (!sel.length && !ptxt.trim() && !pv.blob) { m.textContent = 'علّم على حاجة أو اكتب خطتك.'; return; }
        m.textContent = 'جاري الحفظ…'; ptxt = (box.querySelector('[data-pt]') || {}).value || ptxt;
        try { var pvu = pv.blob ? await uploadAudio(pv.blob, 'guide-voice') : null; await api('revision_plan', 'POST', { trainee_id: ID, items: sel.map(function (r) { return { t: String(r.t).trim(), res: null }; }), planned_day: cDay(), plan_text: ptxt.trim() || null, plan_voice: pvu }); LG = { day: cDay(), items: [], frozen: false }; lgSave(); paint('✅ اتحفظ ' + sel.length + ' للجلسة الجاية'); setTimeout(function () { d.remove(); }, 1200); } catch (e) { m.textContent = '❌ ' + e.message; }
      };
    }
    paint('');
    d.querySelector('[data-x]').addEventListener('click', function () { LG.frozen = false; lgSave(); });
  };


  /* ===== خد بالك: per-student heads-up notes (text or voice), stay until deleted, shown at punch-in and in the close-of-session dialog ===== */
  async function flagsRender(el, onChange) {
    var list = []; try { list = await api('trainer_flags?trainee_id=eq.' + ID + '&order=done.asc,id.desc') || []; } catch (e) { }
    var nv = { blob: null }, txt = '', kind = 'watch';
    function paint(msg) {
      el.innerHTML = (list.length ? list.map(function (f) {
        return '<div style="display:flex;gap:8px;align-items:flex-start;border-bottom:1px solid #e5e7eb;padding:8px 0"><input type="checkbox" data-fd="' + f.id + '"' + (f.done ? ' checked' : '') + ' style="width:22px;height:22px;margin-top:2px"><div style="flex:1;min-width:0;' + (f.done ? 'opacity:.5;text-decoration:line-through' : '') + '"><div dir="auto" style="font-size:14px;white-space:pre-wrap">' + (f.kind === 'next' ? '<b style="color:#0f766e">➡ المرة الجاية: </b>' : '') + esc(f.note || '') + '</div>' + (f.voice_url ? '<audio controls src="' + esc(f.voice_url) + '" style="height:30px;max-width:100%;margin-top:4px"></audio>' : '') + '</div><a href="#" data-fx="' + f.id + '" style="color:#dc2626;text-decoration:none">✕</a></div>';
      }).join('') : '<p style="font-size:13px;margin:8px 0">مفيش حاجات متسجّلة للطالب ده.</p>')
        + '<div style="display:flex;gap:6px;margin-top:10px"><button data-fk="watch" style="flex:1;padding:8px;border-radius:10px;border:1px solid #f59e0b;font:800 13px inherit;background:' + (kind === 'watch' ? '#f59e0b' : '#fff') + '">⚠ خد بالك</button><button data-fk="next" style="flex:1;padding:8px;border-radius:10px;border:1px solid #0f766e;font:800 13px inherit;color:' + (kind === 'next' ? '#fff' : '#0f766e') + ';background:' + (kind === 'next' ? '#0f766e' : '#fff') + '">➡ المرة الجاية</button></div>'
        + '<div style="display:flex;gap:8px;margin-top:8px"><input data-fn dir="auto" value="' + esc(txt).replace(/"/g, '&quot;') + '" placeholder="' + (kind === 'next' ? 'هنعمل إيه المرة الجاية…' : 'اكتب حاجة تاخد بالك منها…') + '" style="flex:1;min-width:0;padding:10px;border:1px solid #f59e0b;border-radius:10px;font:inherit"><button data-fadd style="border:0;border-radius:10px;background:#f59e0b;padding:0 16px;font:800 16px inherit">＋</button></div>'
        + micHtml('f', nv) + '<p data-fm style="font-size:12px;margin:4px 0 0">' + (msg || '') + '</p>';
      el.querySelector('[data-fn]').oninput = function () { txt = this.value; };
      el.querySelectorAll('[data-fk]').forEach(function (b) { b.onclick = function () { kind = b.dataset.fk; paint(''); }; });
      micWire(el, function () { return nv; }, function () { paint(''); });
      el.querySelectorAll('[data-fd]').forEach(function (c) { c.onchange = async function () { var f = list.filter(function (x) { return String(x.id) === c.dataset.fd; })[0]; f.done = c.checked; try { await api('trainer_flags?id=eq.' + f.id, 'PATCH', { done: c.checked, done_at: c.checked ? new Date().toISOString() : null }); } catch (e) { } list.sort(function (a, b) { return (a.done - b.done) || (b.id - a.id); }); paint(''); if (onChange) onChange(list); }; });
      el.querySelectorAll('[data-fx]').forEach(function (a) { a.onclick = async function (e) { e.preventDefault(); if (!confirm('تمسحها خالص؟')) return; try { await api('trainer_flags?id=eq.' + a.dataset.fx, 'DELETE'); list = list.filter(function (x) { return String(x.id) !== a.dataset.fx; }); paint(''); if (onChange) onChange(list); } catch (er) { } }; });
      el.querySelector('[data-fadd]').onclick = async function () {
        var v = (el.querySelector('[data-fn]').value || '').trim(); var m = el.querySelector('[data-fm]');
        if (!v && !nv.blob) { m.textContent = 'اكتب حاجة أو سجّل صوت.'; return; }
        m.textContent = 'جاري الحفظ…';
        try { var u = nv.blob ? await uploadAudio(nv.blob, 'guide-voice') : null; var r = await api('trainer_flags', 'POST', { trainee_id: ID, note: v || null, voice_url: u, kind: kind }); if (r && r[0]) list.unshift(r[0]); txt = ''; nv = { blob: null }; paint('✅ اتسجّلت'); if (onChange) onChange(list); } catch (e) { m.textContent = '❌ ' + e.message; }
      };
    }
    paint(''); return list;
  }
  VE.flags = function () {
    var d = modal(''), box = d.firstChild; box.style.maxWidth = '480px';
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>⚠ خد بالك · ➡ المرة الجاية</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div><p style="font-size:12px;margin:6px 0">حاجات تفتكرها عن الطالب ده، واللي هتاخده المرة الجاية. هتظهر في آخر الجلسة وفي أولها اللي بعدها. علّم ✓ لما تخلص، أو سيبها.</p><div data-fl></div>';
    box.querySelector('[data-x]').onclick = function () { d.remove(); }; flagsRender(box.querySelector('[data-fl]'));
  };
  /* ===== المطلوب: ➕ إضافة مطلب (any time), + grading what was asked in a PRIOR session (right / wrong / out of the count). Never forced — lives in the basket, with a red dot when something needs attention. Confirmed at session-close if still ungraded. ===== */
  async function reqPending() { try { return await api('review_items?trainee_id=eq.' + ID + '&revision_result=is.null&session_id=not.is.null&select=id&limit=1') || []; } catch (e) { return []; } }
  VE.reqDot = async function () { try { var b = host().querySelector('#thVErq'); if (!b) return; var p = await reqPending(); b.querySelector('.rqd') && b.querySelector('.rqd').remove(); if (p.length) { var i = document.createElement('i'); i.className = 'rqd'; i.style.cssText = 'position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px #1b1f2b'; b.style.position = 'relative'; b.appendChild(i); } } catch (e) { } };
  VE.reqAdd = async function (subject, content) {
    if (!String(content || '').trim()) throw new Error('اكتب المطلوب');
    return api('rpc/admin_review_add', 'POST', { p_tid: ID, p_subject: subject || null, p_content: content.trim() });
  };
  VE.reqHub = async function () {
    var d = modal(''), box = d.firstChild; box.style.maxWidth = '480px';
    var items = [], grade = {}, sid = null, nextStart = null, subj = '', cont = '';
    function row(i) {
      var g = grade[i.id] || i.revision_result, dn = i.status === 'done' || i.status === 'missed';
      function bt(v, label, col) { return '<button type="button" data-g="' + i.id + '" data-v="' + v + '" style="flex:1;padding:8px 0;border-radius:10px;border:' + (g === v ? '0' : '1px solid ' + col) + ';background:' + (g === v ? col : 'transparent') + ';color:' + (g === v ? '#111' : col) + ';font:800 12px inherit">' + label + '</button>'; }
      return '<div style="border-bottom:1px solid #e5e7eb;padding:9px 0"><div style="font-size:12px;opacity:.6">' + esc(i.subject || '') + '</div><div dir="auto" style="font-weight:700">' + esc(i.content || '') + '</div><div style="font-size:12px;margin:2px 0 6px;color:' + (i.status === 'done' ? '#16a34a' : i.status === 'missed' ? '#dc2626' : '#d97706') + '">' + (i.status === 'done' ? 'خلّصها' : i.status === 'missed' ? 'فاتت (إجازة/جمعة)' : 'لسه ما خلّصهاش') + '</div>'
        + '<div style="display:flex;gap:6px">' + bt('right', '✓ صح', '#16a34a') + bt('wrong', '✗ غلط', '#dc2626') + bt('out', '⦸ ما تحسبهاش', '#6b7280') + '</div></div>';
    }
    function paint(msg) {
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>📌 المطلوب</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div>'
        + '<div style="border:1px dashed #0f766e;border-radius:12px;padding:10px;margin:10px 0"><b style="font-size:13px">➕ إضافة مطلب جديد</b><input data-sub dir="auto" value="' + esc(subj).replace(/"/g, '&quot;') + '" placeholder="العنوان (اختياري)" style="width:100%;box-sizing:border-box;margin-top:6px;padding:9px;border:1px solid #e5e7eb;border-radius:9px;font:inherit"><textarea data-cont dir="auto" placeholder="المطلوب (لينك هيشتغل لو حطيته)" style="width:100%;box-sizing:border-box;margin-top:6px;padding:9px;border:1px solid #e5e7eb;border-radius:9px;font:inherit;min-height:60px">' + esc(cont) + '</textarea><button data-add style="width:100%;margin-top:6px;padding:9px;border:0;border-radius:9px;background:#0f766e;color:#fff;font:800 13px inherit">ضيف</button></div>'
        + (items.length ? '<p style="font-size:12px;margin:8px 0">راجع معاه اللي اتطلب المرة اللي فاتت: ✓ صح، ✗ غلط، أو ⦸ ما تحسبهاش خالص.</p>' + items.map(row).join('') + '<button data-ok style="width:100%;margin-top:12px;padding:11px;border:0;border-radius:12px;background:#7c3aed;color:#fff;font:800 14px inherit">تم، احسب الالتزام والمراجعة</button>' : '<p style="font-size:13px;margin:12px 0">مفيش حاجة محتاجة تقييم دلوقتي.</p>')
        + '<p data-m style="font-size:12px;margin:6px 0 0">' + (msg || '') + '</p>';
      box.querySelector('[data-x]').onclick = function () { d.remove(); };
      box.querySelector('[data-sub]').oninput = function () { subj = this.value; };
      box.querySelector('[data-cont]').oninput = function () { cont = this.value; };
      box.querySelector('[data-add]').onclick = async function () {
        var m = box.querySelector('[data-m]'); m.textContent = 'جاري الحفظ…';
        try { await VE.reqAdd(subj, cont); subj = ''; cont = ''; m.textContent = '✓ اتبعتله'; VE.reqDot(); setTimeout(function () { paint(''); }, 700); } catch (e) { m.textContent = '❌ ' + e.message; }
      };
      box.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { grade[b.dataset.g] = b.dataset.v; paint(''); }; });
      var ok = box.querySelector('[data-ok]'); if (ok) ok.onclick = async function () {
        var m = box.querySelector('[data-m]'); m.textContent = 'جاري الحساب…';
        try {
          for (var k = 0; k < items.length; k++) await api('rpc/admin_review_grade', 'POST', { p_id: items[k].id, p_result: grade[items[k].id] || items[k].revision_result || 'wrong' });
          var res = await api('rpc/review_finalize', 'POST', { p_session: sid, p_next_start: nextStart });
          m.textContent = '✓ الالتزام ' + (res && res.compliance != null ? res.compliance : '—') + '/10 · المراجعة ' + (res && res.review != null ? res.review : '—') + '/10'; VE.reqDot(); setTimeout(function () { d.remove(); }, 1600);
        } catch (e) { m.textContent = '❌ ' + e.message; }
      };
    }
    try {
      var pend = await api('review_items?trainee_id=eq.' + ID + '&revision_result=is.null&session_id=not.is.null&select=id,session_id,subject,content,status,done_at&order=id.asc') || [];
      if (pend.length) {
        sid = pend[0].session_id; items = pend.filter(function (i) { return i.session_id === sid; });
        var ns = null; try { ns = await api('rpc/admin_next_session', 'POST', { p_tid: ID }); } catch (e) { }
        nextStart = ns ? await cairoMs(String(ns).slice(0, 10), String(ns).slice(11, 19)) : Date.now() + 3 * 3600e3;
        nextStart = new Date(nextStart).toISOString();
      }
    } catch (e) { }
    paint('');
  };
  VE.flagsAuto = async function () { try { var o = await api('trainer_flags?select=id&trainee_id=eq.' + ID + '&done=eq.false&limit=1'); if (o && o.length) VE.flags(); } catch (e) { } };


  /* ===== Usage: which buttons the student opens most (all time / 7 days / last session) + a faint heat tint on his sidebar buttons ===== */
  function heatCol(t, a) { var h = Math.round(58 * (1 - t)); return 'hsla(' + h + ',92%,52%,' + (a == null ? (0.18 + 0.2 * t).toFixed(2) : a) + ')'; }   /* few = yellow, middle = orange, most = red */
  function tapLabel(k) { var a = APP(), b = a && a.querySelector('#side .sdi[data-k="' + k + '"] span'); return (b && b.textContent.trim()) || k; }
  function heatScale(counts) { var max = 0; Object.keys(counts).forEach(function (k) { if (counts[k] > max) max = counts[k]; }); return function (n) { return max > 0 && n > 0 ? Math.log(1 + n) / Math.log(1 + max) : -1; }; }
  var HEAT = { on: false, counts: null, tm: null };
  function heatPaint() {
    var a = APP(); if (!a) return;
    a.querySelectorAll('#side .sdi[data-k]').forEach(function (b) { b.style.removeProperty('background-color'); b.style.removeProperty('box-shadow'); });
    if (!HEAT.on || !HEAT.counts) return; var sc = heatScale(HEAT.counts);
    a.querySelectorAll('#side .sdi[data-k]').forEach(function (b) { var t = sc(HEAT.counts[b.dataset.k] || 0); if (t < 0) return; b.style.setProperty('background-color', heatCol(t), 'important'); b.style.setProperty('box-shadow', 'inset 0 0 0 1px ' + heatCol(t, 0.55), 'important'); });
  }
  async function cairoMs(day, hms) {
    var z = new Date(day + 'T' + (hms || '00:00:00').slice(0, 8) + 'Z'), f = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', timeZoneName: 'shortOffset' }).formatToParts(z).filter(function (x) { return x.type === 'timeZoneName'; })[0], m = /GMT([+-]\d+)/.exec(f ? f.value : '');
    return z.getTime() - (m ? +m[1] : 2) * 3600e3;
  }
  VE.usage = async function () {
    var d = modal(''), box = d.firstChild; box.style.maxWidth = '480px'; var tab = 'all', rows = [], lastS = null;
    box.innerHTML = '<p>جاري التحميل…</p>';
    try {
      rows = await api('button_taps?select=button,at&trainee_id=eq.' + ID + '&order=at.desc&limit=5000') || [];
      var ls = await api('session_live?select=day,start_time,end_time&trainee_id=eq.' + ID + '&status=eq.done&order=day.desc,end_time.desc&limit=1');
      lastS = ls && ls[0] ? { a: await cairoMs(ls[0].day, ls[0].start_time), b: await cairoMs(ls[0].day, ls[0].end_time) } : null;
    } catch (e) { box.innerHTML = '<p>❌ ' + esc(e.message) + '</p>'; return; }
    function counts(t) {
      var c = {}, now = Date.now(), lo = t === 'week' ? now - 7 * 864e5 : t === 'last' && lastS ? lastS.a : 0, hi = t === 'last' && lastS ? lastS.b : Infinity;
      rows.forEach(function (r) { var x = Date.parse(r.at); if (x >= lo && x <= hi) { var o = c[r.button] || (c[r.button] = { n: 0, last: 0 }); o.n++; if (x > o.last) o.last = x; } });
      return c;
    }
    function paint() {
      var c = counts(tab), keys = Object.keys(c).sort(function (a, b) { return c[b].n - c[a].n; }), flat = {}; keys.forEach(function (k) { flat[k] = c[k].n; }); var sc = heatScale(flat);
      HEAT.counts = flat; if (HEAT.on) heatPaint();
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🔥 استخدام الأزرار</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div>'
        + '<div style="display:flex;gap:6px;margin:10px 0">' + [['all', 'الكل'], ['week', 'آخر 7 أيام'], ['last', 'آخر جلسة']].map(function (t) { return '<button data-tb="' + t[0] + '" style="flex:1;padding:8px;border-radius:10px;border:1px solid #cbd5e1;font:800 13px inherit;background:' + (tab === t[0] ? '#111827' : '#fff') + ';color:' + (tab === t[0] ? '#fff' : '#111827') + '">' + t[1] + '</button>'; }).join('') + '</div>'
        + (tab === 'last' && !lastS ? '<p style="font-size:13px">مفيش جلسة مقفولة لسه.</p>' : '')
        + (keys.length ? keys.map(function (k) { var t = Math.max(0, sc(c[k].n)), w = Math.max(6, Math.round(t * 100)); return '<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><b>' + esc(tapLabel(k)) + '</b><span>' + c[k].n + ' مرة · ' + new Date(c[k].last).toLocaleString('en-GB', { timeZone: 'Africa/Cairo', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span></div><div style="height:9px;border-radius:6px;background:#e5e7eb;overflow:hidden"><div style="height:100%;width:' + w + '%;background:' + heatCol(t, 1) + '"></div></div></div>'; }).join('') : '<p style="font-size:13px">مفيش فتح مسجّل في الفترة دي. (التسجيل بالوقت شغّال من دلوقتي ورايح.)</p>')
        + '<div style="margin-top:12px"><div style="height:12px;border-radius:7px;background:linear-gradient(90deg,hsl(58,92%,52%),hsl(29,92%,52%),hsl(0,92%,52%))"></div><div style="display:flex;justify-content:space-between;font-size:11px;margin-top:2px"><span>أقل استخدام</span><span>أكتر استخدام</span></div></div>'
        + '<button data-heat style="width:100%;margin-top:10px;padding:10px;border:0;border-radius:10px;background:' + (HEAT.on ? '#dc2626' : '#111827') + ';color:#fff;font:800 14px inherit">' + (HEAT.on ? 'شيل التلوين من الأزرار' : 'لوّن أزرار الطالب بالاستخدام') + '</button>';
      box.querySelector('[data-x]').onclick = function () { d.remove(); };
      box.querySelectorAll('[data-tb]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tb; paint(); }; });
      box.querySelector('[data-heat]').onclick = function () { HEAT.on = !HEAT.on; clearInterval(HEAT.tm); if (HEAT.on) HEAT.tm = setInterval(heatPaint, 1500); heatPaint(); paint(); };
    }
    paint();
  };

  /* ===== "!" under every sidebar box: exactly what the student opened / tapped / played there, to the second ===== */
  var OPENED = {};
  async function openedLoad() { try { (await api('trainee_button_usage?select=button,last_at&trainee_id=eq.' + ID) || []).forEach(function (r) { OPENED[r.button] = Date.parse(r.last_at) || 0; }); window.__thOpened = OPENED; } catch (e) { } }
  var EVL = { open: 'فتح', tap: 'ضغط على', play: 'شغّل' };
  VE.boxLog = async function (k) {
    var d = modal(''), box = d.firstChild; box.style.maxWidth = '480px'; box.innerHTML = '<p>جاري التحميل…</p>';
    var ev = [], tp = [];
    try { ev = await api('student_events?select=action,label,at&trainee_id=eq.' + ID + '&button=eq.' + encodeURIComponent(k) + '&order=at.desc&limit=400') || []; tp = await api('button_taps?select=at&trainee_id=eq.' + ID + '&button=eq.' + encodeURIComponent(k) + '&order=at.desc&limit=400') || []; } catch (e) { box.innerHTML = '<p>❌ ' + esc(e.message) + '</p>'; return; }
    var first = ev.length ? Date.parse(ev[ev.length - 1].at) : Infinity;
    tp.forEach(function (r) { if (Date.parse(r.at) < first - 2000) ev.push({ action: 'open', label: '', at: r.at, old: 1 }); });
    ev.sort(function (a, b) { return Date.parse(b.at) - Date.parse(a.at); });
    var opens = ev.filter(function (e) { return e.action === 'open'; }), plays = ev.filter(function (e) { return e.action === 'play'; }), taps = ev.filter(function (e) { return e.action === 'tap'; });
    var fm = function (t) { return new Date(t).toLocaleString('en-GB', { timeZone: 'Africa/Cairo', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); };
    var nm = (function () { var a = APP(), b = a && a.querySelector('#side .sdi[data-k="' + k + '"] span'); return (b && b.textContent.trim()) || k; })();
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>❗ ' + esc(nm) + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div>'
      + '<div style="display:flex;gap:6px;margin:10px 0;text-align:center">' + [['فتح', opens.length], ['ضغطات', taps.length], ['تشغيل', plays.length]].map(function (x) { return '<div style="flex:1;background:#f3f4f6;border-radius:10px;padding:8px"><div style="font:800 20px Inter,sans-serif">' + x[1] + '</div><div style="font-size:12px">' + x[0] + '</div></div>'; }).join('') + '</div>'
      + (opens.length ? '<p style="font-size:13px;margin:4px 0">أول فتح: <b dir="ltr">' + fm(opens[opens.length - 1].at) + '</b> · آخر فتح: <b dir="ltr">' + fm(opens[0].at) + '</b></p>' : '<p style="font-size:13px;margin:4px 0"><b>لسه ما فتحش الزرار ده خالص.</b></p>')
      + '<p style="font-size:11px;color:#6b7280;margin:2px 0 8px">التفاصيل (الضغط والتشغيل) بتتسجّل من الدلوقتي. الفتحات القديمة من قبل كده من غير تفاصيل.</p>'
      + (ev.length ? '<div style="max-height:52vh;overflow:auto">' + ev.map(function (e) { return '<div style="display:flex;gap:8px;border-bottom:1px solid #e5e7eb;padding:6px 0;font-size:13px"><span dir="ltr" style="flex:none;color:#6b7280;font-variant-numeric:tabular-nums">' + fm(e.at) + '</span><span dir="auto" style="flex:1;min-width:0;overflow-wrap:anywhere"><b>' + (EVL[e.action] || e.action) + '</b> ' + esc(e.label || '') + (e.old ? ' <small style="color:#9ca3af">(قديم)</small>' : '') + '</span></div>'; }).join('') + '</div>' : '');
    box.querySelector('[data-x]').onclick = function () { d.remove(); };
  };
  function infoPaint() {
    var a = APP(); if (!a) return;
    if (!a.__vei) { a.__vei = 1; a.addEventListener('click', function (e) { var i = e.target.closest && e.target.closest('.thVEi'); if (!i) return; e.stopPropagation(); e.preventDefault(); VE.boxLog(i.dataset.k); }, true); }
    a.querySelectorAll('#side .sdi[data-k]').forEach(function (b) {
      if (b.querySelector('.thVEi')) return; b.style.position = b.style.position || 'relative';
      var i = document.createElement('i'); i.className = 'thVEi'; i.dataset.k = b.dataset.k; i.textContent = '!';
      i.style.cssText = 'position:absolute;bottom:3px;inset-inline-end:6px;width:18px;height:18px;border-radius:50%;background:#f59e0b;color:#111;font:800 12px/18px Inter,sans-serif;text-align:center;font-style:normal;z-index:4;cursor:pointer';
      b.appendChild(i);
    });
  }
  openedLoad(); setInterval(openedLoad, 20000); setInterval(infoPaint, 1500);

  VE.vitals = vitals;

  /* ===== Comments: the trainer's private sticky notes about this student (never shown to the student) ===== */
  (function () {
    var NT = [], open = {}, ST = 'thVEcm';
    var FS = [13, 16, 20], pageKey = function () { var a = APP(); if (!a) return 'home'; var W = a.getElementById('W'); if (!W || !W.classList.contains('lay')) return 'home'; var o = a.querySelector('#side .sdi.on'); return (o && o.dataset.k) || 'home'; };
    var pageName = function (k) { if (!k || k === 'home') return k === 'home' ? 'الرئيسية' : 'عام'; var a = APP(), b = a && a.querySelector('#side .sdi[data-k="' + k + '"] span'); return (b && b.textContent.trim()) || k; };
    async function load() { try { NT = await api('trainer_comments?trainee_id=eq.' + ID + '&deleted_at=is.null&order=id.desc') || []; } catch (e) { NT = NT || []; } mark(); }
    function css() {
      if (document.getElementById('thVEcmS')) return; var s = document.createElement('style'); s.id = 'thVEcmS';
      s.textContent = '.cmS{position:fixed;z-index:2147483646;width:min(300px,86vw);background:#fde68a;color:#3b2f06;border-radius:6px 6px 14px 14px;box-shadow:0 10px 30px rgba(0,0,0,.4);font-family:Cairo,Inter,sans-serif;display:flex;flex-direction:column;max-height:70vh}'
        + '.cmS .h{display:flex;align-items:center;gap:4px;padding:6px 6px 4px 8px;background:#fcd34d;border-radius:6px 6px 0 0;touch-action:none;cursor:grab}.cmS .h input{flex:1;min-width:0;border:0;background:transparent;font:800 14px Cairo,Inter,sans-serif;color:inherit;outline:0}'
        + '.cmS .b{border:0;background:transparent;color:inherit;width:28px;height:28px;border-radius:8px;font:800 14px Inter,sans-serif;cursor:pointer;display:grid;place-items:center;padding:0}.cmS .b.on{background:rgba(0,0,0,.14)}'
        + '.cmS textarea{flex:1;min-height:130px;border:0;background:transparent;resize:none;padding:10px 12px;color:inherit;font-family:Cairo,Inter,sans-serif;line-height:1.7;outline:0}'
        + '.cmS .f{display:flex;gap:6px;align-items:center;padding:4px 8px 8px}.cmS .vr{height:30px;padding:0 10px;border-radius:99px;border:0;background:#3b2f06;color:#fde68a;font:800 12px Inter,sans-serif;cursor:pointer;display:inline-flex;gap:6px;align-items:center}.cmS .vr.rec{background:#dc2626;color:#fff}.cmS .st{margin-inline-start:auto;font-size:11px;opacity:.6}'
        + '.cmM{position:fixed;z-index:2147483646;max-width:150px;padding:5px 12px;border-radius:99px;background:#fcd34d;color:#3b2f06;font:800 12px Cairo,Inter,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:0}'
        + '.cmD{position:fixed;z-index:2147483645;top:calc(var(--hh,60px) + 62px);inset-inline-start:8px;width:26px;height:26px;border-radius:7px;background:#fcd34d;color:#3b2f06;display:grid;place-items:center;font:800 13px Inter,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.4);border:0;cursor:pointer}'
        + '.cmN{position:absolute;top:4px;inset-inline-start:4px;width:9px;height:9px;border-radius:50%;background:#fcd34d;box-shadow:0 0 6px #fcd34d}';
      document.head.appendChild(s);
    }
    var get = function (id) { return NT.find(function (n) { return n.id === id; }); };
    var pos = function (id) { try { return JSON.parse(localStorage.getItem(ST + ':p:' + id) || 'null'); } catch (e) { return null; } };
    var spos = function (id, x, y) { try { localStorage.setItem(ST + ':p:' + id, JSON.stringify({ x: x, y: y })); } catch (e) { } };
    async function patch(n, o) { o.updated_at = new Date().toISOString(); Object.assign(n, o); try { await api('trainer_comments?id=eq.' + n.id, 'PATCH', o); } catch (e) { } }
    async function signed(p) { var r = await RF(SB + '/storage/v1/object/sign/trainer-notes/' + p, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 3600 }) }); var j = await r.json(); return j.signedURL ? SB + '/storage/v1' + j.signedURL : null; }
    function sticky(id, minimized) {
      css(); var n = get(id); if (!n) return; var old = open[id]; if (old) { old.el.remove(); }
      var p = pos(id) || { x: 14 + (Object.keys(open).length * 18) % 80, y: 120 + (Object.keys(open).length * 22) % 120 };
      var el = document.createElement('div'); open[id] = { el: el };
      var clamp = function () { var r = el.getBoundingClientRect(); p.x = Math.max(0, Math.min(window.innerWidth - Math.min(r.width, 120), p.x)); p.y = Math.max(0, Math.min(window.innerHeight - 40, p.y)); el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; };
      var drag = function (h) { h.addEventListener('pointerdown', function (e) { if (e.target.closest('.b,input,textarea')) return; var sx = e.clientX - p.x, sy = e.clientY - p.y, mv = 0; try { h.setPointerCapture(e.pointerId); } catch (x) { } h.onpointermove = function (ev) { mv = 1; p.x = ev.clientX - sx; p.y = ev.clientY - sy; clamp(); }; h.onpointerup = h.onpointercancel = function () { h.onpointermove = h.onpointerup = h.onpointercancel = null; spos(id, p.x, p.y); if (!mv && h.dataset.tap) h.click(); }; }); };
      if (minimized) {
        el.className = 'cmM'; el.textContent = '📝 ' + (n.title || 'Sticky'); host().appendChild(el); clamp(); drag(el); el.dataset.tap = 1; el.onclick = function () { sticky(id, false); }; open[id].min = 1; return;
      }
      el.className = 'cmS';
      el.innerHTML = '<div class="h"><input placeholder="عنوان" maxlength="60"><button class="b" data-a="tag" title="tag">🏷</button><button class="b" data-a="fs" title="font">A</button><button class="b" data-a="min" title="minimize">—</button><button class="b" data-a="x" title="close">✕</button></div><textarea placeholder="اكتب هنا…"></textarea><div class="f"><button class="vr" data-a="rec">🎙 <span>تسجيل</span></button><button class="vr" data-a="play" style="display:none">▶ <span></span></button><button class="b" data-a="vdel" style="display:none" title="امسح الصوت">🗑</button><span class="st"></span></div>';
      host().appendChild(el); clamp();
      var ti = el.querySelector('input'), ta = el.querySelector('textarea'), stt = el.querySelector('.st'), rec = el.querySelector('[data-a=rec]'), pl = el.querySelector('[data-a=play]'), vd = el.querySelector('[data-a=vdel]');
      ti.value = n.title || ''; ta.value = n.body || ''; var setFs = function () { ta.style.fontSize = FS[n.fsize == null ? 1 : n.fsize] + 'px'; el.querySelector('[data-a=fs]').style.fontSize = (11 + 3 * (n.fsize == null ? 1 : n.fsize)) + 'px'; }; setFs();
      var voiceUi = function () { var has = !!n.voice_path; pl.style.display = has ? '' : 'none'; vd.style.display = has ? '' : 'none'; pl.querySelector('span').textContent = n.voice_secs ? fmt(n.voice_secs) : ''; rec.querySelector('span').textContent = has ? 'استبدل' : 'تسجيل'; }; voiceUi();
      var fmt = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }; voiceUi();
      var tm = 0, save = function () { clearTimeout(tm); tm = setTimeout(async function () { stt.textContent = '…'; await patch(n, { title: ti.value.trim(), body: ta.value }); stt.textContent = '✓'; setTimeout(function () { stt.textContent = ''; }, 1200); }, 1000); };
      ti.oninput = ta.oninput = save; drag(el.querySelector('.h'));
      var mr = null, chunks = [], t0 = 0, tick = 0, audio = null;
      el.addEventListener('click', async function (e) {
        var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a;
        if (a === 'x') { clearTimeout(tm); await patch(n, { title: ti.value.trim(), body: ta.value }); el.remove(); delete open[id]; mark(); return; }
        if (a === 'min') { await patch(n, { title: ti.value.trim(), body: ta.value }); sticky(id, true); return; }
        if (a === 'fs') { n.fsize = ((n.fsize == null ? 1 : n.fsize) + 1) % 3; setFs(); patch(n, { fsize: n.fsize }); return; }
        if (a === 'tag') { tagPick(n, function () { mark(); }); return; }
        if (a === 'play') { if (audio && !audio.paused) { audio.pause(); return; } var u = await signed(n.voice_path); if (!u) return; audio = new Audio(u); audio.play().catch(function () { }); return; }
        if (a === 'vdel') { var pth = n.voice_path; await patch(n, { voice_path: null, voice_secs: null }); try { await RF(SB + '/storage/v1/object/trainer-notes/' + pth, { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + tok() } }); } catch (x) { } voiceUi(); return; }
        if (a === 'rec') {
          if (mr && mr.state === 'recording') { mr.stop(); return; }
          try {
            var ms = await navigator.mediaDevices.getUserMedia({ audio: true }), mt = (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm')) ? 'audio/webm' : (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
            mr = new MediaRecorder(ms, mt ? { mimeType: mt } : undefined); chunks = []; t0 = Date.now();
            mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
            mr.onstop = async function () {
              clearInterval(tick); ms.getTracks().forEach(function (t) { t.stop(); }); rec.classList.remove('rec'); var secs = Math.max(1, Math.round((Date.now() - t0) / 1000)), blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }), ext = /mp4/.test(blob.type) ? 'm4a' : 'webm', path = ID + '/' + Date.now() + '.' + ext;
              rec.querySelector('span').textContent = '…';
              try { var r = await RF(SB + '/storage/v1/object/trainer-notes/' + path, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': blob.type, 'x-upsert': 'true' }, body: blob }); if (!r.ok) throw new Error(r.status); var oldp = n.voice_path; await patch(n, { voice_path: path, voice_secs: secs }); if (oldp) RF(SB + '/storage/v1/object/trainer-notes/' + oldp, { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + tok() } }).catch(function () { }); } catch (x) { stt.textContent = '❌'; }
              voiceUi();
            };
            mr.start(); rec.classList.add('rec'); tick = setInterval(function () { rec.querySelector('span').textContent = fmt(Math.round((Date.now() - t0) / 1000)) + ' ■'; }, 250);
          } catch (x) { stt.textContent = '🎙 ❌'; }
        }
      });
    }
    function tagPick(n, done) {
      var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px'; var box = document.createElement('div'); box.style.cssText = 'background:#fff;color:#111;border-radius:18px;padding:16px;width:min(360px,100%);max-height:80vh;overflow:auto;font-family:Cairo,Inter,sans-serif'; d.appendChild(box);
      var a = APP(), here = pageKey(), opts = [['', 'عام (مش مربوط بزرار)'], [here, 'هنا — ' + pageName(here)]]; if (a) a.querySelectorAll('#side .sdi[data-k]').forEach(function (b) { var k = b.dataset.k; if (k !== here && !opts.some(function (o) { return o[0] === k; })) opts.push([k, (b.querySelector('span') ? b.querySelector('span').textContent.trim() : k)]); });
      box.innerHTML = '<b>اربط الملاحظة بـ…</b>' + opts.map(function (o) { return '<button data-k="' + esc(o[0]) + '" style="display:block;width:100%;text-align:start;margin-top:8px;padding:10px 12px;border-radius:12px;border:1px solid #e5e7eb;background:' + ((n.tag || '') === o[0] ? '#fde68a' : '#f9fafb') + ';font:700 14px inherit">' + esc(o[1]) + '</button>'; }).join('');
      box.onclick = async function (e) { var b = e.target.closest('[data-k]'); if (!b) return; await patch(n, { tag: b.dataset.k || null }); d.remove(); done && done(); }; d.onclick = function (e) { if (e.target === d) d.remove(); }; host().appendChild(d);
    }
    async function mark() {   /* a small yellow dot on the buttons that have a note + a tiny square inside the page that has one */
      var a = APP(); if (!a) return; a.querySelectorAll('.cmN').forEach(function (x) { x.remove(); }); var k = pageKey(), R = document.querySelectorAll('.cmD'); R.forEach(function (x) { x.remove(); });
      var tags = {}; NT.forEach(function (n) { if (n.tag) (tags[n.tag] = tags[n.tag] || []).push(n); });
      Object.keys(tags).forEach(function (t) { var b = a.querySelector('#side .sdi[data-k="' + t + '"]'); if (b) { b.style.position = b.style.position || 'relative'; var i = document.createElement('i'); i.className = 'cmN'; b.appendChild(i); } });
      if (tags[k]) { css(); var sq = document.createElement('button'); sq.className = 'cmD'; sq.type = 'button'; sq.textContent = '📝'; sq.title = tags[k].length + ' ملاحظة'; sq.onclick = function () { tags[k].forEach(function (n) { sticky(n.id, false); }); }; host().appendChild(sq); }
    }
    function panel() {
      css(); var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center'; var box = document.createElement('div'); box.style.cssText = 'background:#fff;color:#111;border-radius:22px 22px 0 0;padding:16px 16px 22px;width:min(520px,100%);max-height:78vh;overflow:auto;font-family:Cairo,Inter,sans-serif'; d.appendChild(box);
      var paint = function () {
        box.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><b style="font-size:17px">📝 Comments</b><button data-a="new" style="padding:8px 16px;border:0;border-radius:99px;background:#fcd34d;color:#3b2f06;font:800 13px inherit">+ Sticky note</button></div>'
          + (function () { var bk = VE.mixBasket ? VE.mixBasket() : []; return bk.length ? '<div style="margin:0 0 12px"><b style="font-size:13px;opacity:.7">اتعمل ولسه ما اتحفظش</b>' + bk.map(function (it, i) { var first = it.type === 'dialogue' ? ((it.lines || [])[0] || {}).en : String(it.text || '').slice(0, 60); return '<div style="display:flex;gap:8px;align-items:center;padding:10px;margin-top:6px;border-radius:12px;background:#eef2ff"><div style="flex:1;min-width:0"><b>' + (it.type === 'dialogue' ? '🔀 Dialogue' : '✨ Passage') + ' · ' + esc(String(it.at || '').slice(0, 10)) + '</b><small dir="auto" style="display:block;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(first || '') + '</small></div><button data-bsave="' + i + '" style="border:0;border-radius:10px;padding:7px 12px;background:#34d399;color:#06281b;font:800 12px inherit">احفظ</button><button data-bdel="' + i + '" style="border:0;background:transparent;font-size:16px">🗑</button></div>'; }).join('') + '</div>' : ''; })()
          + (NT.length ? NT.map(function (n) { return '<div data-id="' + n.id + '" style="display:flex;gap:10px;align-items:center;padding:12px;margin-bottom:8px;border-radius:14px;background:#fef3c7;cursor:pointer"><div style="flex:1;min-width:0"><b dir="auto" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(n.title || 'بدون عنوان') + '</b><small dir="auto" style="display:block;color:#78350f;opacity:.75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px">' + esc((n.body || '').slice(0, 70) || (n.voice_path ? '🎙 صوت' : '')) + '</small></div>' + (n.tag ? '<span style="font-size:11px;padding:2px 8px;border-radius:99px;background:#fcd34d;color:#3b2f06">' + esc(pageName(n.tag)) + '</span>' : '<span style="font-size:11px;opacity:.5">عام</span>') + (n.voice_path ? '<span>🎙</span>' : '') + '<button data-del="' + n.id + '" style="border:0;background:transparent;font-size:16px;padding:6px">🗑</button></div>'; }).join('') : '<p style="opacity:.6;text-align:center;padding:18px 0">لسه مفيش ملاحظات على الطالب ده.</p>');
      };
      paint();
      box.onclick = async function (e) {
        var bs = e.target.closest('[data-bsave]'), bd = e.target.closest('[data-bdel]');
        if (bs || bd) { var bk = VE.mixBasket(), ix = +(bs || bd).dataset[bs ? 'bsave' : 'bdel'], it0 = bk[ix]; if (!it0) return;
          if (bs) { try { var lk = it0.type === 'dialogue' ? 'dialogues' : 'tefl', cnt = (await api('trainee_notes?trainee_id=eq.' + ID + '&list_key=eq.' + lk + '&deleted_at=is.null&select=id') || []).length + 1, nm = it0.names || { a: 'ثابت', b: '' }, hh = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }, tx = it0.type === 'dialogue' ? '<div><b>Dialogue ' + cnt + '</b></div>' + (it0.lines || []).map(function (l) { return '<div><b>' + hh(l.who === 'a' ? nm.a : nm.b) + ':</b> ' + hh(l.en) + '</div>'; }).join('') : '<div><b>Passage ' + cnt + '</b></div><div>' + hh(it0.text).replace(/\n+/g, '</div><div>') + '</div>'; await api('trainee_notes', 'POST', [{ trainee_id: ID, list_key: lk, entry_date: new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), author: 'trainer', text: tx }]); bk.splice(ix, 1); VE.mixSetBasket(bk); VE.refresh(); } catch (x) { return; } }
          else { bk.splice(ix, 1); VE.mixSetBasket(bk); }
          paint(); return; }
        var dl = e.target.closest('[data-del]'), nw = e.target.closest('[data-a=new]'), it = e.target.closest('[data-id]');
        if (dl) { e.stopPropagation(); var id = +dl.dataset.del, n = get(id); if (!n) return; var ok = await VE.yesno('تمسح الملاحظة "' + (n.title || 'بدون عنوان') + '"؟'); if (ok) { await patch(n, { deleted_at: new Date().toISOString() }); NT = NT.filter(function (x) { return x.id !== id; }); if (open[id]) { open[id].el.remove(); delete open[id]; } paint(); mark(); } return; }
        if (nw) { try { var r = await api('trainer_comments', 'POST', [{ trainee_id: ID, title: '', body: '', tag: null }]); var n2 = Array.isArray(r) ? r[0] : r; NT.unshift(n2); d.remove(); sticky(n2.id, false); mark(); } catch (x) { } return; }
        if (it) { var nn = get(+it.dataset.id); d.remove(); if (nn) sticky(nn.id, false); }
      };
      d.onclick = function (e) { if (e.target === d) d.remove(); }; host().appendChild(d);
    }
    VE.comments = async function () { await load(); panel(); };
    load(); setInterval(mark, 2500);
  })();

  /* ===== Shuffle / Create: pick sentences and words across tabs, then make a random A/B dialogue (saved in "Dialogues") or a passage (saved in TEFL) ===== */
  (function () {
    var BK = 'thVEmix:' + ID, SEL = [], mode = 'shuffle', filler = null, tab = 'dnd', src = { dnd: null, qol: null, bank: null }, dom = 'general', q = '', out = null, names = { a: 'ثابت', b: '' };
    var B = 'border:0;border-radius:10px;padding:9px 12px;font:800 13px Cairo,Inter,sans-serif;cursor:pointer';
    var basket = function () { try { return JSON.parse(localStorage.getItem(BK) || '[]') || []; } catch (e) { return []; } };
    var setBasket = function (a) { try { localStorage.setItem(BK, JSON.stringify(a)); } catch (e) { } if (VE.cmRefresh) VE.cmRefresh(); };
    VE.mixBasket = basket; VE.mixSetBasket = setBasket;
    var key = function (x) { return String(x.en || '').trim().toLowerCase(); };
    var has = function (x) { return SEL.some(function (s) { return key(s) === key(x); }); };
    var toggle = function (x) { var i = SEL.findIndex(function (s) { return key(s) === key(x); }); if (i >= 0) SEL.splice(i, 1); else SEL.push({ en: x.en, ar: x.ar || '' }); };
    var shuf = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    async function loadSrc() {
      if (src.dnd === null) { try { src.dnd = (await api('dandana_items?trainee_id=eq.' + ID + '&select=text,ar&order=id.desc&limit=300') || []).map(function (r) { return { en: r.text, ar: r.ar || '' }; }); } catch (e) { src.dnd = []; } var seen = {}; src.dnd = src.dnd.filter(function (x) { var k = key(x); if (!k || seen[k]) return false; seen[k] = 1; return true; }); }
      if (src.qol === null) { try { var rows = await api('trainee_notes?trainee_id=eq.' + ID + '&list_key=eq.qol&deleted_at=is.null&select=text&order=id.desc') || []; src.qol = []; rows.forEach(function (r) { String(r.text || '').split('\n').forEach(function (l) { var p = l.split('|'); var en = (p[0] || '').trim(); if (en) src.qol.push({ en: en, ar: (p[1] || '').trim() }); }); }); } catch (e) { src.qol = []; } }
      if (!names.b) { try { var bi = await api('basic_info?id=eq.' + ID + '&select=trainee'); names.b = String((bi && bi[0] && bi[0].trainee) || 'الطالب').trim().split(/\s+/)[0]; } catch (e) { names.b = 'الطالب'; } }
    }
    async function loadBank() { try { var f = 'thabit_phrases?select=text,ar&domain=eq.' + dom + (q ? '&text=ilike.*' + encodeURIComponent(q.replace(/[*%,()]/g, ' ')) + '*' : '') + '&order=id&limit=80'; src.bank = (await api(f) || []).map(function (r) { return { en: r.text, ar: r.ar || '' }; }); } catch (e) { src.bank = []; } }
    function html(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function build() {
      if (mode === 'shuffle') { var o = shuf(SEL); out = { type: 'dialogue', lines: o.map(function (x, i) { return { who: i % 2 ? 'b' : 'a', en: x.en, ar: x.ar }; }) }; }
      else { out = { type: 'passage', text: SEL.map(function (x) { return x.en; }).join(' ') }; }
    }
    async function nextN(list) { try { var r = await api('trainee_notes?trainee_id=eq.' + ID + '&list_key=eq.' + list + '&deleted_at=is.null&select=id') || []; return r.length + 1; } catch (e) { return 1; } }
    VE.mixer = async function (m) {
      mode = m; out = null; SEL = []; filler = null; tab = 'dnd'; await loadSrc();
      var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl;font-family:Cairo,Inter,sans-serif';
      var box = document.createElement('div'); box.style.cssText = 'background:#1b1f2b;color:#ece8df;border-radius:20px;padding:16px;max-width:520px;width:100%;max-height:calc(100vh - 28px);overflow:auto;box-sizing:border-box;position:relative'; d.appendChild(box); host().appendChild(d);
      var msg = '';
      var close = function () { if (out && !out.saved && (out.lines || out.text)) { var a = basket(); a.unshift({ type: out.type, at: new Date().toISOString(), lines: out.lines, text: out.text, names: names }); setBasket(a.slice(0, 40)); } d.remove(); };
      var chip = function (on) { return B + ';background:' + (on ? '#7c3aed' : '#374151') + ';color:#fff'; };
      function cell(x) { var on = has(x); return '<div data-s="' + html(key(x)) + '" style="padding:9px;border-radius:10px;border:1px solid ' + (on ? '#34d399' : '#374151') + ';background:' + (on ? 'rgba(52,211,153,.18)' : '#232a3b') + ';font-size:13px;cursor:pointer;direction:ltr;text-align:left"><div>' + html(x.en) + '</div>' + (x.ar ? '<div dir="rtl" style="opacity:.6;font-size:12px;margin-top:2px">' + html(x.ar) + '</div>' : '') + '</div>'; }
      function paint() {
        var h = '<button data-x style="position:absolute;top:8px;left:10px;border:0;background:rgba(148,163,184,.2);color:inherit;width:30px;height:30px;border-radius:50%;font-size:18px">×</button><b style="display:block;text-align:center;margin-bottom:10px">' + (mode === 'shuffle' ? '🔀 Shuffle — حوار عشوائي' : '✨ Create — Passage') + '</b>';
        if (out) {
          if (out.type === 'dialogue') {
            h += '<div style="display:flex;gap:6px;margin-bottom:8px"><input data-na value="' + html(names.a) + '" style="flex:1;padding:8px;border-radius:10px;border:1px solid #374151;background:#232a3b;color:inherit"><input data-nb value="' + html(names.b) + '" style="flex:1;padding:8px;border-radius:10px;border:1px solid #374151;background:#232a3b;color:inherit"></div>';
            h += out.lines.map(function (l, i) { return '<div style="display:flex;gap:6px;margin:6px 0;align-items:flex-start;direction:ltr"><button data-sw="' + i + '" title="بدّل المتحدث" style="' + B + ';padding:6px 10px;background:' + (l.who === 'a' ? '#0f766e' : '#7c3aed') + ';color:#fff;min-width:64px">' + html(l.who === 'a' ? names.a : names.b) + '</button><textarea data-ln="' + i + '" rows="2" style="flex:1;padding:8px;border-radius:10px;border:1px solid #374151;background:#232a3b;color:inherit;font:inherit">' + html(l.en) + '</textarea></div>'; }).join('');
          } else h += '<textarea data-pt rows="9" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid #374151;background:#232a3b;color:inherit;font:inherit;direction:ltr">' + html(out.text) + '</textarea>';
          h += '<div style="display:flex;gap:6px;margin-top:10px"><button data-back style="' + B + ';background:#374151;color:#fff">← رجوع</button>' + (out.type === 'dialogue' ? '<button data-again style="' + B + ';background:#374151;color:#fff">🔀 لخبط تاني</button>' : '') + '<button data-save style="' + B + ';flex:1;background:#34d399;color:#06281b">احفظ عند الطالب</button></div>';
        } else if (filler === null) {
          h += '<p style="text-align:center;line-height:1.8">تضيف كلمات أو جمل جديدة من برّه (من الباكتس) زيادة على اللي هتختاره؟</p><div style="display:flex;gap:8px"><button data-f="0" style="' + B + ';flex:1;background:#374151;color:#fff">على قد اللي هختاره بس</button><button data-f="1" style="' + B + ';flex:1;background:#0f766e;color:#fff">أيوه، من الباكتس</button></div>';
        } else {
          h += '<div style="display:flex;gap:6px;margin-bottom:8px"><button data-t="dnd" style="' + chip(tab === 'dnd') + ';flex:1">دندنة</button><button data-t="qol" style="' + chip(tab === 'qol') + ';flex:1">كلمات وأصوات</button>' + (filler ? '<button data-t="bank" style="' + chip(tab === 'bank') + ';flex:1">الباكتس</button>' : '') + '</div>';
          if (tab === 'bank') h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">' + ['general', 'cafes', 'medical', 'retail', 'accounting', 'engineering'].map(function (k) { return '<button data-d="' + k + '" style="' + chip(dom === k) + ';padding:6px 10px">' + k + '</button>'; }).join('') + '</div><input data-q value="' + html(q) + '" placeholder="بحث…" style="width:100%;box-sizing:border-box;padding:8px;border-radius:10px;border:1px solid #374151;background:#232a3b;color:inherit;margin-bottom:6px">';
          var list = tab === 'bank' ? (src.bank || []) : (src[tab] || []);
          h += '<div style="display:grid;grid-template-columns:1fr;gap:6px;max-height:44vh;overflow:auto">' + (list.length ? list.map(cell).join('') : '<p style="opacity:.6;text-align:center">مفيش حاجة هنا.</p>') + '</div>';
          h += '<div data-sum style="margin-top:10px;padding:8px 10px;border-radius:10px;background:#232a3b;font-size:12px">اخترت <b>' + SEL.length + '</b>' + (SEL.length ? ' — ' + SEL.slice(0, 4).map(function (x) { return html(x.en.slice(0, 18)); }).join('، ') + (SEL.length > 4 ? '…' : '') : '') + (SEL.length ? ' <button data-clr style="border:0;background:transparent;color:#f87171;font-weight:800">مسح</button>' : '') + '</div>';
          h += '<button data-go ' + (SEL.length < 2 && mode === 'shuffle' || !SEL.length ? 'disabled' : '') + ' style="' + B + ';width:100%;margin-top:10px;background:#34d399;color:#06281b;opacity:' + ((SEL.length < 2 && mode === 'shuffle') || !SEL.length ? .4 : 1) + '">' + (mode === 'shuffle' ? '🔀 Shuffle' : '✨ Create') + '</button>';
        }
        h += '<div style="text-align:center;font-size:12px;margin-top:8px">' + html(msg) + '</div>';
        var sc = box.scrollTop; box.innerHTML = h; box.scrollTop = sc; wire();
      }
      function wire() {
        var Q = function (s) { return box.querySelector(s); }, QA = function (s) { return [].slice.call(box.querySelectorAll(s)); };
        Q('[data-x]').onclick = close;
        QA('[data-f]').forEach(function (b) { b.onclick = async function () { filler = b.dataset.f === '1'; if (filler) await loadBank(); paint(); }; });
        QA('[data-t]').forEach(function (b) { b.onclick = async function () { tab = b.dataset.t; if (tab === 'bank' && src.bank === null) await loadBank(); paint(); }; });
        QA('[data-d]').forEach(function (b) { b.onclick = async function () { dom = b.dataset.d; await loadBank(); paint(); }; });
        var qi = Q('[data-q]'); if (qi) { var qt = 0; qi.oninput = function () { clearTimeout(qt); qt = setTimeout(async function () { q = qi.value; await loadBank(); paint(); var n = Q('[data-q]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 400); }; }
        QA('[data-s]').forEach(function (c) { c.onclick = function () { var list = tab === 'bank' ? (src.bank || []) : (src[tab] || []), x = list.filter(function (y) { return key(y) === c.dataset.s; })[0]; if (x) toggle(x); var sc = c.parentNode.scrollTop; paint(); var g = box.querySelector('[data-s]'); if (g && g.parentNode) g.parentNode.scrollTop = sc; }; });
        var cl = Q('[data-clr]'); if (cl) cl.onclick = function () { SEL = []; paint(); };
        var go = Q('[data-go]'); if (go) go.onclick = function () { if (go.disabled) return; build(); paint(); };
        var bk = Q('[data-back]'); if (bk) bk.onclick = function () { out = null; paint(); };
        var ag = Q('[data-again]'); if (ag) ag.onclick = function () { syncOut(); build(); paint(); };
        QA('[data-sw]').forEach(function (b) { b.onclick = function () { syncOut(); var l = out.lines[+b.dataset.sw]; l.who = l.who === 'a' ? 'b' : 'a'; paint(); }; });
        var sv = Q('[data-save]'); if (sv) sv.onclick = async function () {
          syncOut(); sv.disabled = true; msg = 'بيحفظ…'; paint();
          try {
            var today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), txt, lk;
            if (out.type === 'dialogue') { lk = 'dialogues'; var n = await nextN(lk); txt = '<div><b>Dialogue ' + n + '</b></div>' + out.lines.map(function (l) { return '<div><b>' + html(l.who === 'a' ? names.a : names.b) + ':</b> ' + html(l.en) + '</div>'; }).join(''); }
            else { lk = 'tefl'; var n2 = await nextN(lk); txt = '<div><b>Passage ' + n2 + '</b></div><div>' + html(out.text).replace(/\n+/g, '</div><div>') + '</div>'; }
            await api('trainee_notes', 'POST', [{ trainee_id: ID, list_key: lk, entry_date: today, author: 'trainer', text: txt }]);
            out.saved = true; logAdd(out.type === 'dialogue' ? 'حوار جديد' : 'نص جديد في الموارد', lk, 1); d.remove(); VE.refresh();
          } catch (e) { msg = '❌ ' + e.message; paint(); }
        };
      }
      function syncOut() { if (!out) return; var a = box.querySelector('[data-na]'), b = box.querySelector('[data-nb]'); if (a) names.a = a.value.trim() || names.a; if (b) names.b = b.value.trim() || names.b; box.querySelectorAll('[data-ln]').forEach(function (t) { out.lines[+t.dataset.ln].en = t.value; }); var p = box.querySelector('[data-pt]'); if (p) out.text = p.value; }
      d.onclick = function (e) { if (e.target === d) close(); };
      paint();
    };
    /* open a basket item again */
    VE.mixOpen = async function (it) { await VE.mixer(it.type === 'dialogue' ? 'shuffle' : 'create'); };
  })();

  function btn() {
    if (document.getElementById('thVEbar') || !document.body) return;
    try { if (typeof derive === "function") derive(); } catch (e) { }
    var bar = document.createElement('div'); bar.id = 'thVEbar';
    bar.style.cssText = 'position:fixed;right:10px;left:auto;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483647;display:flex;flex-direction:column;align-items:flex-end;gap:10px;width:auto;box-sizing:border-box;padding:0;background:none;border:0;box-shadow:none';
    var row = document.createElement('div'); row.style.cssText = 'display:flex;flex-direction:column;align-items:flex-end;gap:10px;width:auto'; bar.appendChild(row);
    var mk = function (id, txt, bg, fn) { var b = document.createElement('button'); b.id = id; b.type = 'button'; var ic = String(txt).split(' ')[0]; b.textContent = ic; b.title = txt; b.setAttribute('aria-label', txt); b.dataset.lbl = txt; b.style.cssText = 'background:' + bg + ';color:#fff;border:0;border-radius:50%;width:46px;height:46px;padding:0;font:800 20px Cairo,Inter,sans-serif;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,.45);display:grid;place-items:center'; b.onclick = fn; row.appendChild(b); };
    mk('thVEbtn', '👤 Profile', '#0f766e', open);
    mk('thVEcpb', '🧭 Compass', '#b45309', compassEditor);
    mk('thVEvt', '📊 Vitals', '#be185d', vitals);
    mk('thVErv', '📚 Revision', '#7c3aed', VE.revReview);
    mk('thVErq', '📌 المطلوب', '#0f766e', VE.reqHub);
    mk('thVEfl', '⚠ خد بالك', '#f59e0b', VE.flags);
    mk('thVEus', '🔥 Usage', '#dc2626', VE.usage);
    mk('thVEmx', '🔀 Shuffle', '#2563eb', function () { VE.mixer('shuffle'); });
    mk('thVEcr', '✨ Create', '#9333ea', function () { VE.mixer('create'); });
    mk('thVEcm', '📝 Comments', '#ca8a04', VE.comments);
    mk('thVEgd', '🖱 Guide', '#7c3aed', guideToggle);
    var pw = document.createElement('div'); pw.id = 'thVEpw'; pw.style.cssText = 'display:flex;direction:ltr;width:auto;min-width:130px;border-radius:999px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.45)'; bar.insertBefore(pw, bar.firstChild);
    host().appendChild(bar);
    var pill = document.createElement('button'); pill.id = 'thVEpill'; pill.type = 'button'; pill.textContent = '🛠'; pill.setAttribute('aria-label', 'show tools');
    pill.style.cssText = 'position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:2147483647;width:44px;height:44px;border-radius:50%;border:0;background:#0f766e;color:#fff;font-size:20px;display:none;box-shadow:0 2px 12px rgba(0,0,0,.5)';
    var col = document.createElement('button'); col.type = 'button'; col.textContent = '⌄'; col.setAttribute('aria-label', 'hide tools');
    col.style.cssText = 'width:46px;height:24px;border:0;border-radius:12px;background:rgba(11,18,32,.88);color:#fff;font:800 14px Inter,sans-serif;line-height:18px';
    bar.insertBefore(col, bar.firstChild); host().appendChild(pill);
    var setCol = function (v) { bar.style.display = v ? 'none' : 'flex'; pill.style.display = v ? 'block' : 'none'; try { S.setItem('thVEcol', v ? '1' : ''); } catch (e) { } sync(); };
    col.onclick = function () { setCol(true); }; pill.onclick = function () { setCol(false); };
    var sync = function () { var h = bar.style.display === 'none' ? 0 : Math.max(0, window.innerHeight - bar.getBoundingClientRect().top); document.documentElement.style.setProperty('--thVEh', '0px'); document.documentElement.style.setProperty('--thVEpad', '0px'); padStyle(); };
    /* the floating bar sits OVER the page: leave room under the content (main page + every opened screen) so nothing hides behind it */
    var padStyle = function () {
      if (!document.getElementById('thVEpadG')) { var g = document.createElement('style'); g.id = 'thVEpadG'; g.textContent = 'html body.th-member #thApp{padding-bottom:var(--thVEpad,0px)}'; document.head.appendChild(g); }
      var R = APP(); if (R && !R.getElementById('thVEpadS')) { var q = document.createElement('style'); q.id = 'thVEpadS'; q.textContent = '#lbody:not(.full){padding-bottom:calc(var(--thVEpad,0px) + 40px)!important}'; R.appendChild(q); }
    };
    var padT = 0; var padRetry = setInterval(function () { padStyle(); if (++padT > 20) clearInterval(padRetry); }, 700);
    pPaint(); pTick(); setTimeout(function () { VE.reqDot(); }, 500); setInterval(function () { VE.reqDot(); }, 30000); setTimeout(function () { adoptLive().then(autoPunch); }, 1200); setInterval(pTick, 1000); document.addEventListener('visibilitychange', function () { if (document.hidden) { if (P.st === 'run') { P.beat = Date.now(); pSave(); } } else pTick(); }); window.addEventListener('pagehide', function () { if (P.st === 'run') { P.beat = Date.now(); pSave(); } });
    /* "open sessions at another student": decided by the SERVER (session_live), never by old timers left in this browser; leftovers of closed sessions are cleaned */
    (async function () { try {
      var rows = await api('session_live?select=trainee_id,status&status=in.(running,pending)'); var open = {}; (rows || []).forEach(function (r) { open[String(r.trainee_id)] = 1; });
      var oc = 0, dead = [];
      for (var i = 0; i < localStorage.length; i++) { var kk = localStorage.key(i); if (kk && kk.indexOf('thVEpunch:') === 0 && kk !== PK) { var o = JSON.parse(localStorage.getItem(kk) || 'null'); if (o && (o.st === 'run' || o.st === 'pause')) { if (open[kk.slice(10)]) oc++; else dead.push(kk); } } }
      dead.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } });
      var os = Object.keys(open).filter(function (k) { return k !== String(ID); }).length;
      if (os) setTimeout(function () { pToast('في ' + os + ' جلسة مفتوحة عند طالب تاني (شوفها في تاب Open)'); }, 800);
    } catch (e) { } })();
    try { if (S.getItem('thVEcol')) setCol(true); } catch (e) { }
    sync(); window.addEventListener('resize', sync); if (window.ResizeObserver) new ResizeObserver(sync).observe(bar);
  }
  /* edit mode is always on in View: tell screens that were drawn before this script finished */
  setTimeout(function () { window.dispatchEvent(new Event('thve-toggle')); }, 1500);
  voiceCleanup();
  if (document.body) btn(); else document.addEventListener('DOMContentLoaded', btn);
})();
