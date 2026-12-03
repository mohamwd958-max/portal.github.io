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
   ['التقييم · Assessment',[['status_as_of_today','الحالة النهاردة','area'],['current_plan','الخطة الحالية','area'],['specification','التخصص','area'],['personal_skills_strength_points','نقاط القوة (شخصية)','area'],['personal_skills_weakness_points','نقاط الضعف (شخصية)','area'],['linguistic_strengths','نقاط القوة (لغوية)','area'],['linguistic_lacking','النقص اللغوي','area'],['consistency_issues','مشاكل الانتظام','area'],['protocols','Protocols','area'],['level_note','ملاحظة المستوى','area'],['first_thabit_scoring','أول تقييم ثابت','text'],['first_approved_english_test','أول اختبار إنجليزي','text'],['first_psychological_approved_test','أول اختبار نفسي','text']]]];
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
  function askText(txt) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:Cairo,Inter,sans-serif';
    d.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;padding:16px;max-width:420px;width:100%"><b>اتحفظ ✓ . تبعت إشعار للطالب؟</b><textarea dir="auto" style="width:100%;min-height:84px;margin:10px 0;padding:8px;border:1px solid #ccc;border-radius:10px;font:inherit"></textarea><div style="display:flex;gap:8px"><button data-s style="flex:1;padding:10px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:700 14px inherit">ابعت</button><button data-n style="flex:1;padding:10px;border:0;border-radius:10px;background:#e5e7eb;font:700 14px inherit">من غير إشعار</button></div><p data-m style="font-size:12px;margin:6px 0 0"></p></div>';
    d.querySelector('textarea').value = txt;
    host().appendChild(d);
    d.querySelector('[data-n]').onclick = function () { d.remove(); };
    d.querySelector('[data-s]').onclick = async function () {
      var t = d.querySelector('textarea').value.trim(), m = d.querySelector('[data-m]');
      if (!t) { d.remove(); return; }
      try { await api('notifications', 'POST', [{ trainee_id: ID, kind: 'message', title: 'تحديث على حسابك', body: t, meta: { category: 'general', persist: false } }]); d.remove(); }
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
      }).join('') + '<div style="position:fixed;left:0;right:0;bottom:0;padding:12px;background:#0b1220;border-top:1px solid #1f2937"><button data-save style="width:100%;padding:12px;border:0;border-radius:12px;background:#0f766e;color:#fff;font:800 15px inherit">Save · حفظ</button></div>';
      ov.querySelector('[data-msg]').textContent = '';
      ov.addEventListener('input', function () { dirty = true; }); ov.addEventListener('change', function () { dirty = true; });
      ov.querySelector('[data-save]').onclick = save;
    } catch (e) { ov.querySelector('[data-msg]').textContent = '❌ ' + e.message; }
  }
  var VE = window.__VE = { on: false, id: ID, dirtyFns: [], rpc: async function (fn, args) {
    var r = await RF(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    var t = await r.text(), j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { }
    if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('خطأ ' + r.status)); return j;
  }, notify: function (t) { askText(t); } };
  function toggle() {
    var b = document.getElementById('thVEtog');
    if (VE.on && VE.dirtyFns.some(function (f) { try { return f(); } catch (e) { return false; } }) && !confirm('فيه تعديلات ما اتطبّقتش. تقفل وضع التعديل من غير ما تطبّقها؟')) return;
    VE.on = !VE.on;
    b.style.background = VE.on ? '#f59e0b' : '#374151'; b.textContent = VE.on ? '🔧 وضع التعديل شغّال' : '🔧 تعديل';
    window.dispatchEvent(new Event('thve-toggle'));
  }
  function btn() {
    if (document.getElementById('thVEbtn') || !document.body) return;
    var b = document.createElement('button'); b.id = 'thVEbtn'; b.type = 'button'; b.textContent = '👤 Profile';
    b.style.cssText = 'position:fixed;top:30px;left:6px;z-index:2147483639;background:#0f766e;color:#fff;border:0;border-radius:999px;padding:6px 14px;font:800 12px Cairo,Inter,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35)';
    b.onclick = open; host().appendChild(b);
    var g = document.createElement('button'); g.id = 'thVEtog'; g.type = 'button'; g.textContent = '🔧 تعديل';
    g.style.cssText = 'position:fixed;top:30px;left:104px;z-index:2147483639;background:#374151;color:#fff;border:0;border-radius:999px;padding:6px 14px;font:800 12px Cairo,Inter,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35)';
    g.onclick = toggle; host().appendChild(g);
  }
  if (document.body) btn(); else document.addEventListener('DOMContentLoaded', btn);
})();
