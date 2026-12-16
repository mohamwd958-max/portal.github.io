/* =====================================================================
   SHARED SCREEN: lists-core.js
   الكود المشترك للحاويات الصغيرة (كروت فيها كبسولات + نافذة بتفتح المحتوى كله + زرار النطق الأخضر + مشغّل النطق).
   اتنقل من العلامات الحيوية (btn-dash.js) ومابقاش موجود هناك.

   بيستخدمه:  الموارد (الملاحظات + النصوص TEFL + الخربشات)   و   قاموسك (الكلمات والأصوات)
   الاستخدام:  var s = ThabitLists.screen(ctx, ['tefl', 'notes', 'scratch']);   // s = { render, stop, full }
   حاوية جديدة:  ThabitLists.add({ key, title:{en,ar}, col:'اسم العمود في trainee_dashboard' })   (أو list/preview/body زي res-scratch.js)

   لازم يتحمّل قبل btn-res-content.js و btn-ydict-content.js و res-scratch.js.
   بيقرا من نفس التوكن اللي home.html بيستخدمه: thabit_trainee_token
   ===================================================================== */
(function () {
  const SB = "https://vkfexceitwjmxncwceqb.supabase.co";
  const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI";
  const TOKEN_KEY = 'thabit_trainee_token';

  /* the same cleaning the table's word_key uses; shared by the pronouncer and by the words_table index */
  const wpClean = v => !v ? '' : String(v).toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?'"“”‘’]/g, '').replace(/\s+/g, ' ').trim();
  const wpCache = {};

  /* ---- words_table: single words / phrases typed by hand, each with a recording (looked up by their text) ----
     We load them once (cached 30 s) so the text can be scanned: only the words that exist here get tapped. */
  const WI = { ix: null, at: 0, p: null };
  function wiLoad() {
    if (WI.p) return WI.p;
    return (WI.p = (async () => {
      const map = new Map(), first = new Set(); let max = 1, off = 0;
      for (let pg = 0; pg < 80; pg++) {
        const r = await fetch(SB + '/rest/v1/words_table?select=word,audio_url&audio_url=not.is.null&order=word.asc&limit=1000&offset=' + off, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const rows = await r.json(); if (!Array.isArray(rows) || !rows.length) break;
        rows.forEach(x => {
          const k = wpClean(x.word); if (!k || !x.audio_url || map.has(k)) return;
          map.set(k, { word: String(x.word), url: x.audio_url }); wpCache[k] = x.audio_url;
          const p = k.split(' '); first.add(p[0]); if (p.length > max) max = p.length;
        });
        off += rows.length;
      }
      WI.ix = { map: map, first: first, max: max }; WI.at = Date.now(); return WI.ix;
    })().finally(() => { WI.p = null; }));
  }
  function wiGet() {
    if (WI.ix && Date.now() - WI.at > 30000 && !WI.p) wiLoad().catch(() => { });
    return WI.ix ? Promise.resolve(WI.ix) : wiLoad();
  }

  /* ---- voice notes of THIS trainee (table voice_notes) ----
     one row = one picked area of text with a recording:  trainee_id | scope ('<date>|<key>', e.g. '2026-11-23|tefl') | word (the picked text) | occ | start_idx | audio_url
     The container opens an entry of scope '<date>|<key>' -> we take that trainee's rows for that scope and mark exactly those areas (a word, a sentence or the whole passage). */
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const REC = { tid: null, by: null, at: 0, p: null };
  function recTid(prof) {
    let c = {}; try { c = JSON.parse(localStorage.getItem('currentTrainee') || '{}') || {}; } catch (e) { }
    prof = prof || {};
    return [prof.trainee_id, prof.id, c.trainee_id, c.id].map(x => String(x || '')).find(x => UUID.test(x)) || null;
  }
  function recLoad(tid) {
    if (REC.p && REC.tid === tid) return REC.p;
    REC.tid = tid;
    return (REC.p = (async () => {
      const by = new Map();
      /* only the student's own voice notes, through his token (the table itself is closed to the public) */
      const r = await fetch(SB + '/rest/v1/rpc/trainee_voice_notes', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: (((window.__thHash || location.hash || '').match(/vt=([A-Za-z0-9]+)/) || [])[1] || (() => { try { return localStorage.getItem('thabit_trainee_token'); } catch (e) { return null; } })()) }) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const rows = await r.json();
      (Array.isArray(rows) ? rows : []).filter(x => !x.lost_from).forEach(x => { const k = String(x.scope || ''); if (!by.has(k)) by.set(k, []); by.get(k).push(x); });
      REC.by = by; REC.at = Date.now(); return by;
    })().finally(() => { REC.p = null; }));
  }
  /* cached; a newer copy is fetched quietly when the cached one is older than 30 s (it shows on the next open) */
  function recGet(tid) {
    if (REC.by && REC.tid === tid) { if (Date.now() - REC.at > 30000 && !REC.p) recLoad(tid).catch(() => { }); return Promise.resolve(REC.by); }
    REC.by = null; return recLoad(tid);
  }
  const T = {
    en: { none: 'No data yet', ear: 'Pronunciation', loading: 'Loading…', login: 'Please log in again.', fail: 'Could not load your data. Try again.', wmiss: 'No recording for this word yet', wfail: 'Could not load the recording', qPlus: 'Add words or sentences', qToday: 'Today:', qSess: 'Your session today should be number', qNoSess: "I couldn't determine today's session number. Add it by hand.", qLast: 'Your last session was number', qNum: 'Session number', qTip: 'It is best to put each sentence on its own, so reviewing and studying it is easier.', qAr: 'Arabic', qEn: 'English', qAdd: 'Add another', qRm: 'Remove', qSave: 'Save', qCancel: 'Cancel', qDone: 'Done', qSure: 'Are you sure this is everything for this session?', qYes: 'Yes, save it', qBack: 'Go back', qSaved: 'Saved', qFail: 'Could not save. Try again.' },
    ar: { none: 'لا توجد بيانات بعد', ear: 'النطق', loading: 'جاري التحميل…', login: 'سجّل دخول من جديد.', fail: 'تعذر تحميل بياناتك، حاول تاني.', wmiss: 'لا يوجد تسجيل لهذه الكلمة بعد', wfail: 'تعذر تحميل التسجيل', qPlus: 'إضافة كلمات أو جمل', qToday: 'اليوم:', qSess: 'جلستك اليوم المفروض تكون جلسة رقم', qNoSess: 'لم أستطع تحديد رقم جلسة اليوم، أضفه يدويًا.', qLast: 'آخر جلسة لك كانت رقم', qNum: 'رقم الجلسة', qTip: 'يُفضَّل أن تضع كل جملة على حدة حتى تكون مراجعتك ومذاكرتك لها أسهل.', qAr: 'عربي', qEn: 'English', qAdd: 'إضافة أخرى', qRm: 'حذف', qSave: 'حفظ', qCancel: 'إلغاء', qDone: 'تم', qSure: 'هل أنت متأكد أن هذا كل شيء لهذه الجلسة؟', qYes: 'نعم، احفظها', qBack: 'رجوع', qSaved: 'تم الحفظ', qFail: 'تعذّر الحفظ، حاول مرة أخرى.' }
  };
  const REG = {
    notes: { key: 'notes', col: 'notes', title: { en: 'Notes', ar: 'ملاحظات' } },
    tefl: { key: 'tefl', col: 'tefl', title: { en: 'Passages', ar: 'النصوص' } },
    qol: { key: 'qol', col: 'qol', title: { en: 'Words and sounds', ar: 'الكلمات والأصوات' } }
  };
  window.ThabitLists = {
    add: function (def) { if (def && def.key) REG[def.key] = def; },
    screen: function (ctx, keys) {
    const lg = () => (ctx.lang() === 'ar' ? 'ar' : 'en');
    const tt = () => T[lg()];
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let D = null, wrap = null, root = null, mo = null, lastLang = null, loadId = 0, onResize = null, onVR = null, cmTk = 0;
    const LISTS = {}, EXTRA = {}, SEEN = new Set(); let OWN = [], TAB = null; window.__thLists = LISTS;
    const todayC = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
    const isFresh = d => { const l = entries(d); return d.fresh ? !!d.fresh(l, todayC()) : !!(l[0] && String(l[0].date) === todayC()); };   /* something sent today */
    window.__thWiReset = function () { WI.ix = null; WI.at = 0; WI.p = null; };
    const WP = { urls: [], i: 0, a: null, word: '', tk: 0, rate: 1 };
    const tok = () => { try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; } };
    const rpc = (fn, body) => fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    const defs = () => keys.map(k => REG[k]).filter(Boolean);
    const ttl = d => (d.title && (d.title[lg()] || d.title.en)) || d.key;

    const EAR_DEF = { qol: 1, tefl: 0, notes: 0 };
    const earOn = k => true; /* pronunciation is always on */
    const earSet = (k, v) => { let s = {}; try { s = JSON.parse(localStorage.getItem('thabit_ear') || '{}') || {}; } catch (e) { } s[k] = v ? 1 : 0; try { localStorage.setItem('thabit_ear', JSON.stringify(s)); } catch (e) { } };
    const plain = s => window.ThabitRich && ThabitRich.strip ? ThabitRich.strip(s) : String(s == null ? '' : s);
    const inl = s => window.ThabitRich && ThabitRich.inline ? ThabitRich.inline(esc(s)) : esc(s);
    const LNK = /\[([^\]\n]{1,200})\]\((https?:\/\/[^\s)]{3,2000})\)/g;
    /* ear on: ONLY the areas that have a voice note become tappable (see place() + mark() below). The old "every word is tappable" wrapping is gone: it made all the text blue. */
    const wordify = h => h;
    function escv(s, ear) {
      s = String(s == null ? '' : s); let out = '', last = 0, m; LNK.lastIndex = 0;
      const f = x => { const h = inl(x).replace(/(<[^>]+>)|\s*\|\s*/g, (mm, tag) => tag ? tag : '<i class="vb"></i>'); return ear ? wordify(h) : h; };
      while ((m = LNK.exec(s))) { out += f(s.slice(last, m.index)) + '<a class="alk" href="' + esc(m[2]) + '" target="_blank" rel="noopener noreferrer">' + esc(m[1]) + '</a>'; last = m.index + m[0].length; }
      return out + f(s.slice(last));
    }
    function rich(txt, ear) {
      return String(txt || '').trim().split(/\n\s*\n/).filter(b => b.trim()).map(b => {
        const ls = b.split('\n').map(l => l.trimEnd()).filter(l => l.trim()), NUM = /^\s*(\d+|[a-zA-Z])[.)]\s+/, BUL = /^\s*[-•*]\s+/;
        if (ls.every(l => NUM.test(l))) return '<ol class="rl" dir="auto"' + (/^\s*[a-zA-Z][.)]/.test(ls[0]) ? ' type="a"' : '') + '>' + ls.map(l => '<li>' + escv(l.replace(NUM, ''), ear) + '</li>').join('') + '</ol>';
        if (ls.every(l => BUL.test(l))) return '<ul class="rl" dir="auto">' + ls.map(l => '<li>' + escv(l.replace(BUL, ''), ear) + '</li>').join('') + '</ul>';
        return '<p class="rp" dir="auto">' + ls.map(l => escv(l, ear)).join('<br>') + '</p>';
      }).join('');
    }
    /* ---- find each recorded area inside an entry's text and wrap it (one area = ONE tappable piece, even if it spans lines or several words) ----
       1) place(): the area is found where start_idx says (checked against the word); if the text no longer matches there, the occ-th occurrence of the word is used; if neither is found the row is skipped.
          Private marker characters are put around each area in the raw text, so the normal rich() formatting (paragraphs, lists, links, bars) still runs.
       2) mark(): the markers become <span class="vx" data-url=...>; when an area crosses a tag (new line, list item...) the span is closed and re-opened so the HTML stays valid. */
    const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    function place(raw, rows) {
      const hit = [];
      rows.forEach(r => {
        const w = String(r.word == null ? '' : r.word); if (!w.trim() || !r.audio_url) return;
        const pat = w.trim().split(/\s+/).map(reEsc).join('\\s+'), lead = w.length - w.replace(/^\s+/, '').length;
        const si = parseInt(r.start_idx, 10), occ = Math.max(0, parseInt(r.occ, 10) || 0);
        let s = -1, e = -1, m;
        [si, si + lead].forEach(p => { if (s < 0 && isFinite(p) && p >= 0 && p < raw.length && (m = new RegExp('^(?:' + pat + ')').exec(raw.slice(p)))) { s = p; e = p + m[0].length; } });
        if (s < 0) { const g = new RegExp(pat, 'g'); let n = 0; while ((m = g.exec(raw))) { if (n++ === occ) { s = m.index; e = s + m[0].length; break; } if (!m[0].length) g.lastIndex++; } }
        if (s >= 0) hit.push({ s: s, e: e, r: r });
      });
      hit.sort((a, b) => (b.e - b.s) - (a.e - a.s));   /* overlapping areas: the longer one wins */
      const ok = []; hit.forEach(h => { if (!ok.some(o => h.s < o.e && o.s < h.e)) ok.push(h); });
      ok.sort((a, b) => a.s - b.s);
      let out = '', last = 0; const recs = [];
      ok.forEach(h => { out += raw.slice(last, h.s) + '' + recs.length + '' + raw.slice(h.s, h.e) + ''; last = h.e; recs.push(h.r); });
      return { text: out + raw.slice(last), recs: recs };
    }
    function mark(h, recs) {
      let out = '', cur = null, op = false;
      h.split(/(<[^>]+>|\d+|)/).forEach(p => {
        if (!p) return;
        let m;
        if ((m = /^(\d+)$/.exec(p))) { cur = recs[+m[1]]; return; }
        if (p === '') { if (op) { out += '</span>'; op = false; } cur = null; return; }
        if (/^<[^>]+>$/.test(p)) { if (op) { out += '</span>'; op = false; } out += p; return; }
        if (cur && !op) { out += '<span class="vx" role="button" tabindex="0" data-word="' + esc(cur.word) + '" data-url="' + esc(cur.audio_url) + '">'; op = true; }
        out += p;
      });
      return out + (op ? '</span>' : '');
    }
    const preloadRec = () => { try { if (window.ThabitRich || !keys.some(k => REG[k] && !REG[k].noear && !REG[k].body && earOn(k))) return; const tid = recTid(D && D.profile); if (tid) recGet(tid).catch(() => { }); wiGet().catch(() => { }); } catch (e) { } };
    /* single words (table words_table): every token of the text that exists there (alone, or as a phrase) becomes tappable. Areas already marked as voice notes, links and tags are left alone. */
    const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    function markWords(h, ix) {
      const re = /(<span class="vx"[\s\S]*?<\/span>)|(<a\b[^>]*>[\s\S]*?<\/a>)|(<[^>]+>)|([^<\s]+)/g, T = []; let m, gap = false;
      while ((m = re.exec(h))) {
        if (m[4] === undefined) { gap = true; continue; }
        const k = wpClean(unesc(m[4])); if (!k) continue;
        T.push({ s: m.index, e: m.index + m[4].length, k: k, g: gap }); gap = false;
      }
      const spans = []; let i = 0;
      while (i < T.length) {
        if (!ix.first.has(T[i].k)) { i++; continue; }
        let hit = null;
        for (let L = Math.min(ix.max, T.length - i); L >= 1 && !hit; L--) {
          let broken = false; for (let j = i + 1; j < i + L; j++) if (T[j].g) { broken = true; break; }
          if (broken) continue;   /* a phrase never crosses a tag / link / voice-note area */
          const ent = ix.map.get(T.slice(i, i + L).map(t => t.k).join(' ')); if (ent) hit = { L: L, ent: ent };
        }
        if (!hit) { i++; continue; }
        spans.push({ s: T[i].s, e: T[i + hit.L - 1].e, ent: hit.ent }); i += hit.L;
      }
      if (!spans.length) return h;
      let out = '', last = 0;
      spans.forEach(x => { out += h.slice(last, x.s) + '<span class="vx" role="button" tabindex="0" data-word="' + esc(x.ent.word) + '" data-url="' + esc(x.ent.url) + '">' + h.slice(x.s, x.e) + '</span>'; last = x.e; });
      return out + h.slice(last);
    }
    const EARSVG = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 9a4 4 0 1 1 8 0c0 2.2-1.4 3.1-2.5 4.2-.9.9-1.5 1.7-1.5 3a3.2 3.2 0 0 1-3.2 3.2"/><path d="M13.5 9a.5.5 0 1 1 1 0c0 .8-.6 1.1-1 1.5"/><path d="M4.6 9.2a5.6 5.6 0 0 0 0 5.6M2 7.4a8.8 8.8 0 0 0 0 9.2"/></svg>';
    /* ---- the cards ---- */
    const entries0 = d => d.col ? D.rows.slice().reverse().filter(r => r[d.col]).map(r => ({ date: r.supply_date, text: String(r[d.col]) })) : (EXTRA[d.key] || []);
    /* the student's own cells (written, drawn or a picture) sit with the rest by date, newest first */
    const entries = d => { const mine = OWN.filter(n => n.list_key === d.key).map(n => ({ date: String(n.entry_date || '').slice(0, 10), own: n })); return mine.concat(entries0(d)).sort((a, b) => String(b.date).localeCompare(String(a.date))); };
    const preview = (d, x) => x.own ? (x.own.text ? plain(x.own.text.replace(/<[^>]+>/g, ' ')) : '🖼') : d.preview ? d.preview(x) : plain(x.text).replace(/\s+/g, ' ');
    function cap(d) {
      const t = tt(), key = d.key, on = !d.noear && earOn(key), list = LISTS[key] = entries(d);
      const none = (d.none && (d.none[lg()] || d.none.en)) || t.none;
      const it = list.map((x, n) => '<div class="cap" data-n="' + n + '"><span class="dt">' + esc(x.date) + '</span><span class="ct" dir="auto">' + esc(String(preview(d, x)).slice(0, 70)) + '</span></div>').join('');
      const ear = d.noear ? '' : '<div class="earbar"><button type="button" class="ear' + (on ? ' on' : '') + '" data-ear="' + key + '" aria-pressed="' + on + '" aria-label="' + t.ear + '" title="' + t.ear + '">' + EARSVG + '</button></div>';
      return '<div class="card earc" data-key="' + key + '"><div class="earh"><h4>' + esc(ttl(d)) + '</h4>' + ear + '</div><div class="lst">' + (it || '<div class="sm">' + esc(none) + '</div>') + '</div></div>';
    }
    /* one cell and a quarter of the next one; nothing scrolls inside, a tap anywhere on the container opens all of it */
    function fitCaps() {
      if (!root) return;
      root.querySelectorAll('.earc .lst').forEach(l => {
        const c = [...l.children].filter(x => x.classList.contains('cap')); l.style.maxHeight = '';
        if (!c.length || !c[0].offsetHeight) return;
        if (c.length < 2) { l.style.maxHeight = 'none'; return; }
        l.style.maxHeight = (c[0].offsetHeight + (parseFloat(getComputedStyle(c[0]).marginBottom) || 0) + c[1].offsetHeight * 0.25) + 'px';
      });
    }
    /* ONE showroom: tabs on top when there is more than one list, the open list fills the page, cells without a frame */
    const WHO = n => { const ar = lg() === 'ar'; return n.author === 'trainer' ? (ar ? 'المدرب' : 'Trainer') : (ar ? 'أنت' : 'You'); };
    function ownHtml(n) {
      const E = window.ThabitNoteEditor;
      return E ? E.view(n, lg() === 'ar' ? 'rtl' : 'ltr') : '<div class="own">' + esc(plain(String(n.text || '').replace(/<[^>]+>/g, ' '))) + '</div>';
    }
    function fitOwn() { const E = window.ThabitNoteEditor; if (E && root) E.fit(root, box => { const c = box.closest('.ce'); const it = c && (LISTS[TAB] || [])[+c.dataset.n]; return it && it.own; }); }
    const todayY = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
    const wLines = t => { t = String(t == null ? '' : t).replace(/<\s*br\s*\/?>|<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); const ls = t.split('\n').map(l => l.trim()).filter(Boolean); return ls.length ? ls.map(l => { const k = l.indexOf('|'); return k < 0 ? [l, ''] : [l.slice(0, k).trim(), l.slice(k + 1).trim()]; }) : null; };
    /* admin only: every English word that has no recording becomes a long-press target (.nw) */
    const wrapNw = h => !window.__VE ? h : String(h).split(/(<span class="vx"[\s\S]*?<\/span>|<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>)/g).map((p, i) => i % 2 ? p : p.replace(/[A-Za-z][A-Za-z'\u2019-]*/g, w => '<span class="nw" data-w="' + w + '">' + w + '</span>')).join('');
    const halves = (ls, by, wx, date) => '<div class="wh">' + ls.map(p => {
      let h = esc(p[0]);
      const rows = by && by.get(String(date || '').slice(0, 10) + '|qol');
      if (p[0] && rows && rows.length) { const q = place(p[0], rows); h = mark(esc(q.text).replace(/[\u0001-\u0003]/g, c => c), q.recs); if (!q.recs.length) h = esc(p[0]); }
      if (p[0] && wx) h = markWords(h, wx);
      return '<div class="e" dir="ltr">' + wrapNw(h) + '</div><div class="a" dir="rtl">' + esc(p[1]) + '</div>';
    }).join('') + '</div>';
    const SK = () => 'thabit_cseen:' + String(tok() || 'x').slice(0, 16);
    const cid = (key, x) => key + '|' + (x.own ? x.own.id + '|' + (x.own.updated_at || '') : String(x.date) + '|' + ((x.items && x.items.length) || 0) + ((x.rev && x.rev.length) || 0));
    const seenSet = () => { try { return new Set(JSON.parse(localStorage.getItem(SK()) || '[]')); } catch (e) { return new Set(); } };
    const markSeen = id => { try { const s = seenSet(); s.add(id); localStorage.setItem(SK(), JSON.stringify([...s].slice(-200))); } catch (e) { } };
    /* Look up tab helpers: the index of words that have a voice, and the heart (adds a word to today's words, always at the top) */
    window.__thWiGet = wiGet; window.__thClean = wpClean; window.__thRpc = (fn, body) => rpc(fn, Object.assign({ p_token: tok() }, body || {}));
    window.__thFav = async function (en, ar) {
      const day = todayC(), V = window.__VE, k = wpClean(en); if (!k) return 'no';
      const mine = V ? todayOwn('qol') : OWN.find(n => n.list_key === 'qol' && n.author === 'trainee' && !n.deleted_at && String(n.entry_date).slice(0, 10) === day);
      const old = mine ? String(mine.text || '') : '';
      if (old.split('\n').some(l => wpClean(l.split('|')[0].replace(/^\s*[\u2665\u2764\uD83D\uDD0E]+\s*/, '')) === k)) return 'dup';
      const text = '\u2665 ' + String(en).trim() + ' | ' + (ar || '') + (old ? '\n' + old : '');
      if (V && V.api) { if (mine) { await V.api('trainee_notes?id=eq.' + mine.id, 'PATCH', { text: text, updated_at: new Date().toISOString() }); mine.text = text; } else { const r = await V.api('trainee_notes', 'POST', [{ trainee_id: V.id, list_key: 'qol', entry_date: day, author: 'trainer', text: text }]); const a = Array.isArray(r) ? r[0] : r; if (a && a.id) OWN.push({ id: a.id, list_key: 'qol', author: 'trainer', entry_date: day, text: text }); } }
      else { const id = await rpc('trainee_note_save', { p_token: tok(), p_id: mine ? mine.id : null, p_key: 'qol', p_date: day, p_text: text, p_image: null, p_base: null, p_ink: null, p_page_w: null }); if (mine) mine.text = text; else if (id) OWN.push({ id: id, list_key: 'qol', author: 'trainee', entry_date: day, text: text }); }
      return 'ok';
    };
    function todayOwn(key) { return OWN.find(n => n.list_key === key && n.author === 'trainer' && !n.deleted_at && String(n.entry_date).slice(0, 10) === todayY()) || null; }
    function admAdd() {
      const V = window.__VE; if (!V) return;
      if (TAB === 'dandana') { if (V.dandanaAdd) V.dandanaAdd(); return; }
      if (TAB === 'qol') { if (V.wordsAdd) V.wordsAdd(todayOwn('qol')); return; }
      editCell(todayOwn(TAB));
    }
    /* copy + share (icons only): copy turns into a check with "Copied"; share opens the phone's share sheet (WhatsApp, Telegram...) */
    const CACT = '<div class="cact"><button type="button" class="cacp" aria-label="copy"><svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg><span></span></button><button type="button" class="casw" aria-label="share"><svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/></svg></button></div>';
    function cellText(c) {
      const it = c && (LISTS[TAB] || [])[+c.dataset.n]; if (!it) return '';
      const raw = String(it.own ? it.own.text : it.text == null ? '' : it.text);
      const d = document.createElement('div'); d.innerHTML = raw.replace(/<\s*br\s*\/?>|<\/(p|div|li|h\d)>/gi, '\n$&');
      return (d.textContent || '').replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    }
    async function copyText(t) {
      try { await navigator.clipboard.writeText(t); return true; } catch (e) { }
      try { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; }
    }
    function cells(key, by, wx) {
      const t = tt(), d = REG[key]; if (!d) return '';
      const on = !d.noear && earOn(key), list = LISTS[key] = entries(d), act = on && !d.body && !window.ThabitRich, tid = act ? recTid(D && D.profile) : null;
      const sn = seenSet(), adm = window.__VE ? '<button type="button" class="admc">+ ' + (lg() === 'ar' ? 'النهارده · ' : 'Today · ') + esc(todayY()) + '</button>' : '';
      return adm + list.map((x, i) => {
        let h; const raw = String(x.text == null ? '' : x.text), wl = key === 'qol' ? wLines(x.own ? x.own.text : raw) : null;
        if (wl) h = halves(wl, by, wx, x.date);
        else if (x.own) h = ownHtml(x.own);
        else if (d.body) h = d.body(x, esc);
        else {
          const rows = tid && by ? by.get(String(x.date || '').slice(0, 10) + '|' + key) : null;
          if (rows && rows.length) { const p = place(raw, rows); h = mark(rich(p.text, on), p.recs); } else h = rich(raw, on);
          if (act && wx) h = markWords(h, wx);
        }
        if (key === 'qol' && !wl && window.__VE && !x.own) h = wrapNw(h);
        const who = x.own ? ' <span class="who' + (x.own.author === 'trainer' ? ' tr' : '') + '">' + esc(WHO(x.own)) + '</span>' : '';
        const vm = x.own && !wl ? ' <span class="vmode"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>' + (lg() === 'ar' ? 'عرض' : 'View') + '</span><button type="button" class="vedit" aria-label="edit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg></button>' : '';
        const del = window.__VE && x.own ? ' <button type="button" class="cdel" data-id="' + esc(x.own.id) + '" aria-label="delete">\u2715</button>' : '';
        const nI = wl ? wl.length : String(x.own ? x.own.text : raw).replace(/<\s*br\s*\/?>|<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '').split('\n').filter(q => q.trim()).length, cnt = nI > 3 ? '<div class="ccnt">' + nI + (lg() === 'ar' ? ' عنصر' : ' items') + '</div>' : '';
        const fr = i === 0 && !sn.has(cid(key, x)) ? ' fresh' : '';
        return '<div class="ce' + (x.own && !wl ? ' mine' : '') + (wl && x.own ? ' wown' : '') + fr + '" data-n="' + i + '" data-cid="' + esc(cid(key, x)) + '"><div class="dt">' + esc(x.date) + who + vm + del + (window.__VE && window.__VE.pickWords && !d.body && (x.own ? x.own.text : x.text) ? ' <button type="button" class="vepick" data-k="' + key + '" data-n="' + i + '" style="border:1px dashed #f59e0b;background:rgba(245,158,11,.15);color:#f59e0b;border-radius:8px;padding:1px 8px;font-size:12px">\uD83C\uDF99 صوت</button>' : '') + '</div>' + cnt + h + (String(x.own ? x.own.text : raw).replace(/<[^>]+>/g, '').trim() ? CACT : '') + '</div>';
      }).join('') || '<div class="sm none">' + esc((d.none && (d.none[lg()] || d.none.en)) || t.none) + '</div>';
    }
    /* remember the scroll of every scrolling ancestor (the page scrolls outside this box) and put it back after a repaint */
    function snapScroll() {
      const sv = []; let e = root;
      while (e) { if (e.scrollTop > 0) sv.push([e, e.scrollTop]); e = e.parentElement || (e.getRootNode && e.getRootNode().host) || null; }
      const back = () => sv.forEach(x => { x[0].scrollTop = x[1]; });
      return () => { back(); requestAnimationFrame(back); setTimeout(back, 120); };
    }
    /* ---- "play all": the chosen words (or all of them) glued together, silence trimmed off every recording ---- */
    const MX = { ctx: null, buf: new Map(), src: [], tm: [], on: null };
    const MXP = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4 6l8 6-8 6zM12 6l8 6-8 6z"/></svg>';
    const MXS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12l3 3 5-6"/></svg>';
    const mxCtx = () => { if (!MX.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; MX.ctx = new C(); } if (MX.ctx.state === 'suspended') MX.ctx.resume().catch(() => { }); return MX.ctx; };
    function mxStop() { MX.tm.forEach(clearTimeout); MX.tm = []; MX.src.forEach(s => { try { s.onended = null; s.stop(); } catch (e) { } }); MX.src = []; if (wrap) wrap.querySelectorAll('.mhl').forEach(x => x.classList.remove('mhl')); }
    function mxWrap(c) {
      if (c._mw) return; c._mw = 1;
      c.querySelectorAll('.wh .e').forEach(e => {
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), L = []; let n; while ((n = w.nextNode())) L.push(n);
        L.forEach(t => { if (t.parentNode.classList && t.parentNode.classList.contains('mw')) return; const parts = t.nodeValue.split(/(\s+)/); if (parts.length < 2 && !/\S/.test(t.nodeValue)) return; const f = document.createDocumentFragment(); parts.forEach(p => { if (/\S/.test(p)) { const s = document.createElement('span'); s.className = 'mw'; s.textContent = p; f.appendChild(s); } else f.appendChild(document.createTextNode(p)); }); t.parentNode.replaceChild(f, t); });
      });
    }
    const mxToks = c => { mxWrap(c); return [...c.querySelectorAll('.e .w, .e .mw')]; };
    function mxTrim(b) {
      const d = b.getChannelData(0), th = 0.02, sr = b.sampleRate; let s = 0, e = d.length - 1;
      while (s < e && Math.abs(d[s]) < th) s++; while (e > s && Math.abs(d[e]) < th) e--;
      s = Math.max(0, s - Math.round(sr * 0.012)); e = Math.min(d.length - 1, e + Math.round(sr * 0.02));
      const o = MX.ctx.createBuffer(b.numberOfChannels, e - s + 1, sr); for (let ch = 0; ch < b.numberOfChannels; ch++) o.getChannelData(ch).set(b.getChannelData(ch).subarray(s, e + 1)); return o;
    }
    async function mxBuf(url) {
      if (MX.buf.has(url)) return MX.buf.get(url);
      const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
      const ab = await r.arrayBuffer(); const b = await new Promise((ok, no) => MX.ctx.decodeAudioData(ab, ok, no)); const t = mxTrim(b); MX.buf.set(url, t); return t;
    }
    async function mxPlay(c, onlySel) {
      mxStop(); const cx = mxCtx(); if (!cx) return false;
      const all = mxToks(c), sel = all.filter(x => x.classList.contains('msel')), toks = onlySel && sel.length ? sel : all;
      const ix = await wiGet().catch(() => null); if (!ix) return false;
      const items = []; let i = 0;
      while (i < toks.length) {
        let hit = null; for (let L = Math.min(ix.max, toks.length - i); L >= 1 && !hit; L--) { const ent = ix.map.get(toks.slice(i, i + L).map(t => wpClean(t.textContent)).join(' ')); if (ent) hit = { L: L, url: ent.url }; }
        if (hit) { items.push({ url: hit.url, els: toks.slice(i, i + hit.L) }); i += hit.L; } else i++;
      }
      if (!items.length) return false;
      let bufs; try { bufs = await Promise.all(items.map(x => mxBuf(x.url))); } catch (e) { return false; }
      mxStop(); let at = cx.currentTime + 0.06;
      bufs.forEach((b, k) => {
        const s = cx.createBufferSource(); s.buffer = b; s.connect(cx.destination); s.start(at); MX.src.push(s);
        const st = (at - cx.currentTime) * 1000, du = b.duration * 1000, els = items[k].els;
        MX.tm.push(setTimeout(() => els.forEach(x => x.classList.add('mhl')), st)); MX.tm.push(setTimeout(() => els.forEach(x => x.classList.remove('mhl')), st + du));
        at += b.duration;
      });
      return true;
    }
    function mxToast(m) { let t = wrap && wrap.querySelector('.ltoast'); if (!t) return; t.textContent = m; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3000); }
    function mxAttach() {
      if (!root) return;
      root.querySelectorAll('.sl .dni, .sl .ce:has(.wh)').forEach(c => {
        if (c.querySelector(':scope > .mixbar')) return;
        const n = c.querySelectorAll('.e').length ? c.querySelectorAll('.dni .e, .wh .e, .e').length : 0; if (!n) return;
        const bar = document.createElement('div'); bar.className = 'mixbar';
        bar.innerHTML = '<button type="button" class="mixs" aria-label="اختار كلمات" title="اختار كلمات">' + MXS + '</button><button type="button" class="mixb" aria-label="شغّل الكل" title="شغّل الكل">' + MXP + '</button>';
        c.appendChild(bar);
      });
      if (!window.__VE) mxIntro();
    }
    function mxIntro() {
      let seen = false; try { seen = !!localStorage.getItem('thMixIntro'); } catch (e) { } if (seen || !root || MX.intro) return;
      const c = root.querySelector('.sl .dni:has(.mixbar), .sl .ce:has(.mixbar)'); if (!c) return; MX.intro = 1;
      setTimeout(() => {
        if (!wrap || !c.isConnected) { MX.intro = 0; return; }
        const o = document.createElement('div'); o.className = 'mixpop'; o.innerHTML = '<div class="mixpb" dir="rtl"><div class="mixpi">' + MXP + '</div><p>تستطيع أن تضغط على هذا الزر لتشغيل الكلمات المنفصلة دفعة واحدة. إليك تجربة.</p><button type="button" class="mixok">تمام</button></div>';
        wrap.appendChild(o);
        o.querySelector('.mixok').onclick = () => { try { localStorage.setItem('thMixIntro', '1'); } catch (e) { } o.remove(); c.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => mxPlay(c, false), 350); };
      }, 900);
    }
    function paint() {
      if (!root || !D) return;
      const restore = snapScroll(); try { paint0(); } finally { restore(); }
    }
    function paint0() {
      const keep = root.scrollTop, ds = defs(), t = tt();
      if (!TAB || !ds.some(d => d.key === TAB)) { const pk = ds.find(isFresh) || ds[0]; TAB = pk && pk.key; if (TAB) SEEN.add(TAB); }
      const d = REG[TAB]; if (!d) return;
      const on = !d.noear && earOn(TAB), my = ++cmTk;
      const ear = d.noear ? '' : '<button type="button" class="ear' + (on ? ' on' : '') + '" data-ear="' + TAB + '" aria-pressed="' + on + '" aria-label="' + t.ear + '" title="' + t.ear + '">' + EARSVG + '</button>';
      const tabs = ds.length > 1 ? '<div class="stabs" role="tablist">' + ds.map(x => '<button type="button" role="tab" class="stab' + (x.key === TAB ? ' on' : '') + '" data-tab="' + x.key + '" aria-selected="' + (x.key === TAB) + '">' + esc(ttl(x)) + (x.key !== TAB && !SEEN.has(x.key) && isFresh(x) ? '<i class="rdt"></i>' : '') + '</button>').join('') + '</div>' : '<h4 class="shead">' + esc(ttl(d)) + '</h4>';
      const act = on && !d.body && !window.ThabitRich, tid = act ? recTid(D && D.profile) : null;
      const hadV = tid && REC.tid === tid ? REC.by : null, hadW = act ? WI.ix : null;
      root.innerHTML = '<div class="show"><div class="stop">' + '<div class="searb">' + ear + '</div>' + tabs + '</div><div class="cml sl">' + cells(TAB, hadV, hadW) + '</div></div>';
      root.scrollTop = keep; fabVis(); requestAnimationFrame(fitOwn); mxAttach();
      if (act) Promise.all([tid ? recGet(tid).catch(() => null) : null, wiGet().catch(() => null)]).then(r => {
        const by = r[0] || hadV, wx = r[1] || hadW; if ((by === hadV && wx === hadW) || my !== cmTk || !root) return;
        const cl = root.querySelector('.sl'); if (cl) { const rs = snapScroll(); cl.innerHTML = cells(TAB, by, wx); rs(); mxAttach(); }
      });
    }
    function fab() {
      if (!wrap || wrap.querySelector('.fab')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fab'; b.setAttribute('aria-label', '+');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
      b.onclick = e => { e.stopPropagation(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); addNew(); };
      wrap.appendChild(b);
    }
    function fabVis() { const b = wrap && wrap.querySelector('.fab'); if (b) b.style.display = TAB === 'notes' ? '' : 'none'; }
    function addNew() {
      if (TAB === 'dandana') { if (window.__VE && window.__VE.dandanaAdd) window.__VE.dandanaAdd(); return; }
      if (TAB === 'qol') {   /* Your Dictionary: words session (the old "+") or a free cell */
        const t = tt(), m = document.createElement('div'); m.className = 'ov2 fchoose';
        m.innerHTML = '<div class="fcb"><button type="button" data-k="w">' + esc(t.qPlus) + '</button><button type="button" data-k="n">' + (lg() === 'ar' ? 'خانة جديدة: كتابة أو رسم أو صورة' : 'New cell: write, draw or a picture') + '</button></div>';
        m.onclick = e => { const k = e.target.closest('[data-k]'); m.remove(); if (!k) return; if (k.dataset.k === 'w') qolOpen(); else editCell(null); };
        wrap.appendChild(m); return;
      }
      editCell(null);
    }
    function lockMsg(cell) {
      const ar = lg() === 'ar', n = (LISTS[TAB] || [])[+cell.dataset.n].own;
      const m = n.author === 'trainer' ? (ar ? 'دي خانة المدرب، ما ينفعش تتعدّل من عندك.' : 'This cell is from your trainer.') : (ar ? 'عدّت 24 ساعة على الخانة دي فاتقفلت. لو عايز تعدّل فيها اطلب من المدرب.' : 'Cells lock after 24 hours. Ask your trainer to change it.');
      let t = wrap.querySelector('.ltoast'); if (!t) { t = document.createElement('div'); t.className = 'ltoast'; wrap.appendChild(t); }
      t.textContent = m; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200);
    }
    function editCell(n) {
      const E = window.ThabitNoteEditor; if (!E || !wrap) return;
      const ar = lg() === 'ar', d = REG[TAB], today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
      const date = n ? String(n.entry_date).slice(0, 10) : today; let curId = n ? n.id : null;
      E.open(wrap.getRootNode() instanceof ShadowRoot ? wrap.getRootNode() : document.body, {
        ar: ar, light: !!(ctx.W && ctx.W.classList && ctx.W.classList.contains('light')), title: ttl(d) + ' · ' + date, entry: n || {},
        exists: () => !!curId,
        onSave: rec => { const V = window.__VE; if (V && V.api) { const row = { text: rec.text, image: rec.image, base: rec.base, ink: rec.ink, page_w: rec.page_w, updated_at: new Date().toISOString() }; return (curId ? V.api('trainee_notes?id=eq.' + curId, 'PATCH', row) : V.api('trainee_notes?select=id', 'POST', Object.assign(row, { trainee_id: V.id, list_key: TAB, entry_date: date, author: 'trainer' }))).then(r => { if (!curId) { const a = Array.isArray(r) ? r[0] : r; if (a && a.id) curId = a.id; if (V.logAdd) V.logAdd(TAB === 'tefl' ? 'جديد في الموارد' : 'جديد في ' + TAB, 'res'); } return load(true); }); } return rpc('trainee_note_save', { p_token: tok(), p_id: curId, p_key: TAB, p_date: date, p_text: rec.text, p_image: rec.image, p_base: rec.base, p_ink: rec.ink, p_page_w: rec.page_w }).then(id => { if (!id) throw new Error('save'); curId = id; return load(true); }); },
        onDelete: () => { if (!curId) return Promise.resolve(); const V = window.__VE; if (V && V.api) return V.api('trainee_notes?id=eq.' + curId, 'PATCH', { deleted_at: new Date().toISOString() }).then(() => load(true)); return rpc('trainee_note_delete', { p_token: tok(), p_id: curId }).then(() => load(true)); }
      });
    }
    function closeCm() { cmTk++; const e = wrap && wrap.querySelector('.cm'); if (e) e.remove(); }
    function openCm(key, n) {
      closeCm(); const t = tt(), d = REG[key]; if (!d) return; const on = !d.noear && earOn(key), list = LISTS[key] || [], my = cmTk;
      /* two sources of recordings, voice notes WIN over single words:
         1) table voice_notes  = areas you picked inside a text (a word, a sentence, the whole passage), per trainee + scope '<date>|<key>'
         2) table words_table  = single words / phrases you typed and recorded (looked up by their text)
         If they are not loaded yet the entry opens plain and gets its blue parts a moment later. */
      const act = on && !d.body && !window.ThabitRich;
      const tid = act ? recTid(D && D.profile) : null;
      if (act && !tid) { try { console.warn('[lists-core] trainee id not found (profile.id / trainee_id): voice notes cannot be marked'); } catch (e) { } }
      const hadV = tid && REC.tid === tid ? REC.by : null, hadW = act ? WI.ix : null;
      const ce = (by, wx) => list.map((x, i) => {
        let h; const raw = String(x.text == null ? '' : x.text);
        if (d.body) h = d.body(x, esc);
        else {
          const rows = tid && by ? by.get(String(x.date || '').slice(0, 10) + '|' + key) : null;
          if (rows && rows.length) { const p = place(raw, rows); h = mark(rich(p.text, on), p.recs); } else h = rich(raw, on);
          if (act && wx) h = markWords(h, wx);   /* single words: only in the text that no voice note already covers */
        }
        return '<div class="ce" data-n="' + i + '"><div class="dt">' + esc(x.date) + (window.__VE && window.__VE.pickWords ? ' <button type="button" class="vepick" data-k="' + key + '" data-n="' + i + '" style="border:1px dashed #f59e0b;background:rgba(245,158,11,.15);color:#f59e0b;border-radius:8px;padding:1px 8px;font-size:12px">🎙 صوت</button>' : '') + '</div>' + h + '</div>';
      }).join('') || '<div class="sm">' + t.none + '</div>';
      const el = document.createElement('div'); el.className = 'ov2 cm';
      el.innerHTML = '<div class="cmb"><button type="button" class="tdx cmx" aria-label="Close">×</button><h4 class="cmh">' + esc(ttl(d)) + '</h4><div class="cml">' + ce(hadV, hadW) + '</div></div>';
      wrap.appendChild(el);
      const l = el.querySelector('.cml'), c = l.querySelector('.ce[data-n="' + n + '"]'); if (c) l.scrollTop = c.offsetTop - 4;
      if (act) {
        const bad = what => e => { try { console.warn('[lists-core] could not load ' + what, e); } catch (x) { } return null; };
        Promise.all([tid ? recGet(tid).catch(bad('voice_notes')) : null, wiGet().catch(bad('words_table'))]).then(r => {
          const by = r[0] || hadV, wx = r[1] || hadW;
          if ((by === hadV && wx === hadW) || my !== cmTk || !el.isConnected) return;
          const cl = el.querySelector('.cml'), top = cl.scrollTop; cl.innerHTML = ce(by, wx); cl.scrollTop = top;
        });
      }
    }
    function say(msg) { if (root) root.innerHTML = '<div class="card msg">' + esc(msg) + '</div>'; }
    async function load(silent) {
      const id = ++loadId, t = tt();
      if (!tok()) { if (!silent) say(t.login); return; }
      if (!silent) say(t.loading);
      let d = null; try { d = await rpc('trainee_dashboard', { p_token: tok() }); } catch (e) { if (id === loadId && !silent) say(t.fail); return; }
      if (id !== loadId) return;
      if (!d || !d.profile) { if (!silent) say(t.login); return; }
      d.rows = (d.rows || []).slice().sort((a, b) => (a.supply_date + String(a.session_number).padStart(5, '0')).localeCompare(b.supply_date + String(b.session_number).padStart(5, '0')));
      try { const o = await rpc('trainee_note_list', { p_token: tok() }); OWN = Array.isArray(o) ? o : []; } catch (e) { OWN = []; }
      for (const k of keys) { const x = REG[k]; if (x && x.list) { try { EXTRA[k] = await x.list(d, { rpc: rpc, tok: tok }); } catch (e) { EXTRA[k] = []; } } }
      if (id !== loadId) return;
      D = d; paint(); preloadRec();
    }

    /* ---- the pronouncer (tap a word -> its recording from words_table) ---- */
    const fmtS = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
    function wpClose() { prStop(true); WP.tk++; if (WP.a) { try { WP.a.pause(); } catch (e) { } WP.a = null; } const el = wrap && wrap.querySelector('.wp'); if (el) el.remove(); }
    /* ---- "Hear yourself" (المُماراة السريعة): record -> the trainer's word then yours, back to back, looping until a tap outside ---- */
    const PR = { rec: null, stream: null, blob: null, url: null, on: false, a: null, busy: false, ctx: null, word: '', msg: true };
    const IOSd = /iPad|iPhone|iPod/.test(navigator.userAgent || '');
    function prTone(f, d) { try { const c = PR.ctx || (PR.ctx = new (window.AudioContext || window.webkitAudioContext)()); if (c.state === 'suspended') c.resume(); const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = .18; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + d); return new Promise(r => setTimeout(r, d * 1000 + 40)); } catch (e) { return Promise.resolve(); } }
    /* iPhone: sound may only start from a tap. One <audio> element is "unlocked" inside the tap that starts recording and reused for every later play. */
    function prEl() { if (!PR.el) { PR.el = new Audio(); PR.el.setAttribute('playsinline', ''); PR.el.preload = 'auto'; } return PR.el; }
    function prUnlock() { try { const a = prEl(); a.onended = null; a.onerror = null; a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; const p = a.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } try { const c = PR.ctx || (PR.ctx = new (window.AudioContext || window.webkitAudioContext)()); if (c.state === 'suspended') c.resume(); } catch (e) { } }
    function prStopLoop() { PR.on = false; if (PR.a) { try { PR.a.onended = null; PR.a.onerror = null; PR.a.pause(); } catch (e) { } PR.a = null; } }
    function prStop(all) { prStopLoop(); if (PR.rec && PR.rec.state !== 'inactive') { try { PR.rec.onstop = null; PR.rec.stop(); } catch (e) { } } PR.rec = null; if (PR.stream) { PR.stream.getTracks().forEach(t => t.stop()); PR.stream = null; } if (all) { PR.blob = null; PR.url = null; PR.word = ''; PR.msg = true; } const el = wrap && wrap.querySelector('.wp'); if (el && !all) prUi(el); }
    function prLoop() {
      if (!PR.url || !WP.urls.length) return; if (WP.a) { try { WP.a.pause(); } catch (e) { } }
      prStopLoop(); const seq = WP.urls.concat([PR.url]); let i = 0; PR.on = true; const el = wrap.querySelector('.wp'); if (el) prUi(el);
      const play = () => { if (!PR.on) return; const a = PR.a = prEl(); a.onended = () => { i = (i + 1) % seq.length; play(); }; a.onerror = () => { i = (i + 1) % seq.length; setTimeout(play, 300); }; a.src = seq[i]; const pp = a.play(); if (pp && pp.catch) pp.catch(() => { }); };
      play();
    }
    async function prRecord() {
      if (PR.rec) { PR.rec.stop(); return; }
      prUnlock(); prStopLoop(); if (WP.a) { try { WP.a.pause(); } catch (e) { } }
      try { PR.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { PR.msg = false; const el = wrap.querySelector('.wp'); if (el) { const m = el.querySelector('.prm'); if (m) m.textContent = lg() === 'ar' ? 'مش قادر أوصل للميكروفون، اسمح له من إعدادات المتصفح.' : 'Cannot reach the microphone.'; } return; }
      const mt = window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '');
      const ch = []; let r; try { r = mt ? new MediaRecorder(PR.stream, { mimeType: mt }) : new MediaRecorder(PR.stream); } catch (e) { try { r = new MediaRecorder(PR.stream); } catch (e2) { PR.stream.getTracks().forEach(t => t.stop()); PR.stream = null; const el0 = wrap.querySelector('.wp'); const m0 = el0 && el0.querySelector('.prm'); if (m0) m0.textContent = lg() === 'ar' ? 'المتصفح ده مش بيدعم التسجيل. افتح الموقع من Safari.' : 'Recording is not supported in this browser. Open it in Safari.'; return; } } PR.rec = r;
      r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
      r.onstop = async () => { PR.rec = null; if (PR.stream) { PR.stream.getTracks().forEach(t => t.stop()); PR.stream = null; } await prTone(520, .14); const b = new Blob(ch, { type: r.mimeType || mt || 'audio/webm' }); if (b.size < 800) { const el = wrap && wrap.querySelector('.wp'); if (el) prUi(el); return; } PR.blob = b; PR.url = URL.createObjectURL(b); PR.word = WP.word; PR.msg = true; prLoop(); };
      await prTone(880, .12); if (!PR.stream) return; r.start(); const el = wrap.querySelector('.wp'); if (el) prUi(el);
    }
    function wavOf(bufs) {
      const sr = bufs[0].sampleRate; let n = 0; bufs.forEach(b => n += b.length); const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      let o = 44; bufs.forEach(b => { const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) { const x = Math.max(-1, Math.min(1, d[i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; } });
      return new Blob([v], { type: 'audio/wav' });
    }
    async function prMixSave() {
      const c = PR.ctx || (PR.ctx = new (window.AudioContext || window.webkitAudioContext)()), bufs = [];
      for (const u of WP.urls) bufs.push(await c.decodeAudioData(await (await fetch(u)).arrayBuffer()));
      bufs.push(await c.decodeAudioData(await PR.blob.arrayBuffer()));
      const bl = wavOf(bufs), k = document.createElement('a'); k.href = URL.createObjectURL(bl); k.download = (WP.word || 'word').replace(/[^\w؀-ۿ -]+/g, '').slice(0, 30) + '-trainer-then-you.wav'; document.body.appendChild(k); k.click(); setTimeout(() => { k.remove(); URL.revokeObjectURL(k.href); }, 600);
    }
    function prUi(el) {
      let x = el.querySelector('.prx'); if (!x) { x = document.createElement('div'); x.className = 'prx'; el.appendChild(x); }
      const ar = lg() === 'ar', has = !!PR.url && PR.word === WP.word, rec = !!PR.rec;
      x.innerHTML = '<div class="prr">' + (rec ? '<button type="button" class="prb rd" data-pr="rec">⏹ ' + (ar ? 'وقّف التسجيل' : 'Stop') + '</button>' : '<button type="button" class="prb" data-pr="rec"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg> ' + (ar ? 'اسمع نَفْسك' : 'Hear yourself') + '</button>')
        + (has && !rec ? (PR.on ? '<button type="button" class="prb pulse" data-pr="stop">⏹ ' + (ar ? 'وقّف' : 'Stop') + '</button>' : '<button type="button" class="prb" data-pr="again">▶ ' + (ar ? 'تاني' : 'Again') + '</button>') + '' : '') + '</div>'
        + (rec ? '<div class="prm">' + (ar ? 'سجّل نطقك للكلمة دي…' : 'Say the word…') + '</div>' : has && PR.msg ? '<div class="prm">' + (ar ? (PR.on ? 'هفضل أشغّل صوتي وصوتك ورا بعض لحد ما تدوس برّه الصندوق أو على ⏹ توقّف. ' : 'اتوقّف. دوس ▶ تاني لو عايز تسمعهم، أو اسمع نَفْسك لو التسجيل مش واضح. ') + 'ما تسيبش الكلمة دي إلا لما تتأكد إن نطقك زي نطق المدرب بالضبط.' : 'Playing the trainer, then you, on a loop until you tap outside the box. Don\'t leave this word until you sound exactly like the trainer.') + '</div>' : '');
    }
    function prMount(el) { prUi(el); }
    const prClick = (e, q) => {
      const b = q('[data-pr]'); if (!b) return false; e.stopPropagation(); const k = b.dataset.pr;
      if (k === 'rec') prRecord(); else if (k === 'stop') prStop(); else if (k === 'again') prLoop();
      else if (k === 'dlo') { const w = wrap.querySelector('.wp'); if (w && w._dlo) w._dlo(); } else if (k === 'dlm') prMixSave().catch(() => { });
      return true;
    };
    function wpMsg(m) { const el = wrap && wrap.querySelector('.wp'); if (!el) return; el.querySelector('.wpr').style.display = 'none'; const x = el.querySelector('.wpm'); x.textContent = m; x.hidden = false; }
    function wpLoad(auto) {
      const el = wrap && wrap.querySelector('.wp'); if (!el) return;
      if (WP.a) { try { WP.a.pause(); } catch (e) { } }
      const a = WP.a = new Audio(WP.urls[WP.i]), my = WP.tk;
      const pb = el.querySelector('.wpp'), sk = el.querySelector('input'), tm = el.querySelector('.wpt'), part = el.querySelector('.wpn');
      let drag = false; const live = () => my === WP.tk && WP.a === a;
      const sync = () => { if (!live()) return; const d = a.duration || 0; if (!drag) sk.value = d ? Math.round(a.currentTime / d * 1000) : 0; tm.textContent = fmtS(a.currentTime) + ' / ' + fmtS(d); };
      const icon = () => { if (live()) pb.innerHTML = a.paused ? PLAY : PAUSE; };
      part.textContent = WP.urls.length > 1 ? (WP.i + 1) + '/' + WP.urls.length : '';
      a.ontimeupdate = sync; a.onloadedmetadata = sync; a.onplay = icon; a.onpause = icon;
      a.onended = () => { if (!live()) return; if (WP.i < WP.urls.length - 1) { WP.i++; setTimeout(() => { if (my === WP.tk) wpLoad(true); }, 350); } else { a.currentTime = 0; sync(); icon(); } };
      a.onerror = () => { if (live()) wpMsg(tt().wfail); };
      a.defaultPlaybackRate = a.playbackRate = WP.rate;
      const sp = el.querySelector('.wps'), dl = el.querySelector('.wpd');
      if (sp) sp.onclick = e => { e.stopPropagation(); WP.rate = WP.rate === 1 ? 1.5 : WP.rate === 1.5 ? 2 : 1; a.playbackRate = WP.rate; sp.textContent = WP.rate + '\u00d7'; };
      const dlOrig = async () => { const u = WP.urls[WP.i]; try { const r = await fetch(u), b = await r.blob(), k = document.createElement('a'); k.href = URL.createObjectURL(b); k.download = (WP.word || 'audio').replace(/[^\w\u0600-\u06FF -]+/g, '').slice(0, 40) + '.' + (/mp4|m4a/.test(b.type) ? 'm4a' : /mpeg|mp3/.test(b.type) ? 'mp3' : 'webm'); document.body.appendChild(k); k.click(); setTimeout(() => { k.remove(); URL.revokeObjectURL(k.href); }, 500); } catch (x) { window.open(u, '_blank'); } };
      el._dlo = dlOrig;
      if (dl) dl.onclick = e => {
        e.stopPropagation(); const ar = lg() === 'ar'; let ch = el.querySelector('.wpdc'); if (ch) { ch.remove(); return; }
        ch = document.createElement('div'); ch.className = 'wpdc'; const has = !!PR.blob && PR.word === WP.word;
        ch.innerHTML = '<button type="button" class="prb" data-dl="o"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 20h14"/></svg> ' + (ar ? 'صوت المدرب' : "Trainer's voice") + '</button><button type="button" class="prb"' + (has ? '' : ' style="opacity:.55"') + ' data-dl="m"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 20h14"/></svg> ' + (ar ? 'صوتك أنت والمدرب' : 'You + trainer') + '</button>' + (has ? '' : '<div class="prm">' + (ar ? 'عشان تنزّل صوتك مع المدرب سجّل نطقك الأول (🎙).' : 'Record yourself first (🎙) to download your voice with the trainer.') + '</div>');
        ch.onclick = ev => { ev.stopPropagation(); const b = ev.target.closest('[data-dl]'); if (!b) return; if (b.dataset.dl === 'o') dlOrig(); else if (has) prMixSave().catch(() => { }); };
        el.querySelector('.wpr').after(ch);
      };
      pb.onclick = () => { if (a.paused) a.play().catch(() => { }); else a.pause(); };
      sk.oninput = () => { drag = true; if (a.duration) { a.currentTime = sk.value / 1000 * a.duration; tm.textContent = fmtS(a.currentTime) + ' / ' + fmtS(a.duration); } };
      sk.onchange = () => { drag = false; };
      sk.value = 0; sync(); icon(); if (auto) a.play().catch(() => { });
    }
    const wpParts = v => String(v || '').split(/[,\u060C\n]+/).map(x => x.trim()).filter(Boolean);
    let wpKeyOK = true;
    async function wpQuery(qs) {
      const r = await fetch(SB + '/rest/v1/words_table?select=audio_url&audio_url=not.is.null&limit=1&' + qs, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
      if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      const rows = await r.json(); return Array.isArray(rows) && rows[0] ? rows[0].audio_url : null;
    }
    async function wpLookup(word) {
      const c = wpClean(word); if (!c) return null; if (wpCache[c]) return wpCache[c];
      let u = null;
      if (wpKeyOK) { try { u = await wpQuery('word_key=eq.' + encodeURIComponent(c)); } catch (e) { if (e.status === 400 || e.status === 404) wpKeyOK = false; else throw e; } }
      if (!u) u = await wpQuery('word=ilike.' + encodeURIComponent(String(word).trim().replace(/[\\%_]/g, m => '\\' + m)));
      if (u) wpCache[c] = u; return u;
    }
    async function wpResolve(text) {
      const u = await wpLookup(text); if (u) return [u];
      const parts = wpParts(text); if (parts.length < 2) return null;
      const us = await Promise.all(parts.map(wpLookup)); return us.every(Boolean) ? us : null;
    }
    async function wpOpen(word, url, anchor) {   /* url given (a marked area) = play exactly that row's recording; no url = look the word up by its text */
      try { if (word && !window.__VE) window.thReviewAuto && window.thReviewAuto('ydict', String(word).trim()); } catch (e) { }
      word = String(word == null ? '' : word).trim(); if (!word || !wrap) return;
      const hostC = anchor && anchor.closest ? anchor.closest('.ce,.dni') : null, same = hostC && hostC.nextElementSibling && hostC.nextElementSibling.classList.contains('wp') && WP.word === word;
      wpClose();
      const my = ++WP.tk; WP.word = word; WP.urls = []; WP.i = 0;
      const el = document.createElement('div'); el.className = 'wp' + (hostC ? ' in' : '');
      el.innerHTML = '<div class="wpw" dir="auto">' + esc(word) + '</div><div class="wpr" dir="ltr"><button type="button" class="wpb wpp" aria-label="Play/Pause">' + PLAY + '</button><input type="range" min="0" max="1000" value="0" aria-label="Seek"><span class="wpt">0:00 / 0:00</span><span class="wpn"></span><button type="button" class="wpb wps sm" aria-label="Speed">' + WP.rate + '×</button><button type="button" class="wpb wpd" aria-label="Download"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 20h14"/></svg></button></div><div class="wpm" dir="auto" hidden></div>';
      if (window.__VE && window.__VE.wordVoice) { const eb = document.createElement('button'); eb.type = 'button'; eb.textContent = '🎙✎'; eb.title = 'عدّل الصوت'; eb.style.cssText = 'margin:4px 0 0;border:1px dashed #f59e0b;background:rgba(245,158,11,.15);color:#f59e0b;border-radius:8px;padding:2px 10px;cursor:pointer'; eb.onclick = () => window.__VE.wordVoice(word); el.querySelector('.wpw').after(eb); }
      if (hostC) hostC.after(el); else wrap.appendChild(el);   /* the player sits right under its cell, outside it */
      prMount(el);
      let urls; if (url) urls = [url]; else { try { urls = await wpResolve(word); } catch (e) { urls = undefined; } }
      if (my !== WP.tk) return;
      if (!urls) { wpMsg(urls === null ? tt().wmiss : tt().wfail); return; }
      WP.urls = urls; wpLoad(true);
    }


    /* ---- "+" on Your Dictionary: add words / sentences for today's session (Arabic | English halves, numbered rows) ---- */
    const QMAX = 9999;
    const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const QK = () => 'thabit_qol_sess:' + String(tok() || 'x').slice(0, 16);
    /* today's session number: the one already saved for today > a session already dated today > the last past session + 1. Nothing found = the person types it. */
    function qInfo() {
      const today = ymd(new Date()), rows = (D && Array.isArray(D.rows)) ? D.rows : [];
      const num = r => { const n = parseInt(r && r.session_number, 10); return isFinite(n) && n >= 1 && n <= QMAX ? n : null; };
      const dk = r => String(r.supply_date || '').slice(0, 10);
      const ok = rows.filter(r => num(r) !== null && dk(r)), past = ok.filter(r => dk(r) < today), now = ok.filter(r => dk(r) === today);
      const lastR = past.length ? past[past.length - 1] : null;   /* rows are sorted oldest -> newest */
      let saved = null; try { const x = JSON.parse(localStorage.getItem(QK()) || 'null'); if (x && x.date === today && x.n >= 1) saved = x.n; } catch (e) { }
      const n = saved || (now.length ? Math.max.apply(null, now.map(num)) : (lastR ? num(lastR) + 1 : null));
      return { today: today, n: n, last: lastR ? { n: num(lastR), date: dk(lastR) } : null };
    }
    /* WHERE THE SESSION IS KEPT: not decided yet. Until it is, a copy waits in this device's storage (thabit_qol_drafts).
       To plug the real destination later, define  window.ThabitQolSave = function (rec) { ... return a promise }   rec = { date, n, items: [{ ar, en }], at } */
    const QSAVE = rec => typeof window.ThabitQolSave === 'function' ? Promise.resolve(window.ThabitQolSave(rec)).then(() => true) : new Promise(res => { try { const a = JSON.parse(localStorage.getItem('thabit_qol_drafts') || '[]'); a.push(rec); localStorage.setItem('thabit_qol_drafts', JSON.stringify(a)); } catch (e) { } res(true); });
    function qolPlus() {
      const t = tt(), p = document.createElement('button'); p.type = 'button'; p.className = 'qplus'; p.title = t.qPlus; p.setAttribute('aria-label', t.qPlus);
      p.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'; p.onclick = e => { e.stopPropagation(); qolOpen(); }; wrap.appendChild(p);
    }
    function qolOpen() {
      if (!wrap || wrap.querySelector('.qs')) return;
      const t = tt(), L = lg(), info = qInfo(), el = document.createElement('div'); el.className = 'ov2 qs';
      const dtxt = new Date().toLocaleDateString(L === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), dir = L === 'ar' ? 'rtl' : 'ltr';
      el.innerHTML = '<div class="qsb" dir="' + dir + '"><button type="button" class="tdx qx" aria-label="Close">×</button>' +
        '<h4>' + esc(t.qPlus) + '</h4><div class="qd">' + esc(t.qToday) + ' ' + esc(dtxt) + '</div>' +
        (info.n ? '<div class="qi">' + esc(t.qSess) + ' <b>#' + info.n + '</b></div>' : '<div class="qi warn">' + esc(t.qNoSess) + '</div>') +
        (info.last ? '<div class="qi2">' + esc(t.qLast) + ' #' + info.last.n + ' · ' + esc(info.last.date) + '</div>' : '') +
        '<label class="qn"><span>' + esc(t.qNum) + '</span><input type="number" inputmode="numeric" min="1" max="' + QMAX + '" step="1" value="' + (info.n || '') + '"></label>' +
        '<p class="qtip">' + esc(t.qTip) + '</p><div class="qrows"></div>' +
        '<button type="button" class="qadd">+ ' + esc(t.qAdd) + '</button>' +
        '<div class="qact"><button type="button" class="qbtn qsv" disabled>' + esc(t.qSave) + '</button><button type="button" class="qbtn g qcn">' + esc(t.qCancel) + '</button></div></div>';
      wrap.appendChild(el);
      const q = s => el.querySelector(s), box = q('.qsb'), rows = q('.qrows'), inp = q('.qn input'), sv = q('.qsv'), items = [{ ar: '', en: '' }];
      const numOK = () => { const v = inp.value.trim(); return /^\d{1,4}$/.test(v) && +v >= 1 && +v <= QMAX; };
      const filled = () => items.filter(x => x.ar.trim() || x.en.trim());
      const ready = () => { sv.disabled = !(numOK() && filled().length); };
      const drawRows = () => {
        rows.innerHTML = items.map((x, i) => '<div class="qr"><span class="qb">' + (i + 1) + '</span><div class="qf" dir="ltr">' +
          '<button type="button" class="qp' + (x.en ? ' has' : '') + '" data-i="' + i + '" data-s="en" dir="ltr">' + esc(x.en || t.qEn) + '</button>' +
          '<button type="button" class="qp' + (x.ar ? ' has' : '') + '" data-i="' + i + '" data-s="ar" dir="rtl">' + esc(x.ar || t.qAr) + '</button></div>' +
          (items.length > 1 ? '<button type="button" class="qrm" data-rm="' + i + '" aria-label="' + esc(t.qRm) + '">×</button>' : '') + '</div>').join('');
        ready();
      };
      /* a small pop-up on top of the big one (the keyboard opens here) */
      function layer(html, wire) { const s = document.createElement('div'); s.className = 'qe'; s.innerHTML = '<div class="qeb" dir="' + dir + '">' + html + '</div>'; el.appendChild(s); wire(s, () => s.remove()); }
      function edit(i, side) {
        const ar = side === 'ar';
        layer('<h5>' + esc(ar ? t.qAr : t.qEn) + '</h5><textarea dir="' + (ar ? 'rtl' : 'ltr') + '" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="' + esc(ar ? t.qAr : t.qEn) + '"></textarea>' +
          '<div class="qact"><button type="button" class="qbtn qdn">' + esc(t.qDone) + '</button><button type="button" class="qbtn g qno">' + esc(t.qCancel) + '</button></div>', (s, rm) => {
          const ta = s.querySelector('textarea'); ta.value = items[i][side];
          const done = () => { items[i][side] = ta.value.replace(/\s*\n+\s*/g, ' ').trim(); rm(); drawRows(); };
          s.querySelector('.qdn').onclick = done; s.querySelector('.qno').onclick = rm;
          s.addEventListener('click', e => { if (e.target === s) rm(); });
          ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); done(); } });
          setTimeout(() => { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) { } }, 60);
        });
      }
      function confirmSave() {
        layer('<p>' + esc(t.qSure) + '</p><div class="qact"><button type="button" class="qbtn qyes">' + esc(t.qYes) + '</button><button type="button" class="qbtn g qbk">' + esc(t.qBack) + '</button></div><div class="qm"></div>', (s, rm) => {
          s.querySelector('.qbk').onclick = rm; s.addEventListener('click', e => { if (e.target === s) rm(); });
          s.querySelector('.qyes').onclick = async function () {
            const yes = this; yes.disabled = true;
            const n = +inp.value.trim(), rec = { date: info.today, n: n, items: filled().map(x => ({ ar: x.ar.trim(), en: x.en.trim() })), at: Date.now() };
            try { await QSAVE(rec); } catch (e) { yes.disabled = false; s.querySelector('.qm').textContent = t.qFail; return; }
            try { localStorage.setItem(QK(), JSON.stringify({ date: info.today, n: n })); } catch (e) { }   /* the number stays for today */
            s.remove(); box.innerHTML = '<div class="qok">✓</div><h4>' + esc(t.qSaved) + '</h4>'; setTimeout(close, 1300);
          };
        });
      }
      function onKey(e) { if (e.key !== 'Escape') return; const s = el.querySelector('.qe'); if (s) s.remove(); else close(); }
      function close() { document.removeEventListener('keydown', onKey); el.remove(); }
      document.addEventListener('keydown', onKey);
      el.addEventListener('click', e => { if (e.target === el) close(); });
      q('.qx').onclick = close; q('.qcn').onclick = close;
      q('.qadd').onclick = () => { items.push({ ar: '', en: '' }); drawRows(); const l = rows.lastElementChild; if (l && l.scrollIntoView) l.scrollIntoView({ block: 'nearest' }); };
      rows.addEventListener('click', e => {
        const p = e.target.closest('.qp'), r = e.target.closest('[data-rm]');
        if (p) edit(+p.dataset.i, p.dataset.s); else if (r) { items.splice(+r.dataset.rm, 1); if (!items.length) items.push({ ar: '', en: '' }); drawRows(); }
      });
      inp.addEventListener('input', ready); sv.onclick = confirmSave; drawRows();
    }

    /* ---- look (scoped to this screen only; colours follow the shell's theme variables) ---- */
    const CSS = `
.vsw{position:relative;height:100%;color:var(--ink);font-family:Cairo,Inter,system-ui,sans-serif}
.vs{position:relative;height:100%;overflow:auto;padding:12px 12px 40px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.vs::-webkit-scrollbar{display:none}
.vsw .card{max-width:1100px;margin:0 auto 20px;padding:16px;border-radius:22px;background:var(--pcard);border:1px solid var(--sbd);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px)}
.vsw .card.msg{text-align:center;color:var(--ink2);padding:36px 16px}
.vsw h4{margin:0 0 6px;font:800 13.5px Cairo,Inter,sans-serif;color:var(--ink)}
.vsw .big{font:800 26px/1.15 Inter,Cairo,sans-serif}.vsw .sm{font:500 12px/1.5 Cairo,Inter,sans-serif;color:var(--ink2)}.vsw .big .sm{font-size:13px}
@keyframes vsIn{from{opacity:0}to{opacity:1}}
.vsw .ov2{position:absolute;inset:0;z-index:25;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,.45);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);animation:vsIn .25s ease-out}
#W.light .vsw .ov2{background:rgba(255,255,255,.4)}
.vsw .cmb{position:relative;box-sizing:border-box;width:min(1000px,100%);max-height:100%;overflow:auto;border-radius:24px;padding:18px 14px 14px;background:rgba(15,23,42,.94);color:#e2e8f0;border:1px solid rgba(148,163,184,.25);box-shadow:0 20px 60px rgba(0,0,0,.5);overscroll-behavior:contain;scrollbar-width:none;animation:vsPop .32s cubic-bezier(.2,.9,.3,1.15)}
#W.light .vsw .cmb{background:rgba(255,255,255,.97);color:#0f172a}
.vsw .cmb h4{color:inherit}.vsw .cmb .sm{color:inherit;opacity:.7}
@keyframes vsPop{from{opacity:0;transform:translateY(24px) scale(.94)}to{opacity:1;transform:none}}
.vsw .tdx{position:absolute;top:8px;inset-inline-end:10px;z-index:2;width:30px;height:30px;border:0;border-radius:50%;background:rgba(148,163,184,.18);color:inherit;font-size:1.2rem;line-height:1;cursor:pointer}
.vsw .cml{position:relative;overflow:auto;scrollbar-width:none}.vsw .cml::-webkit-scrollbar{display:none}
.vsw .ce{margin:0 0 12px;padding:10px;border-radius:16px;background:rgba(148,163,184,.1)}.vsw .ce .dt{margin-bottom:4px;color:inherit;opacity:.65;font:700 11px Inter,sans-serif;direction:ltr;text-align:start}
.vsw .grid{max-width:1100px;margin:0 auto 20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px 10px}.vsw .grid .card{margin:0}
.vsw .lists{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
@media(max-width:600px){.vsw .lists{grid-template-columns:1fr 1fr}.vsw .lists>:first-child{grid-column:1/-1}}
.vsw .earc{min-height:190px;padding:16px 14px 14px;border-radius:28px;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.18)}
.vsw .earh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}.vsw .earh h4{margin:0;font-size:14.5px}
.vsw .ear{width:38px;height:38px;flex:none;border-radius:50%;border:1px solid var(--gbd);background:var(--chip);color:var(--ink2);display:grid;place-items:center;padding:0;cursor:pointer;transition:background .35s,color .35s,border-color .35s}
.vsw .ear.on{background:rgba(52,211,153,.18);border-color:#34d399;color:#34d399}
.vsw .ear.shk{animation:vsShk .7s ease}.vsw .ear.cls{animation:vsCls .5s ease}
@keyframes vsShk{0%,100%{transform:rotate(0) scale(1)}15%{transform:rotate(-16deg) scale(1.12)}35%{transform:rotate(13deg) scale(1.12)}55%{transform:rotate(-8deg) scale(1.05)}75%{transform:rotate(4deg)}}
@keyframes vsCls{0%{transform:scale(1.1)}100%{transform:scale(1)}}
.vsw .lst{overflow:hidden}
.vsw .cap{display:block;box-sizing:border-box;width:100%;padding:9px 12px;margin:0 0 8px;border-radius:16px;background:rgba(148,163,184,.1);border:1px solid rgba(148,163,184,.22);text-align:center;font:600 13px Cairo,Inter,sans-serif;color:var(--ink)}
.vsw .cap .dt{display:block;margin-bottom:2px;color:var(--ink2);font:700 12px Inter,sans-serif}.vsw .cap .ct{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vsw .rp,.vsw .rl{margin:0 0 8px;padding:8px 12px;border-radius:12px;background:rgba(148,163,184,.1);font:500 13px/1.7 Cairo,Inter,sans-serif}.vsw .rl{padding-inline-start:30px}
.vsw .vx{cursor:pointer;border-radius:4px;color:#38bdf8}.vsw .vx:hover{background:rgba(56,189,248,.15)}.vsw .alk{color:#38bdf8}.vsw .vb{display:inline-block;width:1px;height:.9em;margin:0 8px;background:currentColor;opacity:.5;vertical-align:middle}
.vsw>.wp{position:absolute;left:50%;bottom:calc(18px + 54px + 16px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(92%,360px);z-index:40;box-sizing:border-box;padding:12px 14px;border-radius:16px;background:rgba(15,23,42,.97);color:#e2e8f0;border:1px solid rgba(148,163,184,.3);box-shadow:0 12px 36px rgba(0,0,0,.45)}
#W.light .vsw>.wp{background:#fff;color:#0f172a;border-color:rgba(15,23,42,.15)}
.wpw{font-weight:700;margin-bottom:8px;text-align:center;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.wpr{display:flex;align-items:center;gap:8px}
.wpb{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:#34d399;color:#06281b;cursor:pointer;display:flex;align-items:center;justify-content:center}
.vsw .wp input[type=range]{flex:1;min-width:0;accent-color:#34d399}.wpt{flex:none;font-size:.68rem;opacity:.75;font-variant-numeric:tabular-nums}.wpn{flex:none;font-size:.68rem;opacity:.6}.wpm{font-size:.82rem;text-align:center;opacity:.85}
.vsw>.fab{inset-inline-end:auto;right:auto;left:18px;width:54px;height:54px;border-radius:50%;background:#34d399;color:#06281b;box-shadow:0 8px 22px rgba(52,211,153,.4);-webkit-tap-highlight-color:transparent;outline:0}
.vsw>.fab:hover,.vsw>.fab:active,.vsw>.fab:focus,.vsw>.fab:focus-visible,.vsw>.fab.pop{background:#34d399;color:#06281b;outline:0}
.vsw .ov2{align-items:stretch;padding:12px 12px calc(18px + 54px + 12px + env(safe-area-inset-bottom))}
.vsw .ov2 .cmb,.vsw .ov2 .qsb{width:100%;height:100%;max-height:100%}
.vsw .ov2.fchoose{align-items:center;padding:16px}
.vsw .ov2.fchoose .cmb,.vsw .ov2.fchoose .fcb{height:auto}
.vsw .stab{position:relative}.vsw .rdt{position:absolute;top:6px;right:8px;width:9px;height:9px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px rgba(15,23,42,.6)}
.vsw .ce{text-align:left}
.vsw .lists.one{max-width:560px}
.vsw>.qplus{position:absolute;top:14px;right:14px;z-index:6;width:34px;height:34px;padding:0;border-radius:50%;border:1px solid var(--gbd);background:var(--chip);color:var(--ink2);display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:scale .6s var(--ease),color .3s,border-color .3s,box-shadow .3s}
.vsw>.qplus svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;transition:rotate .6s var(--ease)}
@media(hover:hover){.vsw>.qplus:hover{scale:1.1;color:#34d399;border-color:#34d399;box-shadow:0 0 14px rgba(52,211,153,.35)}.vsw>.qplus:hover svg{rotate:90deg}}
.vsw>.qplus:active{scale:.92;transition:scale .3s ease-out}
.vsw .qsb{position:relative;box-sizing:border-box;width:min(520px,100%);max-height:100%;overflow:auto;border-radius:24px;padding:20px 16px 16px;background:#17171a;color:#e2e8f0;border:1px solid rgba(148,163,184,.25);box-shadow:0 20px 60px rgba(0,0,0,.5);overscroll-behavior:contain;scrollbar-width:none;animation:vsPop .32s cubic-bezier(.2,.9,.3,1.15)}
#W.light .vsw .qsb{background:rgba(255,255,255,.97);color:#0f172a}
.vsw .qsb::-webkit-scrollbar{display:none}
.vsw .qsb h4{margin:0 0 4px;font:800 16px Cairo,Inter,sans-serif;color:inherit;text-align:center}
.vsw .qd{text-align:center;font:700 12.5px Cairo,Inter,sans-serif;opacity:.75;margin-bottom:10px}
.vsw .qi{text-align:center;font:700 13.5px Cairo,Inter,sans-serif;margin-bottom:4px}.vsw .qi b{color:#34d399}.vsw .qi.warn{color:#fbbf24}
.vsw .qi2{text-align:center;font:600 11.5px Cairo,Inter,sans-serif;opacity:.6;margin-bottom:10px}
.vsw .qn{display:flex;align-items:center;justify-content:center;gap:10px;margin:8px 0 10px;font:700 12.5px Cairo,Inter,sans-serif}
.vsw .qn input{width:84px;height:38px;border-radius:12px;border:1px solid rgba(148,163,184,.35);background:rgba(148,163,184,.12);color:inherit;text-align:center;font:800 15px Inter,sans-serif;outline:0}.vsw .qn input:focus{border-color:#34d399}
.vsw .qtip{margin:0 0 12px;padding:9px 12px;border-radius:14px;background:rgba(52,211,153,.1);border:1px solid rgba(52,211,153,.3);font:600 12px/1.6 Cairo,Inter,sans-serif;text-align:center}
.vsw .qr{display:flex;align-items:stretch;gap:8px;margin-bottom:8px}
.vsw .qb{flex:none;align-self:center;width:26px;height:26px;border-radius:50%;border:1px solid rgba(52,211,153,.6);display:flex;align-items:center;justify-content:center;font:800 12px Inter,sans-serif;color:#34d399}
.vsw .qf{flex:1;min-width:0;display:grid;grid-template-columns:1fr 1fr;border-radius:16px;border:1px solid rgba(148,163,184,.35);background:rgba(148,163,184,.1);overflow:hidden}
.vsw .qp{min-height:46px;padding:10px 12px;border:0;background:transparent;color:inherit;opacity:.55;font:600 13px/1.5 Cairo,Inter,sans-serif;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .3s,opacity .3s}
.vsw .qp.has{opacity:1;font-weight:700}.vsw .qp+.qp{border-left:1px solid rgba(148,163,184,.35)}
@media(hover:hover){.vsw .qp:hover{background:rgba(148,163,184,.16)}}
.vsw .qrm{flex:none;align-self:center;width:26px;height:26px;padding:0;border:0;border-radius:50%;background:rgba(148,163,184,.18);color:inherit;cursor:pointer;font-size:15px;line-height:1}
.vsw .qadd{display:block;width:100%;height:40px;margin:4px 0 12px;border-radius:14px;border:1.5px dashed rgba(148,163,184,.45);background:transparent;color:inherit;font:700 13px Cairo,Inter,sans-serif;cursor:pointer}
.vsw .qact{display:flex;flex-direction:column;gap:8px}
.vsw .qbtn{height:42px;border-radius:14px;border:0;font:800 13.5px Cairo,Inter,sans-serif;cursor:pointer;background:#34d399;color:#06281b}.vsw .qbtn.g{background:rgba(148,163,184,.18);color:inherit}.vsw .qbtn:disabled{opacity:.35;cursor:default}
.vsw .qe{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:vsIn .2s ease-out}
.vsw .qeb{width:min(420px,100%);box-sizing:border-box;padding:18px 16px 14px;border-radius:20px;background:#1f1f24;color:#e2e8f0;border:1px solid rgba(148,163,184,.25);box-shadow:0 16px 44px rgba(0,0,0,.5);animation:vsPop .3s cubic-bezier(.2,.9,.3,1.15)}
#W.light .vsw .qeb{background:#fff;color:#0f172a}
.vsw .qeb h5{margin:0 0 10px;font:800 13.5px Cairo,Inter,sans-serif;text-align:center}
.vsw .qeb textarea{width:100%;box-sizing:border-box;min-height:84px;padding:11px 12px;border-radius:14px;border:1px solid rgba(148,163,184,.35);background:rgba(148,163,184,.1);color:inherit;font:600 15px/1.5 Cairo,Inter,sans-serif;outline:0;resize:none}.vsw .qeb textarea:focus{border-color:#34d399}
.vsw .qeb p{margin:0 0 14px;text-align:center;font:700 14px/1.7 Cairo,Inter,sans-serif}.vsw .qeb .qact{margin-top:12px}.vsw .qeb p+.qact{margin-top:0}
.vsw .qm{min-height:18px;margin-top:8px;text-align:center;color:#f87171;font:600 12px Cairo,Inter,sans-serif}
.vsw .qok{width:54px;height:54px;margin:8px auto 10px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(52,211,153,.18);color:#34d399;font-size:28px}
.vsw .lists.stack{display:flex;flex-direction:column;gap:20px;width:100%;max-width:560px;margin:auto}
.vsw .lists.stack>.card{width:100%;margin:0}
.vs:has(>.lists.stack){display:flex;flex-direction:column}
.vsw .sm{font:500 12px/1.5 Cairo,Inter,system-ui,sans-serif;color:var(--ink2)}
.vsw .show{width:min(760px,100%);margin:0 auto;padding:0 2px 110px;box-sizing:border-box}
.vsw .stop{position:sticky;top:0;z-index:5;display:flex;flex-direction:row;direction:ltr;align-items:center;justify-content:center;gap:8px;padding:6px 0 16px;background:linear-gradient(var(--appbg,#0b0b0f) 75%,transparent)}
.vsw .searb{flex:none;display:flex;align-items:center;justify-content:center;width:38px;min-height:38px;margin:0}
.vsw .stabs{display:flex;gap:8px;padding:6px;border-radius:18px;background:rgba(148,163,184,.12);flex:1 1 auto;min-width:0;max-width:none;margin-inline:auto;justify-content:center}
.vsw .stab{flex:1 1 auto;min-width:0;white-space:nowrap;padding:0 12px;height:42px;border:0;border-radius:13px;background:transparent;color:inherit;opacity:.7;font:800 14px Cairo,Inter,sans-serif;cursor:pointer;transition:background .2s,opacity .2s}
.vsw .stab.on{opacity:1;background:var(--chip,rgba(148,163,184,.22));box-shadow:0 2px 10px rgba(0,0,0,.15)}
.vsw .shead{margin:0;text-align:center;font-size:15px}
.vsw .cml.sl{overflow:visible;max-height:none}
.vsw .sl .ce{margin:0 0 10px;padding:12px 14px;border-radius:18px;background:rgba(148,163,184,.08);border:0}
.vsw .sl .ce.mine{cursor:pointer}
.vsw .sl .none{text-align:center;padding:40px 10px}
.vsw .own .ownt{font:500 15px/1.8 Cairo,Inter,sans-serif;white-space:pre-wrap;word-wrap:break-word}
.vsw .own .ownt ul,.vsw .own .ownt ol{padding-inline-start:24px;margin:4px 0}
.vsw .own .ownt ul.ck{list-style:none;padding-inline-start:4px}.vsw .own .ownt ul.ck li::before{content:'☐ '}.vsw .own .ownt ul.ck li.done{text-decoration:line-through;opacity:.6}.vsw .own .ownt ul.ck li.done::before{content:'☑ '}
.vsw .own .owni{display:block;width:100%;height:auto;border-radius:12px;margin-top:8px}
.vsw .sl .rp,.vsw .sl .rl,.vsw .sl .cap{background:none;border:0;padding-inline:0}
.vsw>.fab{position:absolute;z-index:30;bottom:calc(18px + env(safe-area-inset-bottom));inset-inline-end:18px;width:58px;height:58px;border:0;border-radius:20px;padding:0;cursor:pointer;display:grid;place-items:center;color:#06281b;background:linear-gradient(140deg,#6ee7b7,#34d399 55%,#10b981);box-shadow:0 10px 28px rgba(16,185,129,.42),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
.vsw>.fab svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;transition:rotate .45s ease}
.vsw>.fab:active{transform:scale(.9)}.vsw>.fab.pop svg{rotate:90deg}
@media(hover:hover){.vsw>.fab:hover{transform:translateY(-2px) scale(1.05)}}
.vsw .fchoose{display:flex;align-items:flex-end;justify-content:center;padding:16px 16px calc(92px + env(safe-area-inset-bottom))}
.vsw .fcb{display:flex;flex-direction:column;gap:8px;width:min(360px,100%)}
.vsw .fcb button{height:50px;border:0;border-radius:16px;background:#1f1f24;color:#ececf1;font:800 14px Cairo,Inter,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35)}
#W.light .vsw .fcb button{background:#fff;color:#16161a}
.vsw .who{margin-inline-start:6px;padding:1px 8px;border-radius:999px;background:rgba(56,189,248,.15);color:#38bdf8;font-size:10.5px}.vsw .who.tr{background:rgba(251,191,36,.15);color:#fbbf24}
.vsw>.ltoast{position:absolute;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translate(-50%,10px);opacity:0;pointer-events:none;z-index:31;width:max-content;max-width:calc(100% - 40px);padding:10px 16px;border-radius:14px;background:#1f1f24;color:#ececf1;font:700 13px/1.6 Cairo,Inter,sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35);transition:opacity .25s,transform .25s}
.vsw>.ltoast.on{opacity:1;transform:translate(-50%,0)}
.vsw>.fab{width:48px!important;height:48px!important;border-radius:50%!important;background:#34d399!important;color:#06281b!important;left:18px!important;right:auto!important;inset-inline-end:auto!important;box-shadow:0 6px 18px rgba(52,211,153,.4)!important}
.vsw>.fab svg{width:22px;height:22px}
.vsw .cml.sl{padding-top:20px}
.vsw .sl .ce{margin:0 0 14px;padding:12px 14px;border-radius:16px;background:rgba(148,163,184,.17);text-align:left}
.vsw .sl .ce>.dt{text-align:center!important;opacity:.75;margin-bottom:8px}
.vsw .wh{direction:ltr;display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;align-items:start}.vsw .wh .e{text-align:left;font:700 15px/1.6 Inter,sans-serif;overflow-wrap:anywhere}.vsw .wh .a{text-align:right;font:500 13px/1.7 Cairo,sans-serif;opacity:.85;overflow-wrap:anywhere}
.vsw .wh .vx{cursor:pointer}
.vsw .ce .wp,.vsw .dni .wp{position:static;display:block;margin-top:10px;padding:8px 10px;border-radius:12px;background:rgba(148,163,184,.16);color:inherit;border:0;box-shadow:none;grid-column:1/-1;direction:ltr}
.vsw .ce .wp .wpw{display:none}
.vsw .wpb.sm{width:auto;min-width:34px;padding:0 9px;font:800 12px Inter,sans-serif}
.vsw .ce.fresh{box-shadow:0 0 0 2px rgba(56,189,248,.7),0 0 16px rgba(56,189,248,.45)}
.vsw .vmode{display:inline-flex;align-items:center;gap:3px;margin-inline-start:8px;color:#34d399;font:700 11px Cairo,Inter,sans-serif;vertical-align:middle}.vsw .vmode svg,.vsw .vedit svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vsw .cact{display:flex;align-items:center;gap:6px;margin-top:8px}.vsw .cact button{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;color:inherit;opacity:.6;padding:5px 7px;border-radius:99px;cursor:pointer;font:700 11px Cairo,Inter,sans-serif}.vsw .cact button.ok{color:#34d399;opacity:1}.vsw .cact svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vsw .vedit{border:0;background:transparent;color:inherit;opacity:.75;padding:2px 4px;margin-inline-start:4px;vertical-align:middle;cursor:pointer}
.vsw .cdel{float:inline-end;margin-inline-start:8px;width:22px;height:22px;border:1px solid rgba(248,113,113,.6);border-radius:50%;background:rgba(248,113,113,.15);color:#f87171;font-size:11px;line-height:1;padding:0;cursor:pointer}
.vsw .admc{display:block;width:100%;box-sizing:border-box;margin:0 0 14px;padding:9px 12px;border-radius:16px;border:1px dashed #f59e0b;background:rgba(245,158,11,.1);color:#f59e0b;font:800 13px Cairo,Inter,sans-serif;cursor:pointer;text-align:center}
.vsw .nw{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.vsw .ear,.vsw .searb{display:none!important}
.vsw .stabs,.vsw .stop{justify-content:center!important}
.vsw .ce .wp,.vsw .dni .wp{margin-top:16px}
.vsw .wp.in{position:static;transform:none;display:block;width:100%;box-sizing:border-box;margin:5px 0 14px!important;padding:8px 10px;border-radius:12px;background:rgba(148,163,184,.16);color:inherit;border:0;box-shadow:none;direction:ltr;left:auto;bottom:auto}
.vsw .ce:has(+ .wp.in){margin-bottom:0!important}
.vsw .dnl>.dni:has(+ .wp.in)+.wp.in{margin-top:-7px!important}
.vsw .dnl>.wp.in{margin-bottom:0!important}
.vsw .ce,.vsw .sl .ce{margin-bottom:14px!important}   /* #W * resets margins (id specificity), so the gap between cells needs !important */
.vsw .wp .wpd{min-width:38px;width:38px;height:38px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:50%}
.vsw .wpdc{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}.vsw .wpdc .prb{font:800 13px Cairo,Inter,sans-serif;padding:8px 14px}
.vsw .ce .wp .wpb,.vsw .dni .wp .wpb{border:1px solid #34d399;background:rgba(52,211,153,.18);color:#34d399}
.vsw .wp .prx{margin-top:8px}.vsw .wp .prr{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.vsw .wp .prb{display:inline-flex;align-items:center;gap:5px;border:1px solid #34d399;background:rgba(52,211,153,.16);color:#34d399;border-radius:999px;padding:6px 12px;font:800 12px Cairo,Inter,sans-serif;cursor:pointer}
.vsw .wp .prb.rd{background:rgba(239,68,68,.2);border-color:#ef4444;color:#f87171}
.vsw .wp .prb.pulse{animation:prp 1.2s ease-in-out infinite}@keyframes prp{0%,100%{box-shadow:0 0 0 0 rgba(52,211,153,.6)}50%{box-shadow:0 0 0 7px rgba(52,211,153,0)}}
.vsw .wp .prm{margin-top:8px;font:600 11.5px/1.7 Cairo,Inter,sans-serif;text-align:center;opacity:.85}
.vsw .mixbar{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end;margin-top:6px}.vsw .mixbar button{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;padding:0;border:1px solid rgba(52,211,153,.6);background:rgba(52,211,153,.14);color:#34d399}.vsw .mixbar .mixs.on{background:#facc15;color:#111;border-color:#facc15}.vsw .mhl{background:rgba(52,211,153,.4);border-radius:5px}.vsw .msel{background:rgba(250,204,21,.45);border-radius:5px;outline:1px solid #facc15}.vsw .msm .e .w,.vsw .msm .e .mw{cursor:pointer}.vsw .mixpop{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px}.vsw .mixpb{background:#1b1f2b;color:#ece8df;border-radius:20px;padding:20px;max-width:320px;text-align:center;font:700 15px/1.8 Cairo,sans-serif}.vsw .mixpi{width:46px;height:46px;margin:0 auto 8px;border-radius:50%;display:grid;place-items:center;background:rgba(52,211,153,.18);color:#34d399;animation:mxp 1.2s ease-in-out infinite}.vsw .mixok{margin-top:8px;padding:10px 26px;border:0;border-radius:12px;background:#34d399;color:#06281b;font:800 14px inherit}@keyframes mxp{50%{transform:scale(1.15)}}
.vsw .ccnt{font:600 11px Cairo,Inter,sans-serif;opacity:.45;margin:-2px 0 4px;text-align:start}@media(max-width:640px){.vsw .show{padding-inline:0}.vsw .sl .ce{margin-inline:auto}}`;

    function render(b) {
      stop();
      b.innerHTML = '<style>' + CSS + (window.ThabitNoteEditor ? ThabitNoteEditor.VCSS : '') + defs().map(d => d.css || '').join('') + '</style><div class="vsw"><div class="vs"></div></div>';
      wrap = b.querySelector('.vsw'); root = b.querySelector('.vs'); lastLang = lg();
      fab();   /* one "+" near the thumb on every list */
      wrap.addEventListener('click', e => {
        const t = e.target.closest ? e.target.closest('.mixb, .mixs, .msm .e .w, .msm .e .mw') : null; if (!t) return;
        e.stopPropagation(); e.preventDefault(); const c = t.closest('.dni, .ce');
        if (t.classList.contains('mixb')) { const onlySel = c.classList.contains('msm'); mxPlay(c, onlySel).then(ok => { if (!ok) mxToast('مفيش نطق مسجّل للكلمات دي'); }); }
        else if (t.classList.contains('mixs')) { const on = c.classList.toggle('msm'); t.classList.toggle('on', on); if (!on) c.querySelectorAll('.msel').forEach(x => x.classList.remove('msel')); else mxToks(c); }
        else t.classList.toggle('msel');
      }, true);
      wrap.addEventListener('click', e => {
        const q = s => (e.target.closest ? e.target.closest(s) : null);
        let x;
        { const wpe = wrap.querySelector('.wp'); if (wpe && !q('.wp') && !q('.vx')) { prStopLoop(); const hc = wpe.closest('.ce,.dni'); if (!(hc && hc.contains(e.target))) wpClose(); else prUi(wpe); } }
        if (q('.wp') && prClick(e, q)) return;
        if ((x = q('.vepick'))) { e.stopPropagation(); window.__VE.pickWords(x.dataset.k, +x.dataset.n); return; }
        if ((x = q('.ear'))) {   /* turn the pronunciation on (green + a little shake) or off */
          e.stopPropagation(); const k = x.dataset.ear, on = !earOn(k); earSet(k, on); if (on) preloadRec();
          x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); x.classList.remove('shk', 'cls'); void x.offsetWidth; x.classList.add(on ? 'shk' : 'cls'); setTimeout(() => x.classList.remove('shk', 'cls'), 1100); setTimeout(paint, 450); return;
        }
        if ((x = q('.vx'))) { e.preventDefault(); wpOpen(x.dataset.word, x.dataset.url, x); return; }
        if (q('.wp') || q('.nw')) return;
        if ((x = q('.admc'))) { e.stopPropagation(); admAdd(); return; }
        if ((x = q('.stab'))) { if (TAB !== x.dataset.tab) { TAB = x.dataset.tab; SEEN.add(TAB); wpClose(); paint(); if (root) root.scrollTop = 0; } return; }
        if ((x = q('.cdel'))) { e.stopPropagation(); const V = window.__VE, id = x.dataset.id; if (V && V.yesno) V.yesno('تمسح الخانة دي من عند الطالب؟').then(async ok => { if (!ok) return; try { await V.api('trainee_notes?id=eq.' + id, 'PATCH', { deleted_at: new Date().toISOString() }); const chk = await V.api('trainee_notes?id=eq.' + id + '&select=deleted_at'); if (chk && chk[0] && !chk[0].deleted_at) throw new Error('الحذف ما اتنفّذش'); OWN = OWN.filter(n => String(n.id) !== String(id)); paint(); load(true); } catch (er) { alert('❌ ' + er.message); } }); return; }
        if ((x = q('.sl .ce'))) { if (x.dataset.cid) { markSeen(x.dataset.cid); x.classList.remove('fresh'); } if (x.classList.contains('wown') && window.__VE && window.__VE.wordsAdd) { const it = (LISTS[TAB] || [])[+x.dataset.n]; window.__VE.wordsAdd(it && it.own); return; } }
        if ((x = q('.cacp'))) { const t = cellText(x.closest('.ce')); if (!t) return; copyText(t).then(ok => { if (!ok) return; x.classList.add('ok'); x.querySelector('span').textContent = lg() === 'ar' ? 'تم النسخ' : 'Copied'; x.querySelector('svg').innerHTML = '<path d="M5 12.5l4.5 4.5L19 7.5"/>'; setTimeout(() => { x.classList.remove('ok'); x.querySelector('span').textContent = ''; x.querySelector('svg').innerHTML = '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>'; }, 1800); }); return; }
        if ((x = q('.casw'))) { const t = cellText(x.closest('.ce')); if (!t) return; if (navigator.share) { navigator.share({ text: t }).catch(() => { }); } else { window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); } return; }
        if ((x = q('.vedit'))) { const c = x.closest('.ce'), it = c && (LISTS[TAB] || [])[+c.dataset.n]; if (it && it.own) { if (it.own.locked && !window.__VE) lockMsg(c); else editCell(it.own); } return; }
        if (q('.sl .ce.mine')) return;
        if ((x = q('.scrv'))) { x.classList.toggle('scrz'); return; }
        if (q('.cm')) { if (q('.cmx') || !q('.cmb')) closeCm(); else if (!q('.wp')) wpClose(); return; }
        if ((x = q('.earc'))) { const c = q('.cap'); openCm(x.dataset.key, c ? +c.dataset.n : 0); return; }
      });
      let lp = null, lx = 0, ly = 0; const lpc = () => { clearTimeout(lp); lp = null; };
      wrap.addEventListener('pointerdown', e => {
        const n = e.target.closest && e.target.closest('.nw'); if (!n || !window.__VE || !window.__VE.wordMenu) return; lpc(); lx = e.clientX; ly = e.clientY;
        lp = setTimeout(() => { lp = null; const c = n.closest('.ce'), it = c && (LISTS[TAB] || [])[+c.dataset.n]; window.__VE.wordMenu(n.dataset.w, TAB, it ? it.date : todayY()); }, 520);
      });
      wrap.addEventListener('pointermove', e => { if (lp && (Math.abs(e.clientX - lx) > 8 || Math.abs(e.clientY - ly) > 8)) lpc(); });
      ['pointerup', 'pointercancel', 'scroll'].forEach(ev => wrap.addEventListener(ev, lpc, true));
      wrap.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.nw')) e.preventDefault(); });
      wrap.addEventListener('keydown', e => {
        if (e.key === 'Escape') { closeCm(); return; }
        if (e.key !== 'Enter' && e.key !== ' ') return; const x = e.target.closest && e.target.closest('.vx'); if (x) { e.preventDefault(); wpOpen(x.dataset.word, x.dataset.url, x); }
      });
      onResize = () => fitOwn(); window.addEventListener('resize', onResize); onVR = () => { WI.ix = null; REC.by = null; load(true); }; window.addEventListener('thve-refresh', onVR);
      try { const W = ctx.W; if (W && window.MutationObserver) { mo = new MutationObserver(() => { if (lg() !== lastLang) { lastLang = lg(); paint(); } }); mo.observe(W, { attributes: true, attributeFilter: ['dir', 'class'] }); } } catch (e) { }
      if (D) { paint(); load(true); } else load();   /* cached data shows at once, fresh data replaces it quietly */
    }
    function stop() {
      closeCm(); wpClose(); mxStop();
      if (onResize) { window.removeEventListener('resize', onResize); onResize = null; } if (onVR) { window.removeEventListener('thve-refresh', onVR); onVR = null; }
      if (mo) { mo.disconnect(); mo = null; } wrap = null; root = null; loadId++;
    }
    return { render: render, stop: stop, full: function () { return true; } };
    }
  };
})();
