/* Thabit path: compass screen + one Level & Skills window. Load AFTER js/buttons/btn-compass.js */
(function () {
  'use strict';
  var DEF = {"version":1,"levels":[{"key":"wood","name":{"ar":"المستوى الخشبي","en":"Wooden Level"},"desc":{"ar":"الأساس: الحروف والأصوات، وتركيب الكلمة من أصواتها.","en":"Foundation: letters and sounds, and building a word from them."},"milestones":[{"id":"wood1","name":"أسماء الحروف","weight":10},{"id":"wood2","name":"حروف العلة","weight":20},{"id":"wood3","name":"الأصوات الساكنة والمقاطع","weight":30},{"id":"wood4","name":"Digraphs","weight":20},{"id":"wood5","name":"أنماط حروف العلة","weight":20}]},{"key":"bronze","name":{"ar":"المستوى البرونزي","en":"Bronze Level"},"desc":{"ar":"القراءة والكتابة: تقرا نص جديد بنطق مفهوم، وتكتب اللي بتسمعه.","en":"Reading and writing: read a new text clearly and write what you hear."},"milestones":[{"id":"bronze1","name":"القراءة التوقيفية","weight":20},{"id":"bronze2","name":"الجمل القصيرة","weight":15},{"id":"bronze3","name":"القطع","weight":20},{"id":"bronze4","name":"الكتابة والتهجي","weight":20},{"id":"bronze5","name":"الإملاء","weight":20},{"id":"bronze6","name":"القاموس الشخصي","weight":5}]},{"key":"gold","name":{"ar":"المستوى الذهبي","en":"Gold Level"},"desc":{"ar":"رصف الجمل: تكوّن جملتك بنفسك وتسأل وتنفي وتحكي.","en":"Sentence building: make your own sentences, ask, deny and tell."},"milestones":[{"id":"gold1","name":"خريطة اللغة والضماير","weight":15},{"id":"gold2","name":"جملة الوصف (be)","weight":15},{"id":"gold3","name":"جملة الفعل","weight":10},{"id":"gold4","name":"أول جملة كاملة","weight":15},{"id":"gold5","name":"النفي والسؤال","weight":15},{"id":"gold6","name":"الماضي والمستقبل","weight":20},{"id":"gold7","name":"حروف الجر والربط","weight":10}]},{"key":"diamond","name":{"ar":"المستوى الألماسي","en":"Diamond Level"},"desc":{"ar":"الكلمات والمحادثة: تتكلم في مواضيع حياتك وترد في المواقف.","en":"Vocabulary and conversation: talk about your life and respond in real situations."},"milestones":[{"id":"diamond1","name":"الأفعال","weight":25},{"id":"diamond2","name":"الأسماء","weight":20},{"id":"diamond3","name":"الصفات","weight":10},{"id":"diamond4","name":"أدوات الحياة اليومية","weight":10},{"id":"diamond5","name":"المواضيع","weight":15},{"id":"diamond6","name":"المحادثة","weight":20}]},{"key":"legend","name":{"ar":"مستوى الأسطورة","en":"Legend Level"},"desc":{"ar":"أداء الصوت: النبرة والمشاعر وتقمص الشخصية.","en":"Voice acting: tone, emotions and becoming a character."},"milestones":[{"id":"legend1","name":"أدوات الصوت","weight":20},{"id":"legend2","name":"المشاعر الأساسية","weight":25},{"id":"legend3","name":"طبقات المشاعر","weight":15},{"id":"legend4","name":"التقمص","weight":25},{"id":"legend5","name":"مشهد من تأليفك","weight":15}]}],"system":[{"title":"الفكرة","body":"المستوى = موقع الطالب في المنهج (خلّص إيه)، مش تقييم قدرته. النسبة والانتقال بقرار المدرب. مفيش نقاط ولا معادلات. الالتزام (حضور ومهام) بيتسجل في الملف لوحده."},{"title":"المسارات","body":"الكامل (الأساسي). جمل عملية: الخشبي والبرونزي إجباري وينتهي في الذهبي، بإقرار من الطالب. المتخصص: اختياري بعد الأسطورة."},{"title":"تعريف المحترف","body":"يرد في أي موقف، بأكتر من أسلوب يناسب اللي قدامه، من غير ما يقف، بنطق سليم، وفاهم اللغة بتتكون إزاي."},{"title":"الأسبوع والشهر","body":"3 أيام أساسية ويومين ورشة ويومين أجازة. آخر أسبوع في الشهر 3 أيام: مراجعة، اختبار مفاجئ، تسجيل."},{"title":"المراجعة","body":"آخر الحصة، الحصة الجاية، بعد 3 أيام، أسبوع، 3 أسابيع، شهرين. المَعلَم: خلصت مبدئيًا ثم ثبتت. الطالب مبيعرفش ميعاد المراجعة."},{"title":"السماع","body":"مقطع 30–90 ثانية، مهمة واحدة معروفة قبلها، 3 مشاهدات: يتفرج، يحل، يردد."},{"title":"خطوط مستمرة","body":"خط اليد، غرفة المماراة، الدندنة، القاموس الشخصي والعنقدة، المراجعة المتأخرة، جمل النجاة، تسجيل شهري."},{"title":"قواعد المدرب","body":"ممنوع الضرب والتهديد والإهانة مع أي طالب، ولأي سبب. ولي الأمر على علم في حالة الأطفال. المحتوى مناسب للسن. من غير تحميل زيادة."}]};
  var COL = { wood: '#a9753f', bronze: '#cd7f32', gold: '#f7c948', diamond: '#5fd4f0', legend: '#a78bfa' };
  var SK = { creative: ['الملَكة الإبداعية', 'Creative flair'], rasf: ['القدرة على الرصف', 'Sentence building'], tone: ['القدرة على التلاعب بالنبرة', 'Tone control'] };
  var data = null, ctx = null;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) { e.textContent = text; e.dir = 'auto'; } return e; }
  function root() { var h = document.getElementById('thApp'); return h && h.shadowRoot; }
  function isAr() { var r = root(), w = r && r.getElementById('W'); return !!w && w.dir === 'rtl'; }
  function T(a, e) { return isAr() ? a : e; }
  function day(s) { var d = s ? new Date(s + 'T12:00:00') : new Date(); return d.toLocaleDateString(isAr() ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function levels() { return (data && data.levels && data.levels.length ? data.levels : DEF.levels); }
  /* Until the database part is applied, fall back to the level already on the profile (Wood by default) */
  function fallback() { var p = window.thProfile || {}; return { level: p.level || null, percent: null, since: null, history: [], current: [], skills: p.skills || {} }; }
  function load() {
    var f = window.thPath ? window.thPath() : Promise.reject();
    return f.then(function (r) { if (!r) throw 0; var p = window.thProfile || {}; if (p.level) r.level = p.level; if (p.skills && typeof p.skills === 'object') r.skills = p.skills; if (!r.level) throw 0; data = r; return r; }).catch(function () { data = fallback(); return data; });
  }
  function css() {
    var r = root(); if (!r || r.getElementById('thPathCss')) return;
    var s = el('style'); s.id = 'thPathCss';
    s.textContent = [
      '.tp{position:relative;min-height:100%;background:#000;color:#ece8df;padding:26px 14px 48px;box-sizing:border-box;direction:ltr;font-family:Cairo,Inter,sans-serif}',
      '.tp-i{position:absolute;top:14px;right:14px;width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.07);color:#ece8df;font:800 15px Inter,sans-serif;cursor:pointer}',
      '.tp-hero{text-align:center;margin:6px 0 30px}.tp-hero h2{margin:14px 0 2px;font-size:1.25rem}.tp-hero p{margin:0;font-size:.82rem;opacity:.65}',
      '.tp-ring{width:128px;height:128px;margin:0 auto;border-radius:50%;display:grid;place-items:center;position:relative;background:conic-gradient(var(--c) calc(var(--p)*1%),rgba(255,255,255,.1) 0);box-shadow:0 0 44px -8px var(--c)}',
      '.tp-ring:before{content:"";position:absolute;inset:9px;border-radius:50%;background:#000}.tp-ring b{position:relative;font:800 1.7rem Inter,sans-serif}',
      '.tp-l{max-width:520px;margin:0 auto}',
      '.tp-row{display:grid;grid-template-columns:78px 30px 1fr;column-gap:10px}',
      '.tp-date{font-size:.68rem;line-height:1.5;opacity:.55;text-align:right;padding-top:3px}',
      '.tp-line{position:relative;display:flex;justify-content:center;align-items:flex-start}',
      '.tp-line:before{content:"";position:absolute;top:0;bottom:0;width:3px;border-radius:3px;background:var(--c);opacity:.55}',
      '.tp-row:first-child .tp-line:before{top:10px}',
      '.tp-dot{position:relative;width:22px;height:22px;margin-top:2px;border-radius:50%;background:var(--c);display:grid;place-items:center;color:#000;font:900 12px Inter,sans-serif;box-sizing:border-box}',
      '.tp-now .tp-line:before{background:linear-gradient(var(--c) 0 50%,rgba(255,255,255,.14) 50%);opacity:1}',
      '.tp-now.has-st .tp-line:before{background:var(--c);opacity:.55}',
      '.tp-now .tp-dot{width:26px;height:26px;margin-top:0;border:5px solid #000;outline:2px solid var(--c);animation:tpPulse 2s ease-out infinite}',
      '@keyframes tpPulse{0%{box-shadow:0 0 0 0 var(--c)}100%{box-shadow:0 0 0 14px transparent}}',
      '@media(prefers-reduced-motion:reduce){.tp-now .tp-dot{animation:none}}',
      '.tp-st .tp-dot{width:14px;height:14px;margin-top:5px;font-size:9px}.tp-st.is-doing .tp-dot{background:#000;border:3px solid var(--c)}.tp-st.is-gone .tp-dot{background:#000;border:2px dashed #e8c88a}',
      '.tp-st .tp-body{padding-bottom:16px}.tp-st b{font-size:.84rem!important;font-weight:700}',
      '.tp-body{padding-bottom:24px;text-align:start;min-width:0}.tp-body b{display:block;font-size:.95rem}.tp-sub{display:block;font-size:.75rem;opacity:.6;margin-top:1px}.tp-past b{opacity:.75}',
      '.tp-here{display:block;width:fit-content;font-style:normal;font-size:.68rem;font-weight:800;padding:1px 10px;margin:3px 0 2px;border-radius:99px;background:var(--c);color:#000}',
      '.tp-here[dir]:dir(rtl){margin-left:auto}',
      '.tp-bar{height:6px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:10px}.tp-bar i{display:block;height:100%;border-radius:9px;background:var(--c)}',
      '.tp-note{display:block;font-size:.73rem;color:#e8c88a;margin-top:2px}',
      '.tp-gone{padding:8px 10px;border:1px dashed rgba(232,200,138,.6);border-radius:12px;font-size:.76rem;color:#e8c88a}.tp-gone span{display:block;line-height:1.7}',
      '.tp-fut .tp-line:before{background:repeating-linear-gradient(rgba(255,255,255,.22) 0 5px,transparent 5px 11px);opacity:1;-webkit-mask:linear-gradient(#000,transparent);mask:linear-gradient(#000,transparent)}',
      '.tp-fut .tp-dot{background:#8a8a8a;filter:blur(4px);opacity:.55}.tp-fog{filter:blur(5px);opacity:.3}.tp-fog i{display:block;height:11px;width:62%;margin:4px 0 9px;border-radius:6px;background:#aaa}.tp-fog i+i{width:40%}',
      '.tp-box{margin-top:14px;padding:14px 16px;border-radius:18px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);text-align:start}.tp-box small{display:block;font-size:.7rem;opacity:.55}.tp-box b{font-size:.9rem}.tp-box p{margin:2px 0 0;font-size:.85rem;line-height:1.8;white-space:pre-wrap}',
      '.tp-tip{margin-top:6px;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.06);font-size:.76rem;line-height:1.8}.tp-tip span{display:block}',
      '.tp-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}.tp-stats .tp-box{text-align:center;padding:10px}.tp-stats b{display:block;font:800 1.25rem Inter,sans-serif}',
      '.tp-seg{display:flex;gap:6px;margin-top:8px}.tp-seg i{flex:1;height:5px;border-radius:5px;background:rgba(255,255,255,.12)}.tp-seg i.on{background:var(--c)}',
      '.tp-ov{position:fixed;inset:0;z-index:600;display:flex;align-items:safe center;justify-content:center;gap:14px;flex-wrap:wrap;padding:20px;overflow:auto;background:rgba(6,8,14,.82)}',
      '.tp-card{width:min(360px,100%);max-height:calc(100dvh - 40px);overflow:auto;box-sizing:border-box;padding:22px 18px;border-radius:24px;background:#14161d;color:#ece8df;border:1px solid rgba(255,255,255,.14);font-family:Cairo,Inter,sans-serif}',
      '.tp-card h3{margin:0 0 12px;text-align:center}',
      '.tp-it{display:flex;gap:10px;padding:10px;border-radius:14px;border:1px solid transparent}.tp-it.on{border-color:var(--c);background:rgba(255,255,255,.05)}',
      '.tp-it>i{flex:0 0 12px;height:12px;margin-top:6px;border-radius:50%;background:var(--c)}.tp-it span{display:block;font-size:.8rem;opacity:.72;line-height:1.7}',
      '.tp-line:before{background:#fff!important;opacity:.85!important}.tp-dot{background:#fff!important;color:#000!important}.tp-now .tp-dot{outline-color:#fff!important}.tp-st.is-doing .tp-dot,.tp-st.is-gone .tp-dot{background:#000!important;border-color:#fff!important}.tp-fut .tp-line:before{opacity:.3!important}',
      '.tp-it.has-ic>i{flex:0 0 30px!important;width:30px!important;height:30px!important;margin-top:0!important;background:none!important;box-shadow:none!important;display:grid;place-items:center;flex:none}.tp-it.has-ic>i svg{width:30px;height:30px}',
      '.tp-x{display:block;margin:12px auto 0;padding:6px 22px;border-radius:99px;border:1px solid rgba(255,255,255,.2);background:none;color:inherit;cursor:pointer}'
    ].join('');
    r.appendChild(s);
  }
  function item(color, title, sub, on) {
    var it = el('div', 'tp-it' + (on ? ' on' : '')); it.style.setProperty('--c', color); it.appendChild(el('i'));
    var d = el('div'); d.appendChild(el('b', '', title)); if (sub) d.appendChild(el('span', '', sub)); it.appendChild(d); return it;
  }
  function openInfo() {
    css(); load().then(function () {
      var r = root(), W = r && r.getElementById('W'); if (!W || r.querySelector('.tp-ov')) return;
      var lang = isAr() ? 'ar' : 'en', ov = el('div', 'tp-ov'); ov.dir = isAr() ? 'rtl' : 'ltr';
      function close() { ov.remove(); document.removeEventListener('keydown', esc); }
      function esc(e) { if (e.key === 'Escape') close(); }
      function card(title) { var c = el('div', 'tp-card'); c.appendChild(el('h3', '', title)); ov.appendChild(c); return c; }
      var a = card(T('المستويات', 'Levels'));
      var IC = window.thLvIcon || [], KEYS = ['wood', 'bronze', 'gold', 'diamond'];
      levels().forEach(function (l) { var on = l.key === data.level, it = item(COL[l.key] || '#999', l.name[lang] + (on ? T(' · إنت هنا', ' · you are here') : ''), l.desc[lang], on), ic = IC[KEYS.indexOf(l.key)]; if (ic) { it.classList.add('has-ic'); it.firstChild.innerHTML = ic; } a.appendChild(it); });
      var note = (window.thProfile || {}).level_note; if (note) a.appendChild(el('p', 'tp-sub', note));
      var sk = (window.thProfile || {}).skills || data.skills || {}, have = Object.keys(SK).filter(function (k) { return Object.prototype.hasOwnProperty.call(sk, k); }), b = a;
      if (have.length) { b = card(T('المهارات', 'Skills')); have.forEach(function (k) { b.appendChild(item('#a78bfa', SK[k][isAr() ? 0 : 1], sk[k])); }); }
      var x = el('button', 'tp-x', T('إغلاق', 'Close')); x.type = 'button'; x.onclick = close; b.appendChild(x);
      ov.onclick = function (e) { if (e.target === ov) close(); }; document.addEventListener('keydown', esc); W.appendChild(ov);
    });
  }
  function row(cls, date, color, mark) {
    var w = el('div', 'tp-row ' + cls); w.style.setProperty('--c', color); w.appendChild(el('div', 'tp-date', date));
    var ln = el('div', 'tp-line'); ln.appendChild(el('span', 'tp-dot', mark || '')); w.appendChild(ln);
    var body = el('div', 'tp-body'); w.appendChild(body); return { w: w, body: body };
  }
  function day0() { return new Date().toLocaleDateString('en-CA'); }
  function ring(pc) {
    var r = el('div', 'tp-ring'); r.style.setProperty('--p', pc == null ? 0 : pc);
    r.appendChild(el('b', '', pc == null ? '•' : pc + '%')); return r;
  }
  var PACE = { slow: ['محتاجين نزوّد الخطوة شوية', 'Let’s pick up the pace', 1], steady: ['ماشي بمعدل كويس', 'You are on a good pace', 2], fast: ['ماشي بسرعة حلوة', 'You are moving fast', 3] };
  function draw(box) {
    if (!data.level) { box.textContent = ''; var em = el('div', 'tp-hero'); em.style.paddingTop = '30vh'; em.appendChild(el('p', '', T('لسه المدرب ماحددش مستواك.', 'Your trainer has not set your level yet.'))); box.appendChild(em); return; }
    var lang = isAr() ? 'ar' : 'en', all = levels(), at = Math.max(0, all.map(function (l) { return l.key; }).indexOf(data.level)), cur = all[at], color = COL[cur.key];
    var pc = data.percent == null ? null : Math.max(0, Math.min(100, Math.round(data.percent)));
    box.textContent = ''; box.style.setProperty('--c', color);
    var q = el('button', 'tp-i', '!'); q.type = 'button'; q.title = T('المستويات', 'Levels'); q.onclick = openInfo; box.appendChild(q);
    /* where you are, at a glance */
    var hero = el('div', 'tp-hero'); hero.appendChild(ring(pc)); hero.appendChild(el('h2', '', cur.name[lang]));
    if (pc != null) hero.appendChild(el('p', '', pc >= 100 ? T('خلّصت المستوى ده 🎉', 'Level complete 🎉') : T('فاضلك ' + (100 - pc) + '% وتخلّص المستوى ده', (100 - pc) + '% left to finish this level')));
    box.appendChild(hero);
    var list = el('div', 'tp-l'); box.appendChild(list);
    /* past: dates and duration appear only if the admin tool recorded them */
    all.slice(0, at).forEach(function (l) {
      var h = (data.history || []).filter(function (x) { return x.level === l.key; }).pop() || {};
      var r = row('tp-past', h.to ? day(h.to) : '', COL[l.key], '✓'), t = T('خلّصته', 'Completed');
      if (h.from && h.to) { var n = Math.max(1, Math.round((new Date(h.to) - new Date(h.from)) / 864e5)); t += T(' في ' + n + ' يوم', ' in ' + n + ' days'); }
      r.body.appendChild(el('b', '', l.name[lang])); r.body.appendChild(el('span', 'tp-sub', t)); list.appendChild(r.w);
    });
    var now = row('tp-now' + ((data.current || []).length ? ' has-st' : ''), day(), color);
    now.body.appendChild(el('b', '', cur.name[lang])); now.body.appendChild(el('em', 'tp-here', T('إنت هنا', 'You are here')));
    if (data.since) now.body.appendChild(el('span', 'tp-sub', T('بدأته ', 'Started ') + day(data.since)));
    if (pc != null) { var bar = el('div', 'tp-bar'), fill = el('i'); fill.style.width = pc + '%'; bar.appendChild(fill); now.body.appendChild(bar); }
    list.appendChild(now.w);
    /* stations inside the current level: only what was started or finished */
    (data.current || []).forEach(function (m) {
      var st = row('tp-st ' + (m.removed ? 'is-gone' : m.state === 'done' ? 'is-done' : 'is-doing'), '', color, !m.removed && m.state === 'done' ? '✓' : '');
      if (m.removed) {
        var g = el('div', 'tp-gone'); g.appendChild(el('span', '', m.name));
        g.appendChild(el('span', '', T('الحاجة اللي كنت فيها دي للأسف اتشالت أو اتجددت. ', 'What you were on here was removed or renewed. ') + (m.to ? T('هتلاقيها في: ', 'You will find it in: ') + m.to : T('اسأل مدربك هتلاقيها فين.', 'Ask your trainer where to find it.'))));
        st.body.appendChild(g);
      } else {
        st.body.appendChild(el('b', '', m.name)); st.body.appendChild(el('span', 'tp-sub', m.state === 'done' ? T('ثبتت', 'Mastered') : T('شغالين عليها دلوقتي', 'Working on it now')));
        if (m.tip && m.state !== 'done') { var tb = el('div', 'tp-tip'); tb.appendChild(el('span', '', '💡 ' + m.tip)); st.body.appendChild(tb); }
        if (m.renamed_from) st.body.appendChild(el('span', 'tp-note', T('جددنا اسمها، كانت: ', 'Renewed, was: ') + m.renamed_from));
        if (m.position) st.body.appendChild(el('span', 'tp-note', T('جددنا الترتيب: بقت رقم ' + m.position + ' في المستوى', 'New order: now number ' + m.position + ' in this level')));
      }
      list.appendChild(st.w);
    });
    /* the road goes on, but what is ahead stays hidden */
    if (at < all.length - 1 || pc !== 100) {
      var f = row('tp-fut', '', '#777'), fog = el('div', 'tp-fog'); fog.setAttribute('aria-hidden', 'true'); fog.appendChild(el('i')); fog.appendChild(el('i'));
      f.body.appendChild(fog); f.body.appendChild(el('span', 'tp-sub', T('اللي جاي هيظهر وإنت ماشي', 'What’s next appears as you go'))); list.appendChild(f.w);
    }
    /* quick numbers, only from what is really recorded */
    var live = (data.current || []).filter(function (m) { return !m.removed; }), done = live.filter(function (m) { return m.state === 'done'; }).length, stats = [];
    if (data.since) stats.push([Math.max(0, Math.round((new Date(day0() + 'T12:00:00') - new Date(data.since + 'T12:00:00')) / 864e5)), T('يوم من ساعة ما بدأت المستوى', 'days since you started this level')]);
    if (live.length) { stats.push([done, T('محطات ثبتت', 'stations mastered')]); stats.push([live.length - done, T('شغالين عليها', 'in progress')]); }
    if (stats.length) { var sg = el('div', 'tp-stats'); stats.forEach(function (s) { var c = el('div', 'tp-box'); c.appendChild(el('b', '', String(s[0]))); c.appendChild(el('small', '', s[1])); sg.appendChild(c); }); list.appendChild(sg); }
    /* extra cards: shown only when the trainer filled them in */
    var p = PACE[data.pace];
    if (p) { var c1 = el('div', 'tp-box'); c1.appendChild(el('small', '', T('وتيرتك', 'Your pace'))); c1.appendChild(el('b', '', p[isAr() ? 0 : 1])); var seg = el('div', 'tp-seg'); [1, 2, 3].forEach(function (i) { seg.appendChild(el('i', i <= p[2] ? 'on' : '')); }); c1.appendChild(seg); list.appendChild(c1); }
    if (data.tip) { var c2 = el('div', 'tp-box'); c2.appendChild(el('small', '', T('نصيحة مدربك', 'From your trainer'))); c2.appendChild(el('p', '', data.tip)); list.appendChild(c2); }
  }
  var timer = null;
  function render(b) {
    css(); b.textContent = ''; b.classList.add('full');
    var box = el('div', 'tp'); b.appendChild(box);
    load().then(function () { if (box.isConnected) draw(box); });
    clearInterval(timer); timer = setInterval(function () { if (!box.isConnected) return clearInterval(timer); load().then(function () { if (box.isConnected) draw(box); }); }, 60000);
  }
  var reg = window.ThabitBtn = window.ThabitBtn || {}, orig = reg.compass;
  reg.compass = function (c) {
    ctx = c; var m = (orig && orig(c)) || {};
    delete m.page; m.render = render; m.full = function () { return true; }; m.stop = function () { clearInterval(timer); };
    return m;
  };
  window.ThabitPath = { openInfo: openInfo };
})();
