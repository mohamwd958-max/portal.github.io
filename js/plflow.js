/* Placement interactive flow (student wizard). Notes: docs/agent-notes/01-placement.md */
(function () {
  'use strict';
  var SB = 'https://vkfexceitwjmxncwceqb.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnlzHA3dKhrNoI';
  var WA = '201117443331', PAY_NO = '01095376587', DEPOSIT = 500;
  /* EDIT HERE: the two mandatory tests (owner will replace later) */
  var TESTS = [
    { k: 'ef', name: 'اختبار EF للإنجليزي (EF SET)', url: 'https://www.efset.org/' },
    { k: 'p16', name: 'اختبار الشخصية 16 Personalities بالعربي', url: 'https://www.16personalities.com/ar/%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1-%D8%A7%D9%84%D8%B4%D8%AE%D8%B5%D9%8A%D8%A9' }
  ];
  var LS = 'thabit_plf';
  var WHY = [
    ['work', 'الشغل', 'وظيفة شركة مدير ايميل اجتماع عمل'], ['daily', 'الحياة اليومية', 'كلام محادثة يومي شارع'],
    ['travel', 'السفر والسياحة', 'سفر مطار فندق سياحة رحلة'], ['study', 'الدراسة والجامعة', 'كلية جامعة ماجستير دكتوراه بحث مذاكرة'],
    ['exams', 'امتحانات (IELTS / TOEFL)', 'ايلتس توفل امتحان ستيب'], ['interviews', 'مقابلات التوظيف', 'انترفيو مقابلة'],
    ['abroad', 'الهجرة والإقامة بره مصر', 'هجرة كندا المانيا امريكا اقامة لجوء'], ['marriage', 'الجواز أو الارتباط بأجنبي/ة', 'جواز خطوبة زوج زوجة'],
    ['freelance', 'العمل الحر والأونلاين', 'فريلانس اونلاين عملاء'], ['tech', 'البرمجة والتكنولوجيا', 'برمجة كود تقنية'],
    ['medical', 'المجال الطبي', 'طب مستشفى دكتور تمريض صيدلة'], ['business', 'الأعمال وإدارة المشاريع', 'بيزنس تجارة تصدير مبيعات'],
    ['content', 'صناعة المحتوى والسوشيال ميديا', 'يوتيوب تيك توك بودكاست ستريمر'], ['media', 'الأفلام والمسلسلات من غير ترجمة', 'فيلم مسلسل ترجمة اغاني'],
    ['gaming', 'الألعاب', 'لعبة جيمنج'], ['reading', 'القراءة والكتب', 'كتب روايات مقالات'],
    ['friends', 'التواصل مع أصدقاء أجانب', 'صديق اصدقاء شات'], ['teaching', 'التدريس', 'مدرس تدريس معلم'],
    ['confidence', 'الثقة والتخلص من رهبة الكلام', 'خجل خوف ثقة توتر'], ['skill', 'مهارة عامة وتطوير النفس', 'مهارة تطوير عام']
  ];
  var PHRASES = ['أتكلم مع عملاء أجانب', 'أكتب إيميلات شغل', 'أفهم الأفلام من غير ترجمة', 'أتصرف في المطار والفنادق', 'أذاكر بالإنجليزي في الجامعة', 'أعمل مقابلة شغل بالإنجليزي',
    'أتواصل مع زملاء أجانب في الشغل', 'أقدم عروض وبريزنتيشن', 'أتكلم بثقة قدام الناس', 'أكمل دراستي بره مصر', 'أسافر للعمل بره', 'أشتغل فريلانسر مع عملاء بره',
    'أتفاهم مع أهل جوزي/مراتي الأجانب', 'أذاكر مواد طبية بالإنجليزي', 'أكتب أبحاث بالإنجليزي', 'أتكلم مع زباين سياح'];
  var SK = [['l', 'الاستماع'], ['r', 'القراءة'], ['w', 'الكتابة'], ['s', 'تكوين الجمل'], ['p', 'النطق'], ['v', 'التمثيل الصوتي والأداء']];
  var PHASES = ['تعارف', 'لغتك', 'الباقة', 'المدرب', 'بياناتك', 'الاختبارات', 'الحجز', 'الشروط'];
  var PH = { trainer_msg: 0, welcome: 0, why: 1, level: 1, usage: 1, days: 2, plan: 2, start: 2, trainer: 3, me: 4, saved: 4, tests: 5, pay: 6, policies: 7, done: 7 };
  var TITLE = { why: 'لغتك', level: 'مستواك', usage: 'استخدامك للإنجليزي', days: 'التزامك', plan: 'الباقة', start: 'ميعاد البداية', trainer: 'اختار مدربك', me: 'بياناتك', saved: 'تم الحجز', tests: 'الاختبارات', pay: 'تأكيد الحجز', policies: 'السياسات والشروط', done: 'تم', welcome: 'أهلاً بيك', trainer_msg: 'ثابت' };

  var bypass = false, D = {}, H = [], S = null, cur = null, root, scroller, inner, batches = null, holidays = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load() { try { var o = JSON.parse(localStorage.getItem(LS) || '{}'); D = o.d || {}; } catch (e) { D = {}; } }
  function persist() { try { localStorage.setItem(LS, JSON.stringify({ d: D })); } catch (e) {} }
  function sid() { try { var s = localStorage.getItem('thabit_pl_sid'); if (!s) { s = 's' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('thabit_pl_sid', s); } return s; } catch (e) { return 's' + Date.now(); } }
  function rpc(fn, b) {
    return fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}) })
      .then(function (r) { if (!r.ok) throw new Error(fn); return r.status === 204 ? null : r.json(); });
  }
  function okPhone(p) { return String(p || '').replace(/\D/g, '').length >= 8; }
  function canSave() { return D.name && D.name.trim().length >= 2 && okPhone(D.phone); }
  function sync() {
    if (!canSave()) return Promise.resolve(null);
    return rpc('pl_save', { p_sid: sid(), p_data: D, p_plan: D.plan ? String(D.plan) : null, p_wave: D.wave == null ? null : +D.wave })
      .then(function (s) { S = s; return s; }).catch(function () { return null; });
  }

  /* plans: read from the page's own cards (single source of truth) */
  function plans() {
    var out = {};
    [].forEach.call(document.querySelectorAll('.systems .plan-card'), function (c) {
      var li = c.querySelector('.sys-back li span'); var m = li && /(\d)/.exec(li.textContent); if (!m) return;
      var d = +m[1], pr = c.querySelector('.sys-price'), sEl = pr.querySelector('s');
      out[d] = { days: d, name: c.querySelector('.sys-front h4').textContent.trim(), orig: sEl ? sEl.textContent : '', price: pr.querySelector('b').textContent, promo: (pr.querySelector('.sys-promo') || {}).textContent || '', ul: c.querySelector('.sys-back ul').innerHTML };
    });
    return out;
  }
  function planHtml(p) {
    return '<div class="plf-plan"><h3>' + esc(p.name) + '</h3><div class="pr">' + (p.orig ? '<s>' + esc(p.orig) + '</s>' : '') + '<b>' + esc(p.price) + '</b><small>جنيه شهريًا</small></div>' + (p.promo ? '<em class="promo">' + esc(p.promo) + '</em>' : '') + '<ul>' + p.ul + '</ul></div>';
  }
  var num = function (t) { return +String(t).replace(/[^\d]/g, ''); };

  /* dates */
  function cairoToday() { var o = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).forEach(function (x) { o[x.type] = +x.value; }); return o; }
  function iso(y, m, d) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); }
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], DAYN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function startDate(ahead) {
    var t = cairoToday(), y = t.year, m = t.month + (ahead || 1);
    while (m > 12) { m -= 12; y++; }
    var hs = {}; (holidays || []).forEach(function (h) { hs[h.day] = h.name; });
    var d = 1, guard = 0;
    while (hs[iso(y, m, d)] && guard++ < 10) d++;
    var dt = new Date(Date.UTC(y, m - 1, d));
    return { iso: iso(y, m, d), txt: DAYN[dt.getUTCDay()] + ' ' + d + ' ' + MON[m - 1] + ' ' + y };
  }

  /* UI helpers */
  function chips(arr, sel, multi, attr) {
    return '<div class="plf-chips">' + arr.map(function (a) { var on = multi ? sel.indexOf(a[0]) > -1 : sel === a[0]; return '<button type="button" class="plf-chip' + (on ? ' on' : '') + '" data-' + attr + '="' + esc(a[0]) + '">' + esc(a[1]) + '</button>'; }).join('') + '</div>';
  }
  function wheel(el, min, max, val, cb) {
    var w = document.createElement('div'); w.className = 'plf-wheel';
    var l = document.createElement('div'); l.className = 'plf-wl';
    for (var i = min; i <= max; i++) { var d = document.createElement('div'); d.textContent = i; l.appendChild(d); }
    w.appendChild(l); el.appendChild(w);
    var t, last = val;
    setTimeout(function () { l.scrollTop = (val - min) * 44; }, 30);
    l.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(function () { var v = Math.max(min, Math.min(max, min + Math.round(l.scrollTop / 44))); if (v !== last) { last = v; cb(v); } }, 90); });
  }
  function toggle(arr, k) { var i = arr.indexOf(k); if (i > -1) arr.splice(i, 1); else arr.push(k); }
  function norm(s) { return String(s).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(); }
  function bind(sel, ev, fn) { [].forEach.call(inner.querySelectorAll(sel), function (e) { e.addEventListener(ev, function (x) { fn(e, x); }); }); }
  function single(attr, set) { bind('[data-' + attr + ']', 'click', function (b) { set(b.dataset[attr]); [].forEach.call(inner.querySelectorAll('[data-' + attr + ']'), function (x) { x.classList.toggle('on', x === b); }); persist(); }); }
  function nextBtn(label, id, dis) { return '<div class="plf-row"><button type="button" class="plf-btn" id="' + (id || 'nx') + '"' + (dis ? ' disabled' : '') + '>' + (label || 'التالي') + '</button></div>'; }
  function tx(t) { return '<p class="sub">' + t + '</p>'; }

  /* navigation */
  function go(id, back) {
    if (!back && cur && cur !== id) H.push(cur);
    cur = id; D.step = id; persist();
    if (!back) { try { history.pushState({ plf: 1 }, ''); } catch (e) {} }
    render();
    if (S && S.lead_id) rpc('pl_step', { p_sid: sid(), p_step: id }).catch(function () {});
    if (canSave() && ['saved', 'tests', 'pay', 'policies', 'done'].indexOf(id) > -1) sync();
  }
  function back() {
    if (H.length) history.back(); else { close(); cur = null; try { history.back(); } catch (e) {} }
  }
  function open(first) {
    root.classList.add('on'); document.documentElement.classList.add('plf-open');
    if (!cur) { H = []; start(first); }
  }
  function close() { root.classList.remove('on'); document.documentElement.classList.remove('plf-open'); }
  function start(first) {
    if (first === 'trainer_msg') { go('trainer_msg'); return; }
    if (D.name && D.step && ['welcome', 'trainer_msg'].indexOf(D.step) < 0 && R[D.step]) go('welcome'); else { D.who = 's'; go('why'); }
  }
  function progress() {
    var p = PH[cur] == null ? 0 : PH[cur], n = PHASES.length;
    $('.plf-dl', root).innerHTML = PHASES.map(function (t, i) { return '<div class="plf-dot ' + (i < p || (cur === 'done' && i === p) ? 'done' : '') + (i === p && cur !== 'done' ? ' cur' : '') + '"><b>' + esc(t) + '</b></div>'; }).join('');
    $('.plf-pl', root).style.height = 'calc((100% - 12px) * ' + (cur === 'done' ? 1 : p / (n - 1)) + ')';
  }
  var R = {};
  function render() {
    $('.plf-ttl', root).textContent = TITLE[cur] || '';
    inner.className = 'plf-in plf-fade'; inner.innerHTML = '';
    R[cur]();
    scroller.scrollTop = 0;
    progress();
  }

  /* steps */
  R.trainer_msg = function () {
    inner.innerHTML = '<h2>بنعتذر منك 🙏</h2>' + tx('قسم المدربين لسه ما اشتغلش، وإحنا لسه شغالين على المميزات الخاصة بالمدربين. تقدر تتواصل معانا على واتساب لمعلومات أكتر، وهتتكلم مع المساعد هناك على طول.') +
      '<div class="plf-row col"><a class="plf-btn wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + '">كلّمنا على واتساب</a><button type="button" class="plf-btn ghost" id="bk">رجوع، أنا طالب</button></div>';
    $('#bk').addEventListener('click', function () { D.who = 's'; persist(); H = []; go('why'); });
  };
  R.welcome = function () {
    var bits = [], P = plans();
    if (D.name) bits.push('اسمك ' + esc(D.name));
    if (D.plan && P[D.plan]) bits.push('مهتم بباقة ' + esc(P[D.plan].name));
    inner.innerHTML = '<h2>أهلاً بيك مرة تانية يا ' + esc((D.name || '').split(' ')[0]) + '</h2>' + tx('أنا فاكرك: ' + bits.join('، ') + '. ده إنت؟') +
      '<div class="plf-row col"><button class="plf-btn" id="w1">أيوه، كمّل من اللي وقفت عنده</button><button class="plf-btn ghost" id="w2">أيوه، عايز أراجع إجاباتي من الأول</button><button class="plf-btn ghost" id="w3">لأ، ده مش أنا</button></div>' +
      '<p class="hint">إجاباتك محفوظة ومش هنطلبها منك تاني، وتقدر تعدّل أي حاجة.</p>';
    $('#w1').addEventListener('click', function () { var s = D.step && R[D.step] && ['welcome', 'trainer_msg'].indexOf(D.step) < 0 ? D.step : 'why'; go(s); });
    $('#w2').addEventListener('click', function () { go('why'); });
    $('#w3').addEventListener('click', function () {
      if (!confirm('هنمسح الجلسة وكل البيانات اللي دخلتها، وتبدأ من الأول. متأكد؟')) return;
      rpc('pl_forget', { p_sid: sid() }).catch(function () {});
      try { localStorage.removeItem(LS); localStorage.removeItem('thabit_pl_sent'); localStorage.removeItem('thabit_pl_done'); } catch (e) {}
      D = { who: 's' }; S = null; H = []; cur = null; go('why');
    });
  };
  R.why = function () {
    D.why = D.why || []; D.whyTags = D.whyTags || [];
    inner.innerHTML = '<h2>محتاج الإنجليزي ليه؟</h2>' + tx('اختار أي عدد تحبه، أو اكتب بكلامك.') +
      chips(WHY.map(function (w) { return [w[0], w[1]]; }), D.why, true, 'w') +
      '<div class="plf-q">أو اكتب بنفسك</div><input type="text" id="wt" placeholder="مثلًا: أكلم عملاء أجانب" autocomplete="off"><div class="plf-chips" id="wsg" style="margin-top:10px"></div><div class="plf-chips" id="wtg" style="margin-top:10px"></div>' + nextBtn('التالي', 'nx', !(D.why.length || D.whyTags.length));
    function ok() { $('#nx').disabled = !(D.why.length || D.whyTags.length || $('#wt').value.trim()); }
    function tags() {
      $('#wtg').innerHTML = D.whyTags.map(function (t, i) { return '<button type="button" class="plf-chip on" data-rt="' + i + '">' + esc(t) + ' ✕</button>'; }).join('');
      [].forEach.call($('#wtg').children, function (b) { b.addEventListener('click', function () { D.whyTags.splice(+b.dataset.rt, 1); persist(); tags(); ok(); }); });
    }
    function sug() {
      var q = norm($('#wt').value.trim()), box = $('#wsg'); box.innerHTML = '';
      if (q.length < 2) return;
      var out = [];
      PHRASES.forEach(function (p) { if (norm(p).indexOf(q) > -1) out.push(['p', p]); });
      WHY.forEach(function (w) { if (D.why.indexOf(w[0]) < 0 && norm(w[1] + ' ' + w[2]).indexOf(q) > -1) out.push(['w', w[1], w[0]]); });
      out.slice(0, 6).forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'plf-chip sg'; b.textContent = '+ ' + o[1];
        b.addEventListener('click', function () {
          if (o[0] === 'w') { D.why.push(o[2]); var c = inner.querySelector('[data-w="' + o[2] + '"]'); if (c) c.classList.add('on'); } else if (D.whyTags.indexOf(o[1]) < 0) D.whyTags.push(o[1]);
          $('#wt').value = ''; box.innerHTML = ''; persist(); tags(); ok();
        });
        box.appendChild(b);
      });
    }
    bind('[data-w]', 'click', function (b) { toggle(D.why, b.dataset.w); b.classList.toggle('on'); persist(); ok(); });
    $('#wt').addEventListener('input', function () { sug(); ok(); });
    $('#wt').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var v = this.value.trim(); if (v && D.whyTags.indexOf(v) < 0) { D.whyTags.push(v); this.value = ''; $('#wsg').innerHTML = ''; persist(); tags(); ok(); } } });
    $('#nx').addEventListener('click', function () { var v = $('#wt').value.trim(); if (v && D.whyTags.indexOf(v) < 0) D.whyTags.push(v); persist(); go('level'); });
    tags();
  };
  R.level = function () {
    D.level = D.level || { overall: 5, skills: {}, detailed: false, note: '' };
    var L = D.level;
    inner.innerHTML = '<h2>تقيّم لغتك الإنجليزية بكام من 10؟</h2>' + tx('حرّك العجلة لفوق وتحت واختار الرقم. مفيش إجابة غلط.') +
      '<div class="plf-card"><div class="plf-wr"><div id="ow"></div><div><div style="font-size:.85rem;opacity:.7">تقييمك العام</div><div class="plf-num" id="ov" style="margin:0">' + L.overall + '</div></div></div></div>' +
      '<div class="plf-row"><button type="button" class="plf-btn ghost sm" id="dt"></button></div><div id="skb"></div>' +
      '<label class="plf-f"><span>تحب تضيف حاجة؟ <i>(اختياري)</i></span><textarea id="ln" placeholder="أي كلام عن مستواك">' + esc(L.note) + '</textarea></label>' + nextBtn();
    wheel($('#ow'), 1, 10, Math.max(1, Math.round(L.overall)), function (v) { L.overall = v; L.detailed = false; L.skills = {}; $('#ov').textContent = v; persist(); skills(); });
    function avg() { var a = SK.map(function (s) { return L.skills[s[0]]; }).filter(function (x) { return x != null; }); return a.length ? Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length * 10) / 10 : L.overall; }
    function skills() {
      var b = $('#skb'); b.innerHTML = ''; $('#dt').textContent = L.detailed ? 'إخفاء التفاصيل' : 'أضيف تفاصيل أكتر';
      if (!L.detailed) return;
      var g = document.createElement('div'); g.className = 'plf-sk';
      SK.forEach(function (s) { var c = document.createElement('div'); c.innerHTML = '<small>' + s[1] + '</small>'; g.appendChild(c); wheel(c, 0, 10, Math.round(L.skills[s[0]] != null ? L.skills[s[0]] : L.overall), function (v) { L.skills[s[0]] = v; L.overall = avg(); $('#ov').textContent = L.overall; persist(); }); });
      b.appendChild(g);
    }
    $('#dt').addEventListener('click', function () { L.detailed = !L.detailed; if (L.detailed && !Object.keys(L.skills).length) SK.forEach(function (s) { L.skills[s[0]] = Math.round(L.overall); }); persist(); skills(); });
    skills();
    $('#nx').addEventListener('click', function () { L.note = $('#ln').value.trim(); persist(); go('usage'); });
  };
  R.usage = function () {
    D.usage = D.usage || { week: '', diff: '', who: [], whoOther: '' };
    var U = D.usage;
    var WK = [['daily', 'كل يوم'], ['every2', 'كل يومين'], ['x3', '3 مرات في الأسبوع'], ['x1', 'مرة في الأسبوع'], ['less', 'أقل من كده']];
    var DF = [['pro', 'احترافي / رسمي'], ['mid', 'متوسط'], ['casual', 'كلام عادي بسيط']];
    var WH = [['indian', 'هنود'], ['pakistani', 'باكستانيين'], ['american', 'أمريكان'], ['british', 'بريطانيين'], ['gulf', 'خليجيين'], ['european', 'أوروبيين'], ['egyptians', 'مصريين بالإنجليزي'], ['none', 'مش بتعامل مع حد']];
    inner.innerHTML = '<h2>بتستخدم الإنجليزي إزاي؟</h2>' + tx('كام مرة في الأسبوع بتتعامل بالإنجليزي؟') + chips(WK, U.week, false, 'wk') +
      '<div class="plf-q">مستوى الإنجليزي اللي بتتكلمه في الأوقات دي</div>' + chips(DF, U.diff, false, 'df') +
      '<div class="plf-q">بتتعامل بالإنجليزي مع مين؟ <small style="opacity:.6">(اختار أكتر من واحد)</small></div>' + chips(WH, U.who, true, 'wh') +
      '<label class="plf-f"><span>جنسيات تانية؟ <i>(اختياري)</i></span><input type="text" id="wo" value="' + esc(U.whoOther) + '"></label>' + nextBtn();
    single('wk', function (v) { U.week = v; }); single('df', function (v) { U.diff = v; });
    bind('[data-wh]', 'click', function (b) { toggle(U.who, b.dataset.wh); b.classList.toggle('on'); persist(); });
    $('#nx').addEventListener('click', function () { U.whoOther = $('#wo').value.trim(); persist(); go('days'); });
  };
  R.days = function () {
    inner.innerHTML = '<h2>تقدر تلتزم بساعة كام مرة في الأسبوع؟</h2>' + tx('احنا بنتابع معاك بشكل ثابت، فاختار العدد اللي تقدر تلتزم بيه فعلًا.') +
      '<div class="plf-big">' + [3, 4, 5].map(function (n) { return '<button type="button" data-d="' + n + '" class="' + (D.days == n ? 'on' : '') + '">' + n + '<br><small style="font-weight:700;font-size:.8rem">أيام</small></button>'; }).join('') + '</div>';
    bind('[data-d]', 'click', function (b) { D.days = +b.dataset.d; D.plan = D.days; persist(); go('plan'); });
  };
  R.plan = function () {
    var P = plans(), cp = D.plan || D.days || 3;
    function draw() {
      var p = P[cp], others = [3, 4, 5].filter(function (x) { return x !== +cp; });
      inner.innerHTML = '<h2>الباقة المناسبة ليك</h2>' + tx('على حسب اللي قلته، دي الباقة اللي بنرشحها.') + (p ? planHtml(p) : '<p>الباقات مش متاحة حاليًا.</p>') +
        '<div class="plf-row"><button class="plf-btn" id="pk">تمام، كمّل بالباقة دي</button></div>' +
        '<div class="plf-row"><button class="plf-btn ghost sm" id="mb">شوف الباقات التانية</button></div><div class="plf-more" id="mr" hidden>' +
        others.map(function (o) { return P[o] ? planHtml(P[o]) + '<div class="plf-row" style="margin-top:-4px"><button class="plf-btn ghost sm" data-pick="' + o + '">اختار ' + esc(P[o].name) + ' بدل دي</button></div>' : ''; }).join('') + '</div>';
      $('#pk').addEventListener('click', function () { D.plan = +cp; persist(); go('start'); });
      $('#mb').addEventListener('click', function () { var m = $('#mr'); m.hidden = !m.hidden; this.textContent = m.hidden ? 'شوف الباقات التانية' : 'إخفاء الباقات التانية'; });
      bind('[data-pick]', 'click', function (b) { cp = +b.dataset.pick; D.plan = cp; persist(); draw(); scroller.scrollTop = 0; });
    }
    draw();
  };
  R.start = function () {
    if (holidays) renderStart(); else rpc('pl_holidays').then(function (h) { holidays = h || []; if (cur === 'start') renderStart(); }).catch(function () { holidays = []; if (cur === 'start') renderStart(); });
    function renderStart() {
      var sd = startDate(1), st = D.start = D.start || {};
      inner.innerHTML = '<h2>جاهز تبدأ من ' + esc(sd.txt) + '؟</h2>' + tx('ده أول يوم شغل في الشهر الجاي، بعد الإجازات الرسمية، لو المدرب متاح.') +
        '<div class="plf-row col"><button class="plf-btn" data-m="yes">أيوه، جاهز</button><button class="plf-btn ghost" data-m="later">محتاج وقت</button><button class="plf-btn ghost" data-m="urgent">مستعجل / مش هقدر أستنى</button></div>' +
        '<details class="plf-why" open><summary>ليه ' + esc(sd.txt) + '؟</summary><p>إحنا بنستقبل التقديم من أول الشهر لحد يوم 25، وبعد يوم 25 بنوقف التقديم لحد آخر الشهر. ولو قدّمت دلوقتي في ' + MON[cairoToday().month - 1] + '، فالشهر ده خلاص بدأ، فمش ممكن تبدأ فيه. بتبدأ في الشهر اللي عليه الدور: <b>' + MON[(cairoToday().month) % 12] + '</b>.</p><p>والميعاد ده هو <b>أول يوم شغل في الشهر الجاي بعد الإجازات الرسمية</b>، لو المدرب متاح.</p></details>' +
        '<p class="hint">بنفترض إنك هتقدر تبدأ. لو فيه حاجة ممكن تمنعك، كلمنا بدري قبل الميعاد بأسبوع على الأقل.</p><div id="sx"></div>';
      bind('[data-m]', 'click', function (b) {
        st.mode = b.dataset.m; st.date = sd.iso; st.txt = sd.txt; persist();
        if (st.mode === 'yes') return go('trainer');
        if (st.mode === 'urgent') {
          $('#sx').innerHTML = '<div class="plf-card"><p style="margin:0 0 12px">لو مش هتقدر تستنى، كلمنا على واتساب وهنشوف أقرب حل.</p><a class="plf-btn wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('أنا مستعجل وعايز أبدأ في أقرب وقت ممكن') + '">كلّمنا على واتساب</a><div class="plf-row"><button class="plf-btn ghost sm" id="uc">كمّل برضه</button></div></div>';
          $('#uc').addEventListener('click', function () { go('trainer'); }); $('#sx').scrollIntoView({ behavior: 'smooth' }); return;
        }
        $('#sx').innerHTML = '<div class="plf-q">محتاج قد إيه؟</div>' + chips([['1', 'شهر'], ['2', 'شهرين'], ['3', '3 شهور'], ['4', '4 شهور أو أكتر']], String(st.months || ''), false, 'mo') + '<label class="plf-f"><span>أو اكتب بنفسك <i>(اختياري)</i></span><input type="text" id="mt" value="' + esc(st.text || '') + '"></label>' + nextBtn('كمّل', 'sn');
        single('mo', function (v) { st.months = +v; var s2 = startDate(1 + st.months); st.date = s2.iso; st.txt = s2.txt; });
        $('#sn').addEventListener('click', function () { st.text = $('#mt').value.trim(); persist(); go('trainer'); });
        $('#sx').scrollIntoView({ behavior: 'smooth' });
      });
    }
  };
  R.trainer = function () {
    inner.innerHTML = '<h2>تحب تبدأ مع أنهي مدرب؟</h2>' + tx('الأخضر فيه أماكن، والأحمر الخفيف مكتمل (تقدر تسجل على قائمة الانتظار بتاعته). لحد هنا مفيش أي بيانات اتحفظت عنك.') + '<div id="tl"><p class="hint">جاري التحميل…</p></div>';
    function fromWaveList(w) { return (w || []).map(function (x) { var seats = +x.seats || 0, taken = +x.taken || 0; return { id: x.id, name: x.name, trainer: x.trainer, seats: seats, taken: taken, available: Math.max(seats - taken, 0), full: !!x.full, q_batch: 0, q_wait: 0, avail_note: x.avail_note || null, demo_img: null, demo_video: null, bio: null }; }); }
    function fail(e) { $('#tl').innerHTML = '<p class="plf-err">مش قادر أحمّل المدربين (' + esc(e && e.message || '') + ').</p><div class="plf-row"><button class="plf-btn sm" id="rt">جرّب تاني</button></div>'; $('#rt').addEventListener('click', function () { R.trainer(); }); }
    function show(b) { try { batches = b || []; draw(batches); } catch (e) { fail(e); } }
    rpc('pl_batches').then(show).catch(function () { return rpc('wave_list').then(function (w) { show(fromWaveList(w)); }); }).catch(fail);
    function draw(bs) {
      $('#tl').innerHTML = bs.map(function (b) {
        var full = b.full, pos = full ? (b.q_wait + 1) : (b.taken + b.q_batch + 1);
        var seatTxt = full ? 'مكتمل' : 'متاح ' + b.available + ' من ' + b.seats + ' أماكن';
        var posTxt = full ? 'قائمة الانتظار: هتكون رقم ' + pos : 'لو حجزت هتكون رقم ' + pos + ' في الباتش';
        return '<div class="plf-tr' + (full ? ' full' : '') + (D.wave == b.id ? ' sel' : '') + '"><div class="h"><img src="' + esc(b.demo_img || 'assets/default-avatar.jpg') + '" alt=""><div><b>' + esc(b.trainer || b.name) + '</b><span style="opacity:.65;font-size:.8rem">' + esc(b.name) + '</span><br><span class="tag ' + (full ? 'no' : 'ok') + '">' + seatTxt + '</span></div></div>' +
          '<p>' + posTxt + (b.avail_note ? '<br>الأوقات: ' + esc(b.avail_note) : '') + '</p><div class="acts"><button type="button" class="plf-btn sm" data-pk="' + b.id + '">' + (full ? 'سجّل على قائمة الانتظار' : 'احجز مكان') + '</button><button type="button" class="plf-btn ghost sm" data-dm="' + b.id + '">شوف تعريف المدرب</button></div></div>';
      }).join('') || '<p class="hint">مفيش مدربين متاحين دلوقتي.</p>';
      bind('[data-pk]', 'click', function (b) { D.wave = +b.dataset.pk; persist(); go('me'); });
      bind('[data-dm]', 'click', function (b) {
        var x = bs.filter(function (z) { return z.id == b.dataset.dm; })[0], m = document.createElement('div'); m.className = 'plf-modal';
        var media = x.demo_video ? (/youtu/.test(x.demo_video) ? '<iframe allowfullscreen src="' + esc(x.demo_video.replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')) + '"></iframe>' : '<video controls src="' + esc(x.demo_video) + '"></video>') : '<img src="' + esc(x.demo_img || 'assets/default-avatar.jpg') + '" alt="">';
        m.innerHTML = '<div><h3 style="margin:0 0 10px">' + esc(x.trainer || x.name) + '</h3>' + media + (x.bio ? '<p style="white-space:pre-wrap;line-height:1.8">' + esc(x.bio) + '</p>' : '') + (x.demo_video || x.bio ? '' : '<p class="hint">التعريف بيتضاف قريبًا إن شاء الله.</p>') + '<div class="plf-row"><button class="plf-btn sm" id="mc">إغلاق</button></div></div>';
        m.addEventListener('click', function (e) { if (e.target === m || e.target.id === 'mc') m.remove(); }); root.appendChild(m);
      });
    }
  };
  R.me = function () {
    var St = D.study = D.study || {}, Wk = D.work = D.work || {}, av = D.avail = D.avail || [];
    inner.innerHTML = '<h2>عرّفنا بنفسك</h2>' + tx('الاسم ورقم التليفون إجباريين، والباقي اختياري بس بيساعدنا نخدمك أحسن.') +
      '<label class="plf-f"><span>الاسم (الأول والأخير)</span><input type="text" id="nm" autocomplete="name" value="' + esc(D.name || '') + '"></label>' +
      '<label class="plf-f"><span>رقم التليفون</span><input type="tel" id="ph" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" value="' + esc(D.phone || '') + '"></label>' +
      '<div class="plf-two"><div class="plf-f"><span>النوع <i>(اختياري)</i></span>' + chips([['m', 'ذكر'], ['f', 'أنثى']], D.gender || '', false, 'g') + '</div><label class="plf-f"><span>السن <i>(اختياري)</i></span><input type="number" id="ag" min="5" max="90" value="' + esc(D.age || '') + '"></label></div>' +
      '<div class="plf-q">الدراسة <small style="opacity:.6">(اختياري)</small></div>' + chips([['grad', 'خريج'], ['stud', 'لسه بدرس'], ['none', 'مش بدرس']], St.status || '', false, 'st') + '<div id="sb"></div>' +
      '<div class="plf-q">الشغل <small style="opacity:.6">(اختياري)</small></div>' + chips([['yes', 'بشتغل'], ['no', 'مش بشتغل']], Wk.has || '', false, 'wk') + '<div id="wb"></div>' +
      '<div class="plf-q">إنت بتبقى متاح إمتا غالبًا؟</div>' + chips([['day', 'نهاري (من الصبح للمغرب)'], ['night', 'ليلي (من المغرب للفجر)']], av, true, 'av') +
      '<div class="plf-q">أخدت كورسات إنجليزي قبل كده؟ <small style="opacity:.6">(اختياري)</small></div>' + chips([['yes', 'أيوه'], ['no', 'لأ']], D.courses || '', false, 'cs') + '<label class="plf-f"><span>لو أيوه، اكتب باختصار <i>(اختياري)</i></span><input type="text" id="ct" value="' + esc(D.coursesText || '') + '"></label>' +
      '<div class="plf-err" id="me-e"></div>' + nextBtn('حفظ', 'sv');
    function inputs(box, pairs, obj) { pairs.forEach(function (p) { var q = p.split(':'), el = box.querySelector('#' + q[0]); if (el) el.addEventListener('input', function () { obj[q[1]] = this.value; persist(); if (obj === St) abroad(); }); }); }
    function study() {
      var b = $('#sb'); if (!St.status || St.status === 'none') { b.innerHTML = ''; return; }
      b.innerHTML = '<label class="plf-f"><span>' + (St.status === 'grad' ? 'اتخرجت من كلية إيه؟' : 'بتدرس إيه؟') + '</span><input type="text" id="sw" value="' + esc(St.what || '') + '"></label><div class="plf-two"><label class="plf-f"><span>الجامعة / المدرسة / المعهد</span><input type="text" id="sp" value="' + esc(St.where || '') + '"></label><label class="plf-f"><span>' + (St.status === 'grad' ? 'سنة التخرج' : 'أنهي سنة؟') + '</span><input type="text" id="sy" value="' + esc(St.year || '') + '"></label></div>';
      inputs(b, ['sw:what', 'sp:where', 'sy:year'], St); abroad();
    }
    function abroad() {
      var w = $('#ab'); if (w) w.remove();
      if (/(بره|برا|خارج|usa|uk|canada|germany|امريكا|كندا|المانيا|بريطانيا|london|dubai|saudi|السعوديه|الامارات)/i.test(norm((St.where || '') + ' ' + (St.what || '')))) {
        var d = document.createElement('div'); d.id = 'ab'; d.innerHTML = '<div class="plf-q">إنت مقيم في مصر ولا بره مصر؟</div>' + chips([['eg', 'في مصر'], ['out', 'بره مصر']], D.resid || '', false, 'rs'); $('#sb').appendChild(d);
        [].forEach.call(d.querySelectorAll('[data-rs]'), function (b) { b.addEventListener('click', function () { D.resid = b.dataset.rs; persist(); [].forEach.call(d.querySelectorAll('[data-rs]'), function (x) { x.classList.toggle('on', x === b); }); }); });
      }
    }
    function work() {
      var b = $('#wb'); if (Wk.has !== 'yes') { b.innerHTML = ''; return; }
      b.innerHTML = '<div class="plf-two"><label class="plf-f"><span>اسم الشركة</span><input type="text" id="wc" value="' + esc(Wk.company || '') + '"></label><label class="plf-f"><span>مجال الشركة</span><input type="text" id="wf" value="' + esc(Wk.field || '') + '"></label></div><label class="plf-f"><span>المنصب بتاعك</span><input type="text" id="wp" value="' + esc(Wk.position || '') + '"></label>' +
        '<div class="plf-f"><span>التعامل في الشغل بيبقى بـ</span>' + chips([['en', 'إنجليزي'], ['ar', 'عربي'], ['both', 'الاتنين']], Wk.lang || '', false, 'wl') + '</div><div class="plf-f"><span>الدوام</span>' + chips([['full', 'كامل'], ['part', 'جزئي']], Wk.time || '', false, 'wtm') + '</div>';
      inputs(b, ['wc:company', 'wf:field', 'wp:position'], Wk);
      [['wl', 'lang'], ['wtm', 'time']].forEach(function (p) { [].forEach.call(b.querySelectorAll('[data-' + p[0] + ']'), function (c) { c.addEventListener('click', function () { Wk[p[1]] = c.dataset[p[0]]; persist(); [].forEach.call(b.querySelectorAll('[data-' + p[0] + ']'), function (x) { x.classList.toggle('on', x === c); }); }); }); });
    }
    single('g', function (v) { D.gender = v; });
    bind('[data-st]', 'click', function (b) { St.status = b.dataset.st; [].forEach.call(inner.querySelectorAll('[data-st]'), function (x) { x.classList.toggle('on', x === b); }); persist(); study(); });
    bind('[data-wk]', 'click', function (b) { Wk.has = b.dataset.wk; [].forEach.call(inner.querySelectorAll('[data-wk]'), function (x) { x.classList.toggle('on', x === b); }); persist(); work(); });
    bind('[data-av]', 'click', function (b) { toggle(av, b.dataset.av); b.classList.toggle('on'); persist(); });
    single('cs', function (v) { D.courses = v; });
    study(); work();
    $('#sv').addEventListener('click', function () {
      D.name = $('#nm').value.trim(); D.phone = $('#ph').value.trim(); D.age = $('#ag').value.trim(); D.coursesText = $('#ct').value.trim();
      var e = $('#me-e'); e.textContent = '';
      if (D.name.length < 2) { e.textContent = 'اكتب اسمك.'; return; }
      if (!okPhone(D.phone)) { e.textContent = 'اكتب رقم تليفون صحيح.'; return; }
      persist(); var b = this; b.disabled = true; b.textContent = 'جاري الحفظ…';
      sync().then(function (s) { b.disabled = false; b.textContent = 'حفظ'; if (!s) { e.textContent = 'حصلت مشكلة في الحفظ، جرّب تاني.'; return; } go('saved'); });
    });
  };
  R.saved = function () {
    var s = S || {}, p = plans()[D.plan], line;
    if (s.kind === 'wait') line = '<div class="plf-num">#' + (s.wait_no || '') + '</div><p class="sub" style="text-align:center">رقمك في قائمة انتظار ' + esc(s.trainer || s.wave_name || '') + '. هنكلمك أول ما يبقى فيه مكان.</p>';
    else if (s.kind === 'batch') line = '<div class="plf-num">#' + (s.number || '') + '</div><p class="sub" style="text-align:center">رقمك في باتش ' + esc(s.trainer || s.wave_name || '') + ' (' + s.seats + ' أماكن).</p>';
    else line = '<p class="sub">تم حفظ بياناتك.</p>';
    inner.innerHTML = '<h2>شكرًا يا ' + esc((D.name || '').split(' ')[0]) + '</h2>' + line +
      '<div class="plf-sum">' + (p ? '<div><span>الباقة</span><b>' + esc(p.name) + '</b></div>' : '') + (s.trainer ? '<div><span>المدرب</span><b>' + esc(s.trainer) + '</b></div>' : '') + (D.start && D.start.txt ? '<div><span>البداية المتوقعة</span><b>' + esc(D.start.txt) + '</b></div>' : '') + '</div>' +
      '<p class="hint">سيتم التواصل معاك في أقرب وقت ممكن من خلال المدرب. تقدر تسأل على الرقم <a dir="ltr" href="https://wa.me/' + WA + '" style="color:inherit;font-weight:800">01117443331</a>.</p>' + nextBtn('كمّل للخطوة اللي بعدها');
    $('#nx').addEventListener('click', function () { go('tests'); });
  };
  function uploadImg(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5e6) return Promise.reject(new Error('img'));
    var ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    var path = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)) + '.' + ext;
    return fetch(SB + '/storage/v1/object/placement-proofs/' + path, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': file.type }, body: file }).then(function (r) { if (!r.ok) throw new Error('upload'); return path; });
  }
  R.tests = function () {
    var T = D.tests = D.tests || {};
    inner.innerHTML = '<h2>اختبارين لازم تخلّصهم</h2>' + tx('الاتنين إجباريين، وهنراجع نتايجهم. خلّصهم في أقرب وقت وابعتلنا النتيجة.') +
      TESTS.map(function (t) { return '<div class="plf-card"><b>' + esc(t.name) + '</b><div class="plf-row"><a class="plf-btn sm" href="' + t.url + '" target="_blank" rel="noopener" data-open="' + t.k + '">افتح الاختبار</a><button class="plf-btn ghost sm" data-copy="' + t.k + '">انسخ الرابط</button></div><div class="hint" id="h-' + t.k + '"></div></div>'; }).join('') +
      '<div id="up"></div><p class="hint">لو ما قدرتش تعمل الاختبارات، كلمنا على واتساب ونشوف المشكلة.</p><div class="plf-row"><a class="plf-btn wa sm" target="_blank" rel="noopener" href="https://wa.me/' + WA + '">واتساب</a></div>' + nextBtn('كمّل', 'nx');
    function upBox() {
      if (!T.opened && !T.proof) return;
      $('#up').innerHTML = '<div class="plf-card"><b>رفع النتايج</b><p class="hint">خد لقطة شاشة (screenshot) من النتيجة وارفعها هنا.</p><input type="file" id="uf" accept="image/*"><div class="plf-err" id="ue"></div>' + (T.proof ? '<p class="hint" style="color:#22c55e">اترفعت صورة النتيجة ✓</p>' : '') + '</div>';
      $('#uf').addEventListener('change', function () { var f = this.files[0]; if (!f) return; $('#ue').textContent = 'جاري الرفع…'; uploadImg(f).then(function (p) { T.proof = [].concat(T.proof || [], [p]); persist(); upBox(); sync(); }).catch(function () { $('#ue').textContent = 'الصورة لازم تكون jpg/png/webp وأقل من 5MB.'; }); });
    }
    bind('[data-open]', 'click', function (a) { T.opened = true; T[a.dataset.open] = 'opened'; persist(); setTimeout(upBox, 400); });
    bind('[data-copy]', 'click', function (b) { var t = TESTS.filter(function (x) { return x.k === b.dataset.copy; })[0]; var done = function () { $('#h-' + t.k).textContent = 'تم النسخ. برجاء إرسال النتيجة بعد ما تنتهي منها على الرقم الخاص بينا.'; T[t.k] = 'copied'; persist(); }; if (navigator.clipboard) navigator.clipboard.writeText(t.url).then(done, done); else done(); });
    upBox();
    $('#nx').addEventListener('click', function () { go('pay'); });
  };
  function summaryText() {
    var P = plans()[D.plan] || {}, why = (D.why || []).concat(D.whyTags || []).join(', ');
    return ['[Placement flow]', 'الباقة: ' + (P.name || ''), 'المدرب: ' + ((S && S.trainer) || ''), 'النوع: ' + (D.gender || '') + ' | السن: ' + (D.age || ''), 'السبب: ' + why, 'المستوى: ' + (D.level ? D.level.overall + '/10' : ''), 'البداية: ' + ((D.start && D.start.txt) || ''), 'lead#' + ((S && S.lead_id) || '')].join('\n');
  }
  R.pay = function () {
    var P = plans()[D.plan], pay = D.pay = D.pay || {};
    var price = P ? num(P.price) : 0, after = price ? price - DEPOSIT : 0, done = S && S.request_id;
    inner.innerHTML = '<h2>تأكيد حجز مكانك</h2>' + tx('عشان نحجزلك المكان وننشئ حسابك بنطلب <b>' + DEPOSIT + ' جنيه</b> جدّية حجز.') +
      '<div class="plf-card"><p style="margin:0 0 8px;line-height:1.9">• الـ' + DEPOSIT + ' جنيه بتتخصم من أول دفعة ليك' + (P ? ': باقة ' + esc(P.name) + ' بـ ' + esc(P.price) + ' جنيه، فهتدفع ' + after.toLocaleString('en') + ' جنيه بس' : '') + '.</p>' +
      '<p style="margin:0 0 8px;line-height:1.9">• لو ما كملناش مع بعض: بنرجّعلك <b>25%</b> فقط من المبلغ، والباقي مصاريف إنشاء الحساب وحجز المقعد.</p><p style="margin:0;line-height:1.9">• الفاتورة الشهرية بتتدفع في أول 7 أيام من كل شهر.</p></div>' +
      (done ? '<div class="plf-card"><b style="color:#22c55e">وصلنا إثبات الدفع، وهيتراجع في أقرب وقت. ✓</b></div>' : '<div class="plf-q">طريقة الدفع</div>' + chips([['vodafone', 'Vodafone Cash'], ['instapay', 'InstaPay']], pay.method || '', false, 'pm') +
      '<div id="pb" ' + (pay.method ? '' : 'hidden') + '><div class="plf-card"><p style="margin:0 0 8px">حوّل ' + DEPOSIT + ' جنيه على الرقم:</p><div style="display:flex;gap:10px;align-items:center"><b dir="ltr" style="font:900 1.3rem var(--font-en)">' + PAY_NO + '</b><button class="plf-btn ghost sm" id="cp">انسخ</button></div></div>' +
      '<div class="plf-f"><span>ارفع صورة الإيصال (screenshot)</span><input type="file" id="pf" accept="image/*"></div><label class="plf-f"><span>أو اكتب رقم التأكيد</span><input type="text" id="pc" dir="ltr" value="' + esc(pay.conf || '') + '"></label><div class="plf-err" id="pe"></div><div class="plf-row"><button class="plf-btn" id="ps">أرسل إثبات الدفع</button></div></div>') +
      '<div class="plf-row">' + (done ? '<button class="plf-btn" id="nx">كمّل</button>' : '<button class="plf-btn ghost" id="skip">هدفع بعدين، كمّل</button>') + '</div>';
    if (done) { $('#nx').addEventListener('click', function () { go('policies'); }); return; }
    single('pm', function (v) { pay.method = v; $('#pb').hidden = false; });
    $('#skip').addEventListener('click', function () { go('policies'); });
    $('#cp').addEventListener('click', function () { if (navigator.clipboard) navigator.clipboard.writeText(PAY_NO); this.textContent = 'اتنسخ ✓'; });
    $('#ps').addEventListener('click', function () {
      var ps = this, e = $('#pe'), f = $('#pf').files[0], c = $('#pc').value.trim(); e.textContent = '';
      if (window.THABIT_PL_CLOSED) { var cl = document.getElementById('pl-closed'); if (cl) { cl.hidden = false; cl.style.zIndex = 900; } return; }
      if (!f && !c) { e.textContent = 'ارفع صورة الإيصال أو اكتب رقم التأكيد.'; return; }
      if (c && c.length < 5) { e.textContent = 'رقم التأكيد قصير.'; return; }
      if (!canSave()) { go('me'); return; }
      ps.disabled = true; ps.textContent = 'جاري الإرسال…';
      (f ? uploadImg(f) : Promise.resolve(null)).catch(function (x) { if (c) return null; throw x; }).then(function (path) {
        return rpc('submit_placement', { p_name: D.name, p_phone: D.phone, p_method: pay.method, p_confirmation: c || null, p_proof_path: path || null, p_expectations: summaryText(), p_sid: sid() });
      }).then(function (id) { pay.conf = c; persist(); return sync().then(function () { return rpc('pl_link_request', { p_sid: sid(), p_request: id }); }).then(function () { return rpc('pl_status', { p_sid: sid() }); }).then(function (st) { S = st; go('policies'); }); })
        .catch(function () { e.textContent = 'حصلت مشكلة في الإرسال، جرّب تاني.'; ps.disabled = false; ps.textContent = 'أرسل إثبات الدفع'; });
    });
  };
  R.policies = function () {
    var pb = document.getElementById('pol-body'), html = pb ? pb.innerHTML.replace(/ id="[^"]*"/g, '') : '';
    inner.innerHTML = '<h2>السياسات والشروط</h2>' + tx('بينما نراجع بياناتك وننشئ حسابك، اطّلع على السياسات والشروط. لو عندك أي سؤال راسلنا.') +
      '<div class="plf-pol">' + html + '</div><p class="hint"><a href="assets/thabit-policies.pdf" target="_blank" rel="noopener" style="color:inherit;font-weight:800">نزّل نسخة PDF</a></p>' +
      '<label class="plf-ck"><input type="checkbox" id="ck"' + (D.polAck ? ' checked' : '') + '>قرأت السياسات والشروط وفهمتها</label>' + nextBtn('إنهاء', 'nx', !D.polAck);
    $('#ck').addEventListener('change', function () { D.polAck = this.checked; persist(); $('#nx').disabled = !this.checked; });
    $('#nx').addEventListener('click', function () { go('done'); });
  };
  R.done = function () {
    var P = plans();
    function draw() {
      var s = S || {}, paid = s.request_id;
      inner.innerHTML = '<h2>شكرًا لثقتك بينا يا ' + esc((D.name || '').split(' ')[0]) + '</h2>' + tx('سيتم التواصل معاك في أقرب وقت ممكن لإكمال باقي الإجراءات.') +
        '<div class="plf-steps3"><div class="plf-s3 ok"><i></i><div><b>إتمام صفحة التعريف بالبرنامج</b><small>تم ✓</small></div></div><div class="plf-s3"><i></i><div><b>تواصل المدرب معاك</b><small>خلال هذا الشهر' + (s.trainer ? ' — ' + esc(s.trainer) : '') + '</small></div></div><div class="plf-s3 dim"><i></i><div><b>أول جلسة</b><small>' + esc((D.start && D.start.txt) || 'بتتحدد مع المدرب') + '</small></div></div></div>' +
        '<div class="plf-sum">' + (P[D.plan] ? '<div><span>الباقة</span><b>' + esc(P[D.plan].name) + ' · ' + esc(P[D.plan].price) + ' جنيه/شهر</b></div>' : '') + (s.kind === 'wait' ? '<div><span>قائمة الانتظار</span><b>#' + esc(s.wait_no) + '</b></div>' : s.number ? '<div><span>رقمك في الباتش</span><b>#' + s.number + '</b></div>' : '') + (s.trainer ? '<div><span>المدرب</span><b>' + esc(s.trainer) + '</b></div>' : '') + '<div><span>الدفع</span><b>' + (paid ? 'قيد المراجعة' : 'لسه') + '</b></div></div>' +
        '<div class="plf-row col">' + (paid ? '' : '<button class="plf-btn" id="gp">أكمل الدفع</button>') + '<button class="plf-btn ghost" id="cpl">تعديل الباقة</button><a class="plf-btn wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + '">تواصل معانا على واتساب</a><button class="plf-btn ghost" id="cl">إغلاق</button></div><div id="pc"></div>';
      var g = $('#gp'); if (g) g.addEventListener('click', function () { go('pay'); });
      $('#cl').addEventListener('click', function () { close(); });
      $('#cpl').addEventListener('click', function () {
        $('#pc').innerHTML = [3, 4, 5].map(function (n) { return P[n] ? '<div class="plf-card"><b>' + esc(P[n].name) + '</b> · ' + n + ' أيام · ' + esc(P[n].price) + ' جنيه<div class="plf-row"><button class="plf-btn sm' + (+D.plan === n ? '' : ' ghost') + '" data-np="' + n + '">' + (+D.plan === n ? 'الحالية' : 'اختار دي') + '</button></div></div>' : ''; }).join('');
        bind('[data-np]', 'click', function (b) { D.plan = +b.dataset.np; D.days = D.plan; persist(); sync().then(draw); });
      });
    }
    draw();
  };

  /* build + hook */
  function build() {
    root = document.createElement('div'); root.id = 'plf'; root.className = 'plf';
    root.innerHTML = '<div class="plf-top"><span class="plf-ib" style="visibility:hidden"></span><div class="plf-ttl"></div><a class="plf-ib" href="landing.html" aria-label="الرئيسية" title="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10.5 9-7.5 9 7.5"/><path d="M5 9v11a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9"/></svg></a></div>' +
      '<div class="plf-main"><div class="plf-scroll"><div class="plf-in"></div></div><div class="plf-prog"><div class="plf-dots"><div class="plf-pl"></div><div class="plf-dl"></div></div></div></div><button type="button" class="plf-ib plf-back" aria-label="رجوع"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>';
    document.body.appendChild(root);
    scroller = $('.plf-scroll', root); inner = $('.plf-in', root);
    $('.plf-back', root).addEventListener('click', back);
    window.addEventListener('popstate', function () { if (root.classList.contains('on')) { if (H.length) { var p = H.pop(); go(p, true); } else { close(); cur = null; } } });
  }
  function init() {
    load(); build();
    var S_ = document.getElementById('pick-student'), T_ = document.getElementById('pick-trainer');
    if (S_) S_.addEventListener('click', function (e) { if (bypass) { bypass = false; return; } e.stopImmediatePropagation(); e.preventDefault(); cur = null; open('student'); }, true);
    if (T_) T_.addEventListener('click', function (e) { e.stopImmediatePropagation(); e.preventDefault(); cur = null; open('trainer_msg'); }, true);
    rpc('pl_status', { p_sid: sid() }).then(function (s) { if (s) { S = s; if (s.data && !D.name) { D = s.data; D.step = s.step || D.step; persist(); } } }).catch(function () {});
    /* the old wrap-up button ("continue on WhatsApp") now simply continues inside the wizard */
    var WB = document.getElementById('wa-btn');
    if (WB) { WB.addEventListener('click', function (e) { e.stopImmediatePropagation(); e.preventDefault(); if (!cur) cur = null; open('student'); }, true); var sp = WB.querySelector('span'); if (sp) sp.textContent = 'كمّل للخطوة الجاية'; }
    window.ThabitPlacementFlow = { open: open, close: close };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
