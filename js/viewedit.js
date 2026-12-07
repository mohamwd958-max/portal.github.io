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
  function ask(ch) { askText('اتحدّثت بياناتك: ' + ch.join('، ') + '.'); }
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
      var mt = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].filter(function (t) { return window.MediaRecorder && MediaRecorder.isTypeSupported(t); })[0] || '';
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
  async function guideLog() {
    var rows = []; try { rows = await api('trainee_guide_log?trainee_id=eq.' + encodeURIComponent(ID) + '&order=at.desc&limit=12'); } catch (e) { return 'مش قادر أجيب السجل: ' + e.message; }
    if (!rows.length) return 'مفيش نشاط إرشاد لسه.';
    var N = { started: 'بدأ الإرشاد', step_done: 'خلّص خطوة', understood: 'قال فهمت ✓', skipped: 'تخطّى' };
    return rows.map(function (r) { return new Date(r.at).toLocaleString('en-GB', { timeZone: 'Africa/Cairo', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' + (N[r.event] || r.event) + (r.event === 'step_done' ? ' ' + (r.step + 1) : '') + (r.note ? ' — ' + esc(r.note) : ''); }).join('<br>');
  }

  /* ---------- the notification composer: auto text (editable), optional 📍 pointer, any time ---------- */
  function autoText(extra) {
    var app = APP(), tt = app && app.getElementById('ltitle'), page = tt && tt.textContent ? tt.textContent.trim() : '';
    if (VE.cards.length) return '';
    return page ? 'راجع حتة «' + page + '» عندك لو سمحت.' : 'من فضلك راجع حسابك.';
  }
  function askText() { }   /* no more "send a notification?" prompts: new things only raise the number on the student's button (logAdd) */
  function askTextReal(txt) {
    if (txt) logAdd(txt.replace(/^[^:]*:\s*/, '').replace(/\.$/, ''));
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:Cairo,Inter,sans-serif';
    d.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;padding:16px;max-width:420px;width:100%;max-height:calc(100vh - var(--thVEh,0px) - 30px);overflow:auto"><b>🔔 ابعت إشعار للطالب' + (VE.log.length > 1 ? ' · ' + VE.log.length + ' حاجة هتتبعت مع بعض' : '') + '</b><div data-bigw style="display:none;margin:8px 0;font-size:13px"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-big> ضمّها كمان في الإشعار الكبير (popup)</label><div style="font-size:11px;opacity:.7;margin-top:2px">من غيره: بتوصله نقطة/رقم على الزرار بس.</div></div><div data-bigb><textarea dir="auto" style="width:100%;box-sizing:border-box;min-height:90px;margin:10px 0 6px;padding:8px;border:1px solid #ccc;border-radius:10px;font:inherit"></textarea><div data-mw></div></div><div data-log style="font-size:11px;opacity:.75;margin:4px 0 8px;line-height:1.7"></div><div style="display:flex;gap:8px"><button data-s style="flex:1;padding:10px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:700 14px inherit">📤 ابعتها دلوقتي</button><button data-n style="flex:1;padding:10px;border:0;border-radius:10px;background:#fde68a;font:700 14px inherit">⏳ استنى، هضيف كمان</button></div><div style="text-align:center;margin-top:6px"><a href="#" data-drop style="font-size:12px;color:#dc2626">تجاهل (ماتبعتش حاجة)</a></div><p data-m style="font-size:12px;margin:6px 0 0"></p></div>';
    var ta = d.querySelector('textarea'); ta.value = autoText(); var mv = {};
    var hasK = Object.keys(VE.keys).length > 0, chk = d.querySelector('[data-big]'), bb = d.querySelector('[data-bigb]');
    if (hasK) { d.querySelector('[data-bigw]').style.display = 'block'; chk.checked = VE.plain > 0; bb.style.display = chk.checked ? '' : 'none'; chk.onchange = function () { bb.style.display = chk.checked ? '' : 'none'; }; }
    function paintMic() { var w = d.querySelector('[data-mw]'); w.innerHTML = micHtml('n', mv); micWire(w, function () { return mv; }, paintMic); }
    host().appendChild(d);
    guideLog().then(function (h) { var l = d.querySelector('[data-log]'); if (l) l.innerHTML = '<b>آخر نشاط الإرشاد:</b><br>' + h; });
    d.querySelector('[data-n]').onclick = function () { pendSave(true); d.remove(); pToast && pToast(VE.log.length ? 'اتأجّل · في ' + VE.log.length + ' حاجة مستنية، هتتبعت مع بعض' : 'تمام'); };
    d.querySelector('[data-drop]').onclick = function (e) { e.preventDefault(); if (!VE.log.length || confirm('تمسح ' + VE.log.length + ' حاجة معلّقة من غير ما تبعتها؟')) { logClear(); d.remove(); } };
    d.querySelector('[data-s]').onclick = async function () {
      var big = !hasK || chk.checked, t = ta.value.trim(), m = d.querySelector('[data-m]'), bdg = hasK ? JSON.parse(JSON.stringify(VE.keys)) : null;
      if (big && !t && !mv.blob && !VE.cards.length) { d.remove(); return; }
      m.textContent = 'جاري الإرسال…';
      try {
        if (big) { var vu = mv.blob ? await vUpload(mv.blob, 'n') : null, mt = { category: 'general', persist: 'ack', voice: vu, cards: VE.cards.map(function (c) { return { k: c.k, t: c.t }; }) }; if (bdg) mt.badge = bdg; await api('notifications', 'POST', [{ trainee_id: ID, kind: 'message', title: 'رسالة من مدرّبك', body: t, meta: mt }]); }
        else await api('notifications', 'POST', [{ trainee_id: ID, kind: 'message', title: '🔔 فيه جديد عندك', body: VE.log.join('، '), meta: { category: 'general', group: 'badge', persist: '24h', badge: bdg } }]);
        logClear(); d.remove(); }
      catch (e) { m.textContent = '❌ ' + e.message; }
    };
  }
  async function save() {
    var c = collect(), m = ov.querySelector('[data-msg]');
    if (!c.ch.length) { m.textContent = 'مفيش تغيير.'; return; }
    m.textContent = 'جاري الحفظ…';
    try {
      await api('basic_info?id=eq.' + encodeURIComponent(ID), 'PATCH', c.body);
      Object.assign(row, c.body); dirty = false; m.textContent = 'اتحفظ ✓'; ask(c.ch);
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
  var PEND_K = 'thVEpend:' + ID;
  function pendLoad() { try { var o = JSON.parse(localStorage.getItem(PEND_K) || 'null'); return o && o.items ? o : { items: [] }; } catch (e) { return { items: [] }; } }
  /* VE.keys = {sidebarKey: count} of things added on a specific screen (they get a badge on that button); VE.plain = changes with no screen */
  function pendSave(touch) { try { if (!VE.cards.length) { localStorage.removeItem(PEND_K); return; } var o = pendLoad(); localStorage.setItem(PEND_K, JSON.stringify({ id: ID, name: S.getItem('thVWname') || '', items: VE.log, cards: VE.cards, keys: VE.keys, plain: VE.plain, t0: o.t0 || Date.now(), ask: touch ? Date.now() : (o.ask || Date.now()) })); } catch (e) { } }
  function derive() { VE.log.length = 0; VE.keys = {}; VE.plain = 0; VE.cards.forEach(function (c) { if (VE.log.indexOf(c.t) < 0) VE.log.push(c.t); if (c.k) VE.keys[c.k] = (VE.keys[c.k] || 0) + (c.n || 1); else VE.plain++; }); }
  function logAdd(t, k, n) { if (!t) return; if (k) { var bd = {}; bd[k] = n || 1; api('notifications', 'POST', [{ trainee_id: ID, kind: 'badge', title: t, body: '', meta: { category: 'general', persist: '24h', silent: true, badge: bd } }]).catch(function () { }); } var f = VE.cards.filter(function (c) { return c.t === t && (c.k || null) === (k || null); })[0]; if (f) f.n = (f.n || 1) + (n || 1); else VE.cards.push({ k: k || null, t: t, n: n || 1 }); derive(); pendSave(true); updBasket(); }
  VE.logAdd = logAdd;
  function logClear() { VE.cards.length = 0; derive(); pendSave(); updBasket(); }
  function updBasket() { var b = document.getElementById('thVEnot'); if (b) { b.textContent = '🧺' + (VE.cards.length ? ' ' + VE.cards.length : ''); b.style.fontSize = VE.cards.length ? '15px' : '20px'; } }
  /* the basket: one small card per thing added for this student; ✕ drops it from the notification, ✎ edits its words, ✓ approves it */
  function basket() {
    var d = modal(''); var box = d.firstChild;
    function paint() {
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🧺 سلة ' + esc(S.getItem('thVWname') || 'الطالب') + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:999px;width:30px;height:30px">✕</button></div>'
        + (VE.cards.length ? VE.cards.map(function (c, i) { return '<div style="border:1px solid ' + (c.ok ? '#34d399' : '#e5e7eb') + ';border-radius:12px;padding:8px;margin:8px 0;background:' + (c.ok ? '#ecfdf5' : '#fff') + '">' + (c.k ? '<div style="font-size:11px;opacity:.6;margin-bottom:2px">زرار: ' + esc(c.k) + (c.n > 1 ? ' · ' + c.n : '') + '</div>' : '') + '<div data-t="' + i + '" style="font-size:14px;line-height:1.6">' + esc(c.t) + '</div><div style="margin-top:6px;display:flex;gap:6px;font-size:12px"><button data-ok="' + i + '" style="border:0;border-radius:8px;padding:4px 10px;background:#34d399;color:#062">✓ تمام</button><button data-ed="' + i + '" style="border:0;border-radius:8px;padding:4px 10px;background:#fde68a">✎ عدّل</button><button data-rm="' + i + '" style="border:0;border-radius:8px;padding:4px 10px;background:#fecaca">✕ شيل</button></div></div>'; }).join('') : '<p style="font-size:13px;opacity:.7">السلة فاضية. أي حاجة تضيفها للطالب هتتجمّع هنا.</p>')
        + '<button data-go style="width:100%;margin-top:6px;padding:10px;border:0;border-radius:10px;background:#2563eb;color:#fff;font:800 14px inherit">🔔 ' + (VE.cards.length ? 'كمّل للإرسال' : 'ابعت رسالة') + '</button>';
      box.querySelector('[data-x]').onclick = function () { d.remove(); };
      box.querySelector('[data-go]').onclick = function () { d.remove(); askTextReal(''); };
      box.querySelectorAll('[data-ok]').forEach(function (b) { b.onclick = function () { var c = VE.cards[+b.dataset.ok]; c.ok = !c.ok; pendSave(); paint(); }; });
      box.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { VE.cards.splice(+b.dataset.rm, 1); derive(); pendSave(); updBasket(); paint(); }; });
      box.querySelectorAll('[data-ed]').forEach(function (b) { b.onclick = function () { var i = +b.dataset.ed, t = box.querySelector('[data-t="' + i + '"]'); t.innerHTML = '<textarea dir="auto" style="width:100%;box-sizing:border-box;min-height:60px;border:1px solid #ccc;border-radius:8px;padding:6px;font:inherit"></textarea><button style="margin-top:4px;border:0;border-radius:8px;padding:4px 12px;background:#0f766e;color:#fff">حفظ</button>'; var ta = t.firstChild; ta.value = VE.cards[i].t; t.lastChild.onclick = function () { if (ta.value.trim()) { VE.cards[i].t = ta.value.trim(); derive(); pendSave(); } paint(); }; }; });
    }
    paint();
  }
  var VE = window.__VE = { on: true, id: ID, dirtyFns: [], log: [], keys: {}, plain: 0, cards: (function () { var o = pendLoad(); return o.cards || (o.items || []).map(function (t) { return { k: null, t: t, n: 1 }; }); })(), rpc: async function (fn, args) {
    var r = await RF(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    var t = await r.text(), j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { }
    if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('خطأ ' + r.status)); return j;
  }, notify: function (t) { askTextReal(t); } };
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
      function paint() {
        var lv = levels.filter(function (l) { return l.key === st.level; })[0], ms = ((lv && lv.milestones) || []).filter(function (m) { return !m.removed; });
        o.querySelector('[data-body]').innerHTML =
          '<div style="' + box + '"><b>المستوى</b><label style="' + lab + '">المستوى الحالي</label><select data-f="level" style="' + inp + '">' + LV.map(function (k) { return '<option value="' + k + '"' + (k === st.level ? ' selected' : '') + '>' + LVN[k] + ' (' + k + ')</option>'; }).join('') + '</select>'
          + '<label style="' + lab + '">نسبة التقدّم في المستوى (%)</label><input data-f="percent" type="number" min="0" max="100" value="' + (st.path.percent == null ? '' : st.path.percent) + '" style="' + inp + '">'
          + '<label style="' + lab + '">ملاحظة على المستوى (بتظهر للطالب)</label><textarea dir="auto" data-f="note" style="' + inp + ';min-height:56px">' + esc(st.note) + '</textarea></div>'
          + '<div style="' + box + '"><b>المحطات · ' + esc(lv ? lv.name.ar : st.level) + '</b>' + (ms.length ? ms.map(function (m) { var v = st.path.milestones[m.id] || ''; return '<label style="' + lab + '">' + esc(m.name) + '</label><select data-ms="' + esc(m.id) + '" style="' + inp + '">' + [['', 'لسه'], ['doing', 'شغالين عليها'], ['done', 'ثبتت ✓']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; }).join('') : '<p style="font-size:12px;opacity:.7">مفيش محطات للمستوى ده.</p>') + '</div>'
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
        if ((v = g('[data-f=percent]'))) st.path.percent = v.value === '' ? undefined : Math.max(0, Math.min(100, +v.value));
        if ((v = g('[data-f=note]'))) st.note = v.value.trim();
        if ((v = g('[data-f=pace]'))) { if (v.value) st.path.pace = v.value; else delete st.path.pace; }
        if ((v = g('[data-f=tip]'))) { if (v.value.trim()) st.path.tip = v.value.trim(); else delete st.path.tip; }
        o.querySelectorAll('[data-ms]').forEach(function (e) { if (e.value) st.path.milestones[e.dataset.ms] = e.value; else delete st.path.milestones[e.dataset.ms]; });
        o.querySelectorAll('[data-sk]').forEach(function (e) { st.skills[e.dataset.sk] = e.value; });
      }
      function wire() {
        o.querySelector('[data-f=level]').onchange = function () { pull(); dirty = true; paint(); };
        o.querySelectorAll('input,select,textarea').forEach(function (e) { e.addEventListener('input', function () { dirty = true; }); });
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
        if (st.path.percent == null) st.path.percent = 0;
        if ((row.path || {}).percent !== st.path.percent) ch.push('نسبة التقدّم ' + st.path.percent + '%');
        if (JSON.stringify((row.path || {}).milestones || {}) !== JSON.stringify(st.path.milestones)) ch.push('محطات المنهج');
        if ((row.path || {}).pace !== st.path.pace || (row.path || {}).tip !== st.path.tip) ch.push('الوتيرة والنصيحة');
        if (JSON.stringify(row.skills || {}) !== JSON.stringify(st.skills)) ch.push('المهارات');
        if ((row.level_note || '') !== st.note) ch.push('ملاحظة المستوى');
        if (!ch.length) { msg.textContent = 'مفيش تغيير.'; return; }
        try {
          await api('basic_info?id=eq.' + encodeURIComponent(ID), 'PATCH', { level: st.level, level_note: st.note || null, path: st.path, skills: st.skills });
          row = { level: st.level, level_note: st.note, path: JSON.parse(JSON.stringify(st.path)), skills: JSON.parse(JSON.stringify(st.skills)) }; oldLevel = st.level;
          dirty = false; msg.textContent = 'اتحفظ ✓'; askText('اتحدّثت بوصلتك: ' + ch.join('، ') + '.');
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
      var sa = new Date(new Date(P.startAt || Date.now()).toLocaleString('en-US', { timeZone: 'Africa/Cairo' })); await api('session_live', 'POST', { trainee_id: ID, day: d, session_number: n, start_time: c2(sa.getHours()) + ':' + c2(sa.getMinutes()) + ':' + c2(sa.getSeconds()) });
    } catch (e) { }
  }
  async function liveEnd() {
    try {
      var d = cDay(), rows = await api('session_live?select=*&trainee_id=eq.' + ID + '&status=eq.running&order=id.desc&limit=1'), r = rows && rows[0]; if (!r) return;
      var en = cHms(); await api('session_live?id=eq.' + r.id, 'PATCH', { end_time: en, status: 'pending', ask_at: null, updated_at: new Date().toISOString() });
      var sm = /^(\d+):(\d+)/.exec(r.start_time), em = /^(\d+):(\d+)/.exec(en), mn = sm && em ? (+em[1] * 60 + +em[2]) - (+sm[1] * 60 + +sm[2]) : 0;
      if (mn > 0) {
        var bd = { session_number: r.session_number, start_time: r.start_time.slice(0, 5), end_time: en.slice(0, 5), total_minutes: mn, parts_count: 1, session_type: 'mono' }, ex = await api('daily_supply?select=id&trainee_id=eq.' + ID + '&supply_date=eq.' + r.day + '&limit=1');
        if (ex && ex[0]) await api('daily_supply?id=eq.' + ex[0].id, 'PATCH', bd); else await api('daily_supply', 'POST', Object.assign({ trainee_id: ID, supply_date: r.day }, bd));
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
  function pIn() { P = { st: 'run', startAt: Date.now(), acc: 0, since: Date.now(), next: HOUR, alertAt: 0, split: false, live: true }; pSave(); pPaint(); liveStart(); }
  function pPause() { P.note = ''; P.acc = pEl(); P.st = 'pause'; P.split = false; P.alertAt = 0; pSave(); pPaint(); }
  function pResume() { P.note = ''; P.since = Date.now(); P.st = 'run'; P.split = false; pSave(); pPaint(); }
  function pEnd() {
    var ms = pEl(), rec = { startAt: P.startAt, endAt: Date.now(), ms: ms };
    try { localStorage.setItem(PL, JSON.stringify(rec)); } catch (e) { }
    P = { st: 'idle', startAt: 0, acc: 0, since: 0, next: HOUR, alertAt: 0, split: false }; pSave(); pAlertClose(); pPaint(); liveEnd();
    pToast('الجلسة خلصت · ' + pFmt(ms) + ' (حفظها في الخطوة 3)');
  }
  function pAuto() { /* nobody answered: pause, and don't count the minutes nobody was there */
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
  VE.api = api; VE.refresh = function () { window.dispatchEvent(new Event('thve-refresh')); };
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
  VE.wordsAdd = function (cur) {
    if (cur && cur.author && cur.author !== 'trainer') cur = null;
    var today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), dte = cur ? String(cur.entry_date).slice(0, 10) : today, lines = [], nw = ['', '', null], rec = null, ch = null, msg = '';
    if (cur) String(cur.text || '').replace(/<\s*br\s*\/?>|<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').split('\n').forEach(function (l) { l = l.trim(); if (!l) return; var k = l.indexOf('|'); lines.push(k < 0 ? [l, ''] : [l.slice(0, k).trim(), l.slice(k + 1).trim()]); });
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px 14px calc(var(--thVEh,0px) + 14px);direction:rtl;font-family:Cairo,Inter,sans-serif';
    async function loadExisting() {
      for (var q = 0; q < lines.length; q++) { var w = lines[q][0]; if (!w || lines[q][3]) continue;
        try { var r = await api('words_table?word=eq.' + encodeURIComponent(w) + '&select=audio_url&limit=1'); if (!(r && r.length)) r = await api('words_table?word_key=eq.' + encodeURIComponent(wkey(w)) + '&select=audio_url&limit=1'); if (r && r[0] && r[0].audio_url) lines[q][3] = r[0].audio_url; } catch (e) { } }
      if (ov.isConnected && !VR.rec) paint();
    }
    function sync() {
      ov.querySelectorAll('[data-le]').forEach(function (e) { var i = e.dataset.le; if (i === 'n') nw[0] = e.value.trim(); else lines[+i][0] = e.value.trim(); });
      ov.querySelectorAll('[data-la]').forEach(function (e) { var i = e.dataset.la; if (i === 'n') nw[1] = e.value.trim(); else lines[+i][1] = e.value.trim(); });
    }
    var IN = 'min-width:0;width:100%;box-sizing:border-box;background:#0b1220;color:#fff;border:1px solid #374151;border-radius:8px;padding:7px;font:inherit;font-size:13px';
    var MIC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>', STP = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
    function row(i, l) {
      var on = rec && String(rec.i) === String(i), has = !!l[2], dis = !l[0];
      return '<div data-wr="' + i + '" style="position:relative"><div style="display:grid;grid-template-columns:minmax(0,1fr) 32px minmax(0,1fr) 20px 16px;gap:6px;direction:ltr;margin:0 0 6px;align-items:center"><input data-le="' + i + '" dir="ltr" placeholder="English" value="' + esc(l[0]) + '" style="' + IN + ';font-weight:700">'
        + '<button type="button" data-mic="' + i + '" ' + (dis && !on ? 'disabled ' : '') + 'style="width:32px;height:32px;min-width:32px;min-height:32px;aspect-ratio:1/1;box-sizing:border-box;flex:none;padding:0;display:grid;place-items:center;border-radius:50%;border:0;background:' + (on ? '#ef4444' : has ? '#34d399' : '#374151') + ';color:' + (has && !on ? '#06281b' : '#fff') + ';touch-action:none;-webkit-user-select:none;user-select:none;opacity:' + (dis && !on ? .4 : 1) + '">' + (on ? STP : MIC) + '</button>'
        + '<input data-la="' + i + '" dir="rtl" placeholder="عربي" value="' + esc(l[1]) + '" style="' + IN + '">'
        + (i === 'n' ? '<span></span><span></span>' : '<a href="#" data-del="' + i + '" style="color:#f87171;text-decoration:none;text-align:center">✕</a><span data-drag="' + i + '" title="اسحب للترتيب" style="touch-action:none;cursor:grab;display:flex;flex-direction:column;gap:3px;padding:6px 2px;-webkit-user-select:none;user-select:none"><i style="display:block;height:2px;width:12px;background:#94a3b8;border-radius:2px"></i><i style="display:block;height:2px;width:12px;background:#94a3b8;border-radius:2px"></i></span>') + '</div>'
        + (l[3] && !has ? '<div style="display:flex;align-items:center;gap:6px;direction:ltr;margin:0 0 8px"><audio controls preload="metadata" src="' + esc(l[3]) + '" style="flex:1;min-width:0;height:34px"></audio><span style="font-size:11px;white-space:nowrap;opacity:.8">النطق الحالي</span></div>' : '')
        + (has ? '<div style="display:flex;align-items:center;gap:6px;direction:ltr;margin:0 0 8px"><audio controls preload="metadata" src="' + l[2].url + '" style="flex:1;min-width:0;height:34px"></audio><span style="font-size:11px;white-space:nowrap;opacity:.8">' + (l[2].mode === 'word' ? 'Word table' : 'Voice note') + '</span><a href="#" data-rx="' + i + '" style="color:#f87171;text-decoration:none;padding:4px">✕</a></div>' : '')
        + (String(ch) === String(i) ? '<div style="display:flex;gap:6px;margin:0 0 8px"><button type="button" data-cm="word" style="flex:1;padding:8px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:800 12px inherit">Word table</button><button type="button" data-cm="voice" style="flex:1;padding:8px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font:800 12px inherit">Voice note</button></div>' : '') + '</div>';
    }
    function startRec(i, mode) {
      if (VR.rec) { vStop(); return; }
      sync(); var en = i === 'n' ? nw[0] : lines[+i][0]; if (!en) return;
      rec = { i: i, mode: mode }; ch = null; paint();
      vStart({}, async function (blob) {
        var r = rec; rec = null; sync(); var tg = r.i === 'n' ? nw : lines[+r.i];
        if (tg) tg[2] = { blob: blob, mode: r.mode, url: URL.createObjectURL(blob) };
        if (tg && tg[3] && r.mode === 'word') { paint(); var keepNew = await VE.yesno('تحفظ النطق الجديد بدل القديم؟', 'أيوه، احفظ الجديد', 'لأ، خلّي القديم'); if (!keepNew) { tg[2] = null; msg = 'فضل النطق القديم.'; paint(); return; } }
        msg = 'التسجيل جاهز (' + (r.mode === 'word' ? 'Word table' : 'Voice note') + ') — بيتحفظ لما تدوس حفظ.'; paint();
      }).then(function (ok) { if (!ok) { rec = null; paint(); } });
    }
    function paint() {
      sync();
      ov.innerHTML = '<div style="position:relative;background:#1b1f2b;color:#ece8df;border-radius:20px;padding:16px;max-width:460px;width:100%;max-height:calc(100vh - var(--thVEh,0px) - 30px);overflow:auto;box-sizing:border-box">'
        + '<button type="button" data-x style="position:absolute;top:8px;left:10px;border:0;background:rgba(148,163,184,.2);color:inherit;width:30px;height:30px;border-radius:50%;font-size:18px">×</button>'
        + '<b style="display:block;text-align:center;margin-bottom:12px">' + (cur ? '✎ تعديل الخانة' : '➕ خانة النهارده') + ' · ' + dte + '</b>'
        + lines.map(function (l, i) { return row(i, l); }).join('')
        + '<div style="border-top:1px dashed #374151;margin:10px 0 10px;padding-top:10px">' + row('n', nw) + '</div>'
        + '<div style="font-size:11px;opacity:.65;text-align:center;margin-bottom:8px">ميك: ضغطة = Word table · ضغطة مطوّلة = اختيار Voice note · التسجيل بيتحفظ لما تدوس حفظ</div>'
        + '<button type="button" data-ok style="width:100%;padding:11px;border:0;border-radius:12px;background:#34d399;color:#06281b;font:800 14px inherit">حفظ</button><div data-st style="text-align:center;margin-top:6px;font-size:12px">' + esc(msg) + '</div></div>';
      ov.querySelector('[data-x]').onclick = function () { if (VR.rec) vStop(); ov.remove(); VE.refresh(); };
      ov.querySelectorAll('[data-del]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); sync(); lines.splice(+a.dataset.del, 1); paint(); }; });
      ov.querySelectorAll('[data-drag]').forEach(function (h) {
        h.onpointerdown = function (e) {
          e.preventDefault(); var from = +h.dataset.drag, rows = [].slice.call(ov.querySelectorAll('[data-wr]')).filter(function (r) { return r.dataset.wr !== 'n'; }), el = rows[from], y0 = e.clientY, to = from;
          if (!el) return; try { h.setPointerCapture(e.pointerId); } catch (x) { } el.style.zIndex = 5; el.style.opacity = .85; el.style.background = '#232a3b'; el.style.borderRadius = '10px';
          function idx(y) { var k = 0; rows.forEach(function (r, i) { var b = r.getBoundingClientRect(); if (y > b.top + b.height / 2 && i !== from || (i === from && false)) k = i; }); return k; }
          h.onpointermove = function (m) { el.style.transform = 'translateY(' + (m.clientY - y0) + 'px)'; var t = from; rows.forEach(function (r, i) { if (i === from) return; var b = r.getBoundingClientRect(), mid = b.top + b.height / 2; if (i < from && m.clientY < mid) t = Math.min(t, i); if (i > from && m.clientY > mid) t = Math.max(t, i); }); to = t; };
          h.onpointerup = h.onpointercancel = function () { h.onpointermove = h.onpointerup = h.onpointercancel = null; if (to !== from) { sync(); var it = lines.splice(from, 1)[0]; lines.splice(to, 0, it); } paint(); };
        };
      });
      ov.querySelectorAll('[data-rx]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); sync(); var tg = a.dataset.rx === 'n' ? nw : lines[+a.dataset.rx]; if (tg) tg[2] = null; paint(); }; });
      ov.querySelectorAll('[data-cm]').forEach(function (b) { b.onclick = function () { var i = ch; startRec(i, b.dataset.cm); }; });
      ov.querySelectorAll('[data-mic]').forEach(function (b) {
        var i = b.dataset.mic, t = null, fired = false;
        b.oncontextmenu = function (e) { e.preventDefault(); };
        b.onpointerdown = function (e) { e.preventDefault(); fired = false; if (VR.rec) return; t = setTimeout(function () { fired = true; sync(); ch = i; paint(); }, 500); };
        b.onpointerup = function () { clearTimeout(t); if (fired) return; var tg = i === 'n' ? nw : lines[+i]; if (tg && tg[3] && !VR.rec) VE.yesno('الكلمة دي ليها نطق موجود. متأكد إنك عايز تعدّل نطقها؟', 'أيوه، أعدّل', 'لأ').then(function (ok) { if (ok) startRec(i, 'word'); }); else startRec(i, 'word'); };
        b.onpointercancel = b.onpointerleave = function () { clearTimeout(t); };
      });
      ov.querySelector('[data-ok]').onclick = async function () {
        sync(); var st = ov.querySelector('[data-st]');
        if (!nw[0] && !nw[1] && !cur) { st.textContent = 'اكتب كلمة أو جملة الأول.'; return; }
        st.textContent = 'جاري الحفظ…';
        try {
          var added = !!(nw[0] || nw[1]); if (added) lines.push([nw[0], nw[1], nw[2]]);
          for (var q = 0; q < lines.length; q++) if (lines[q][2] && lines[q][0]) await saveAudio(lines[q][0], lines[q][2].blob, lines[q][2].mode, dte);
          lines = lines.filter(function (l) { return l[0] || l[1]; });
          var text = lines.map(function (l) { return l[0] + ' | ' + l[1]; }).join('\n'), now = new Date().toISOString();
          if (cur) await api('trainee_notes?id=eq.' + cur.id, 'PATCH', { text: text, updated_at: now, deleted_at: lines.length ? null : now });
          else if (lines.length) await api('trainee_notes', 'POST', [{ trainee_id: ID, list_key: 'qol', entry_date: today, author: 'trainer', text: text }]);
          if (added) logAdd('كلمة جديدة في قاموسك', 'ydict', 1); ov.remove(); VE.refresh();
          setTimeout(function () { askText(''); }, 400);
        } catch (e) { st.textContent = '❌ ' + e.message; }
      };
    }
    host().appendChild(ov); paint(); loadExisting();
  };
  document.addEventListener('click', async function (e) {
    var t = (e.composedPath && e.composedPath()[0]) || e.target, b = t && t.closest && t.closest('[data-vea]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var id = b.dataset.id, kind = b.dataset.vea;
    try {
      if (kind === 'del') { if (!(await VE.yesno('متأكد إنك عايز تمسح الجملة دي من عند الطالب؟'))) return; await api('dandana_items?id=eq.' + id, 'DELETE'); VE.refresh(); }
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
          setTimeout(function () { askText(''); }, 400);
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
        try { await api('dandana_items', 'POST', rows); try { S.setItem(DNK, 'done'); localStorage.setItem(DNK, 'done'); } catch (e) { } d.remove(); logAdd(rows.length + ' جمل جديدة في دندنة', 'ydict', rows.length); setTimeout(function () { askText(''); }, 300); }
        catch (e) { m.textContent = '❌ ' + e.message; }
      };
    }
    paint();
  }
  VE.dandanaSuggest = function () { dandanaSuggest().catch(function (e) { alert('❌ ' + e.message); }); };
  /* once a day per student: a small card asking if there should be a Dandana today */
  function dandanaAsk() {
    try { if (localStorage.getItem(DNK) || document.getElementById('thVEdq')) return; } catch (e) { return; }
    var c = document.createElement('div'); c.id = 'thVEdq';
    c.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--thVEh,0px) + 12px);z-index:2147483645;width:calc(100vw - 24px);max-width:420px;box-sizing:border-box;background:#111827;color:#fff;border:1px solid #34d399;border-radius:16px;padding:12px;direction:rtl;font:700 13px Cairo,Inter,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.5)';
    c.innerHTML = '🎵 تضيف دندنة النهارده لـ ' + esc(S.getItem('thVWname') || 'الطالب') + '؟<div style="display:flex;gap:8px;margin-top:8px"><button data-y style="flex:1;padding:8px;border:0;border-radius:10px;background:#34d399;color:#062;font:800 13px inherit">آه</button><button data-n style="flex:1;padding:8px;border:0;border-radius:10px;background:#374151;color:#fff;font:800 13px inherit">لأ النهارده</button></div>';
    host().appendChild(c);
    c.querySelector('[data-y]').onclick = function () { c.remove(); VE.dandanaSuggest(); };
    c.querySelector('[data-n]').onclick = function () { try { localStorage.setItem(DNK, 'no'); } catch (e) { } c.remove(); };
  }
  setTimeout(dandanaAsk, 4000);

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
    var a = -1, b = -1, blob = null, d = modal('');
    d.firstChild.style.maxWidth = '480px';
    function sel() { if (a < 0) return null; var lo = Math.min(a, b < 0 ? a : b), hi = Math.max(a, b < 0 ? a : b), s = toks[lo].s, e = toks[hi].s + toks[hi].w.length, txt = raw.slice(s, e), occ = 0, p = -1; while ((p = raw.indexOf(txt, p + 1)) >= 0 && p < s) occ++; return { text: txt, s: s, occ: occ, n: hi - lo + 1 }; }
    function paint(msg) {
      var S0 = sel(), lo = a < 0 ? -1 : Math.min(a, b < 0 ? a : b), hi = a < 0 ? -1 : Math.max(a, b < 0 ? a : b);
      d.firstChild.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🎙 ' + esc(date) + ' · ' + esc(key) + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div><p style="font-size:12px;margin:6px 0">دوس على أول كلمة وبعدها آخر كلمة (أو كلمة واحدة بس).</p>'
        + '<div dir="auto" style="line-height:2.3;max-height:34vh;overflow:auto;border:1px dashed #f59e0b;border-radius:12px;padding:8px">' + toks.map(function (t, i) { return '<span data-t="' + i + '" style="cursor:pointer;padding:2px 3px;border-radius:6px;' + (i >= lo && i <= hi && lo >= 0 ? 'background:#f59e0b;color:#111' : '') + '">' + esc(t.w) + '</span> '; }).join('') + '</div>'
        + (S0 ? '<div style="margin-top:8px;font-size:13px"><b dir="auto">' + esc(S0.text) + '</b> <span id="thVEex" style="font-size:12px"></span></div>'
          + '<div style="margin:8px 0"><button data-rec style="border:1px solid #7c3aed;background:#f5f3ff;border-radius:999px;padding:6px 14px;font:700 13px inherit">' + (blob ? '🎙 سجّل تاني' : '🎙 سجّل') + '</button>' + (blob ? ' <audio controls src="' + URL.createObjectURL(blob) + '" style="height:30px;vertical-align:middle;max-width:170px"></audio>' : '') + '</div>'
          + '<div style="display:flex;gap:8px"><button data-vm ' + (blob ? '' : 'disabled ') + 'style="flex:1;padding:10px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font:800 13px inherit;opacity:' + (blob ? 1 : .4) + '">📩 رسالة صوتية (Trigger)</button><button data-wt ' + (blob ? '' : 'disabled ') + 'style="flex:1;padding:10px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:800 13px inherit;opacity:' + (blob ? 1 : .4) + '">' + (S0.n <= 3 ? '📚 نطق الكلمة (Word table)' : '🎧 ملاحظة صوتية') + '</button></div>' : '')
        + '<p data-m style="font-size:12px;margin:6px 0 0">' + (msg || '') + '</p>';
      d.firstChild.querySelector('[data-x]').onclick = function () { d.remove(); };
      d.firstChild.querySelectorAll('[data-t]').forEach(function (e) { e.onclick = function () { var i = +e.dataset.t; if (a < 0 || b >= 0) { a = i; b = -1; } else b = i; blob = null; paint(); }; });
      if (S0 && S0.n <= 3) { var key2 = S0.text.toLowerCase().replace(/[.,\/#!$%^&*;:{}=\-_`~()?'"“”‘’]/g, '').replace(/\s+/g, ' ').trim(); api('words_table?word_key=eq.' + encodeURIComponent(key2) + '&select=word,audio_url&limit=1').then(function (r) { var ex = document.getElementById('thVEex'); if (ex) ex.innerHTML = r && r[0] ? '✅ موجودة في الـ Word table <a href="#" data-pl="' + esc(r[0].audio_url) + '">▶ اسمعها</a>' : '⚠ مش موجودة في الـ Word table'; var pl = d.querySelector('[data-pl]'); if (pl) pl.onclick = function (e) { e.preventDefault(); new Audio(pl.dataset.pl).play(); }; }).catch(function () { }); }
      var rb = d.firstChild.querySelector('[data-rec]');
      if (rb) rb.onclick = async function () { if (VR.rec) { vStop(); return; } rb.textContent = '⏹ وقّف'; rb.style.background = '#fee2e2'; var ok = await vStart({}, function (bl) { blob = bl; paint(); }); if (!ok) paint(); };
      var vm = d.firstChild.querySelector('[data-vm]'), wt = d.firstChild.querySelector('[data-wt]');
      function note(kind) {
        return async function () {
          var m = d.firstChild.querySelector('[data-m]'), x = sel(); m.textContent = 'جاري الحفظ…';
          try {
            var url = await uploadAudio(blob, kind === 'word' ? 'words' : 'voice');
            if (kind === 'word') { var k3 = x.text.toLowerCase().replace(/[.,\/#!$%^&*;:{}=\-_`~()?'"“”‘’]/g, '').replace(/\s+/g, ' ').trim(); await putWord(x.text, url); }
            else await api('voice_notes', 'POST', { trainee_id: ID, scope: date + '|' + key, word: x.text, occ: x.occ, start_idx: x.s, audio_url: url, status: 'active', trainee_name: S.getItem('thVWname') || null });
             VE.refresh(); blob = null; paint('✓ اتحفظت' + (kind === 'word' ? ' في الـ Word table.' : ' وبتظهر للطالب على الكلمة (لو زرار السمّاعة شغّال عنده).'));
          } catch (e) { m.textContent = '❌ ' + e.message; }
        };
      }
      if (vm) vm.onclick = note('trigger'); if (wt) wt.onclick = note(sel() && sel().n <= 3 ? 'word' : 'trigger');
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
  /* ---------- 📚 Pre-session revision: what the student was sent to review; tick each one and give it a /10 (blank = no score). The average goes to the Revision metric. ---------- */
  VE.revReview = async function () {
    var d = modal(''), box = d.firstChild, today = cDay(), rows = [], note = '';
    box.style.maxWidth = '480px';
    function paint(msg) {
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>📚 مراجعة قبل الجلسة · ' + esc(S.getItem('thVWname') || '') + '</b><button data-x style="border:0;background:#e5e7eb;border-radius:50%;width:30px;height:30px">✕</button></div>'
        + (rows.length ? '<p style="font-size:12px;margin:6px 0">اسأله في كل حاجة. علّم ✔ على اللي راجعتوه، وادّي درجة من 10 (لو سبتها فاضية مفيش درجة).</p>' : '<p style="font-size:13px;margin:10px 0">مفيش حاجة مستنية مراجعة دلوقتي ✅</p>')
        + rows.map(function (r, i) { return '<div style="display:flex;gap:8px;align-items:center;border:1px solid #e5e7eb;border-radius:12px;padding:8px;margin:6px 0"><input type="checkbox" data-c="' + i + '"' + (r.on ? ' checked' : '') + ' style="width:20px;height:20px"><div style="flex:1;min-width:0"><div dir="ltr" style="font-weight:700;font-size:13px;overflow-wrap:anywhere">' + esc(r.title) + '</div>' + (r.ar ? '<div style="font-size:12px;opacity:.75">' + esc(r.ar) + '</div>' : '') + '<div style="font-size:10px;opacity:.6">' + esc(r.source || '') + ' · ' + esc(r.kind || '') + '</div></div><select data-s="' + i + '" style="padding:6px;border-radius:8px;border:1px solid #f59e0b"><option value="">—</option>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<option' + (String(r.score) === String(n) ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>'; }).join('')
        + (rows.length ? '<button data-ok style="width:100%;margin-top:8px;padding:11px;border:0;border-radius:12px;background:#f59e0b;font:800 14px inherit">💾 حفظ المراجعة والدرجة</button>' : '') + '<p data-m style="font-size:12px;margin:6px 0 0">' + (msg || '') + '</p>';
      box.querySelector('[data-x]').onclick = function () { d.remove(); };
      box.querySelectorAll('[data-c]').forEach(function (c) { c.onchange = function () { rows[+c.dataset.c].on = c.checked; }; });
      box.querySelectorAll('[data-s]').forEach(function (c) { c.onchange = function () { var r = rows[+c.dataset.s]; r.score = c.value === '' ? '' : +c.value; if (c.value !== '') { r.on = true; c.parentNode.querySelector('[data-c]').checked = true; } }; });
      var ok = box.querySelector('[data-ok]'); if (ok) ok.onclick = save;
    }
    async function save() {
      var m = box.querySelector('[data-m]'), sel = rows.filter(function (r) { return r.on; });
      if (!sel.length) { m.textContent = 'علّم على حاجة الأول.'; return; }
      m.textContent = 'جاري الحفظ…';
      try {
        for (var i = 0; i < sel.length; i++) { var r = sel[i]; await api('revision_due?id=eq.' + r.id, 'PATCH', { done_at: new Date().toISOString(), result: 'ok', score: r.score === '' || r.score == null ? null : r.score, reviewed_by_admin: true }); }
        var sc = sel.filter(function (r) { return r.score !== '' && r.score != null; }).map(function (r) { return +r.score; }), txt = '';
        if (sc.length) {
          var avg = Math.round(sc.reduce(function (a, b) { return a + b; }, 0) / sc.length * 10) / 10;
          var ss = await api('daily_supply?select=id,session_number&trainee_id=eq.' + encodeURIComponent(ID) + '&supply_date=eq.' + today + '&order=session_number.desc&limit=1');
          if (ss && ss[0]) { await api('daily_supply?id=eq.' + ss[0].id, 'PATCH', { revision: String(avg) }); txt = ' · متوسط ' + avg + '/10 اتحفظ في Revision (جلسة ' + ss[0].session_number + ')'; }
          else txt = ' · متوسط ' + avg + '/10 — مفيش جلسة النهارده تتسجل عليها، افتح Vitals وحطّها.';
        }
        logAdd('مراجعة قبل الجلسة', 'compass', sel.length); VE.refresh();
        rows = rows.filter(function (r) { return !r.on; }); paint('✅ اتحفظ ' + sel.length + txt);
      } catch (e) { m.textContent = '❌ ' + e.message; }
    }
    paint('جاري التحميل…');
    try {
      var due = await api('revision_due?trainee_id=eq.' + encodeURIComponent(ID) + '&done_at=is.null&due_on=lte.' + today + '&due_on=gte.' + new Date(Date.now() - 4 * 864e5).toISOString().slice(0, 10) + '&select=id,kind,item_id,due_on&order=due_on.desc&limit=60') || [];
      var its = due.length ? await api('revision_items?id=in.(' + due.map(function (x) { return x.item_id; }).join(',') + ')&select=id,source,title,ar') : [], mp = {};
      (its || []).forEach(function (x) { mp[x.id] = x; });
      rows = due.map(function (x) { var i = mp[x.item_id] || {}; return { id: x.id, kind: x.kind, source: i.source, title: i.title || '(بدون عنوان)', ar: i.ar, on: false, score: '' }; });
      paint('');
    } catch (e) { paint('❌ ' + e.message); }
  };

  VE.vitals = vitals;

  function btn() {
    if (document.getElementById('thVEbar') || !document.body) return;
    derive();
    var bar = document.createElement('div'); bar.id = 'thVEbar';
    bar.style.cssText = 'position:fixed;right:10px;left:auto;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483647;display:flex;flex-direction:column;align-items:flex-end;gap:10px;width:auto;box-sizing:border-box;padding:0;background:none;border:0;box-shadow:none';
    var row = document.createElement('div'); row.style.cssText = 'display:flex;flex-direction:column;align-items:flex-end;gap:10px;width:auto'; bar.appendChild(row);
    var mk = function (id, txt, bg, fn) { var b = document.createElement('button'); b.id = id; b.type = 'button'; var ic = String(txt).split(' ')[0]; b.textContent = ic; b.title = txt; b.setAttribute('aria-label', txt); b.dataset.lbl = txt; b.style.cssText = 'background:' + bg + ';color:#fff;border:0;border-radius:50%;width:46px;height:46px;padding:0;font:800 20px Cairo,Inter,sans-serif;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,.45);display:grid;place-items:center'; b.onclick = fn; row.appendChild(b); };
    mk('thVEbtn', '👤 Profile', '#0f766e', open);
    mk('thVEnot', '🧺 السلة', '#2563eb', basket); updBasket();
    mk('thVEcpb', '🧭 Compass', '#b45309', compassEditor);
    mk('thVEvt', '📊 Vitals', '#be185d', vitals);
    mk('thVErv', '📚 مراجعة', '#7c3aed', VE.revReview);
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
    pPaint(); pTick(); setTimeout(function () { adoptLive().then(autoPunch); }, 1200); setInterval(pTick, 1000); document.addEventListener('visibilitychange', function () { if (document.hidden) { if (P.st === 'run') { P.beat = Date.now(); pSave(); } } else pTick(); }); window.addEventListener('pagehide', function () { if (P.st === 'run') { P.beat = Date.now(); pSave(); } });
    try { var oc = 0; for (var i = 0; i < localStorage.length; i++) { var kk = localStorage.key(i); if (kk && kk.indexOf('thVEpunch:') === 0 && kk !== PK) { var o = JSON.parse(localStorage.getItem(kk) || 'null'); if (o && (o.st === 'run' || o.st === 'pause')) oc++; } } if (oc) setTimeout(function () { pToast('في ' + oc + ' جلسة مفتوحة عند طالب تاني'); }, 800); } catch (e) { }
    try { if (S.getItem('thVEcol')) setCol(true); } catch (e) { }
    sync(); window.addEventListener('resize', sync); if (window.ResizeObserver) new ResizeObserver(sync).observe(bar);
  }
  /* edit mode is always on in View: tell screens that were drawn before this script finished */
  setTimeout(function () { window.dispatchEvent(new Event('thve-toggle')); }, 1500);
  voiceCleanup();
  if (document.body) btn(); else document.addEventListener('DOMContentLoaded', btn);
})();
