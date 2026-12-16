/* =====================================================================
   SIDEBAR BUTTON: ydict  (قاموسك / Your Dictionary)
   الملف ده هو الزرار كله: الأيقونة + الاسم (EN/AR) + الشاشة بتاعته.
   الشاشة = كارت "الكلمات والأصوات" + جهاز النطق (دوس على كلمة تسمع نطقها).
   (اتنقلوا هنا من العلامات الحيوية. الكود المشترك بتاعهم في js/buttons/lists-core.js)

   لازم يتحط في فولدر js/buttons/، وبيتحمّل قبل الـscript الرئيسي:  <script src="js/buttons/btn-ydict.js"></script>
   ومعاه js/buttons/lists-core.js (لازم يكون موجود ومتحمّل في home.html).
   ===================================================================== */
(function () {
  window.ThabitBtn = window.ThabitBtn || {};
  window.ThabitBtn.ydict = function (ctx) {
    /* ---- identity: icon + names ---- */
    const ICON = '<path d="M12 6.5C10.4 5.2 8.2 4.6 4.5 4.8v13.2c3.7-.2 5.9.4 7.5 1.7 1.6-1.3 3.8-1.9 7.5-1.7V4.8c-3.7-.2-5.9.4-7.5 1.7z"/><path d="M12 6.5v13.2"/><path d="M15.9 8.2l.55 1.15 1.25.18-.9.88.22 1.25-1.12-.6-1.12.6.22-1.25-.9-.88 1.25-.18z" fill="currentColor" stroke="none"/>';
    ctx.IC.ydict = ICON;
    ctx.STR.en.i_ydict = 'Your Dictionary'; ctx.STR.ar.i_ydict = 'قاموسك';
    ctx.STR.en.ydictMsg = 'All your important words that you can practise and improve your pronunciation of over time will be collected here, so that, with time, you have a dictionary built especially for you.'; ctx.STR.ar.ydictMsg = 'ستجد هنا جميع كلماتك المهمة التي يمكنك التدرّب عليها وتحسين نطقها مع الوقت، وستُطلب منك هنا، بحيث يتكوّن لديك مع الوقت قاموس مبنيّ خصيصًا لك أنت.';

    /* ---- the screen ---- */
    const L = window.ThabitLists;
    /* ---- Look up: a small search bar; suggestions come ONLY from words that already have a recording ---- */
    if (L && !window.__thLkInit) {
      window.__thLkInit = 1;
      const AR = () => (typeof thDetectLang === 'function' ? thDetectLang() : 'ar') === 'ar';
      const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const clean = v => (window.__thClean ? window.__thClean(v) : String(v || '').toLowerCase().trim());
      const SENT = new Set();
      window.thLkIn = async function (inp) {
        const box = inp.closest('.lkp'), sg = box.querySelector('.lks'), rs = box.querySelector('.lkr'); if (!box || !window.__thWiGet) return;
        const ix = await window.__thWiGet().catch(() => null); if (!ix) return;
        const parts = String(inp.value).split(/[,\n;،]+/); const lastRaw = parts[parts.length - 1] || '';
        const found = [], miss = [];
        parts.forEach((p, pi) => {
          const t = clean(p); if (!t) return; if (pi === parts.length - 1 && !/\s$/.test(inp.value) && !ix.map.has(t) && t.length < 12 && pi === parts.length - 1 && !/[,;\n]\s*$/.test(inp.value) && false) return;
          const toks = t.split(' '); let i = 0;
          while (i < toks.length) { let hit = null; for (let L = Math.min(ix.max, toks.length - i); L >= 1 && !hit; L--) { const e = ix.map.get(toks.slice(i, i + L).join(' ')); if (e) hit = { L, e }; } if (hit) { found.push(hit.e); i += hit.L; } else { const w = toks[i]; if (w.length >= 1 && !(pi === parts.length - 1 && w === toks[toks.length - 1] && !/\s$/.test(inp.value) && [...ix.map.keys()].some(k => k.startsWith(w) && k !== w))) miss.push(w); i++; } }
        });
        const q = clean(lastRaw).split(' ').pop(); let sug = [];
        if (q && q.length >= 1 && !/\s$/.test(inp.value)) { for (const [k, v] of ix.map) { if (k.startsWith(q) && k !== q) { sug.push(v); if (sug.length > 40) break; } } sug.sort((a, b) => a.word.length - b.word.length || a.word.localeCompare(b.word)); sug = sug.slice(0, 8); }
        sg.innerHTML = sug.map(s => '<button type="button" class="lksg" data-w="' + esc(s.word) + '" onclick="thLkPick(this)">' + esc(s.word) + '</button>').join('');
        const seen = new Set(), fu = found.filter(f => { const k = clean(f.word); if (seen.has(k)) return false; seen.add(k); return true; });
        rs.innerHTML = fu.map(f => '<div class="lkw"><span class="w" data-w="' + esc(f.word) + '" data-u="' + esc(f.url) + '" onclick="thLkPlay(this)">' + esc(f.word) + '</span><button type="button" class="lkh" aria-label="favorite" data-w="' + esc(f.word) + '" onclick="thLkFav(this)">\u2665</button></div>').join('')
          + (fu.length > 1 ? '<button type="button" class="lkall" onclick="thLkAll(this)">\u25B6 ' + (AR() ? 'شغّل الكل' : 'Play all') + '</button>' : '')
          + [...new Set(miss)].map(w => '<div class="lkm"><span dir="ltr">' + esc(w) + '</span><button type="button" data-w="' + esc(w) + '" onclick="thLkMiss(this)">' + (SENT.has(w) ? (AR() ? 'اتبعت ✓' : 'Sent ✓') : (AR() ? 'ابعت report missing' : 'Send report missing')) + '</button></div>').join('');
      };
      window.thLkPick = function (b) { const box = b.closest('.lkp'), inp = box.querySelector('.lkq'), parts = inp.value.split(/([,\n;،]+)/); let last = parts.length - 1; const lw = parts[last].split(/\s+/); lw[lw.length - 1] = b.dataset.w; parts[last] = lw.join(' '); inp.value = parts.join('') + ' '; window.thLkIn(inp); inp.focus(); };
      window.thLkFav = async function (b) { b.disabled = true; try { const r = await window.__thFav(b.dataset.w, ''); b.classList.add('on'); b.title = r === 'dup' ? 'already' : 'added'; } catch (e) { b.disabled = false; } };
      window.thLkAll = function (b) { const us = [...b.closest('.lkp').querySelectorAll('.lkr .w[data-u]')].map(x => x.dataset.u); let i = 0; const next = () => { if (i >= us.length) return; const a = new Audio(us[i++]); a.onended = next; a.onerror = next; a.play().catch(next); }; next(); };
      /* a found word always has a real recording (that's what "found" means here) — play it, never robotic TTS */
      window.thLkPlay = function (el) { const u = el.dataset.u; if (!u) return; try { const a = new Audio(u); a.play().catch(() => {}); } catch (e) {} };
      window.thLkMiss = async function (b) { b.disabled = true; try { await window.__thRpc('trainee_report_missing', { p_word: b.dataset.w }); SENT.add(b.dataset.w); b.textContent = AR() ? 'اتبعت ✓' : 'Sent ✓'; } catch (e) { b.disabled = false; } };
      L.add({
        key: 'lookup', noear: true, title: { en: 'Look up', ar: 'Look up' }, none: { en: '', ar: '' },
        css: '.vsw .lkp{display:flex;flex-direction:column;gap:12px;direction:ltr}.vsw .lkq{width:100%;box-sizing:border-box;padding:10px 14px;border-radius:12px;border:1px solid rgba(148,163,184,.35);background:rgba(148,163,184,.08);color:inherit;font:600 15px Inter,sans-serif;outline:0}.vsw .lks{display:flex;flex-wrap:wrap;gap:8px;min-height:6px}.vsw .lksg{border:0;border-radius:99px;padding:6px 14px;background:rgba(148,163,184,.16);color:inherit;font:600 14px Inter,sans-serif;cursor:pointer}.vsw .lkr{display:flex;flex-direction:column;gap:10px}.vsw .lkw{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;background:rgba(148,163,184,.1)}.vsw .lkw .w{font:700 17px Inter,sans-serif;cursor:pointer}.vsw .lkh{border:0;background:transparent;color:rgba(148,163,184,.8);font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}.vsw .lkh.on{color:#f43f5e}.vsw .lkall{align-self:flex-start;border:0;border-radius:99px;padding:8px 16px;background:#34d399;color:#06281b;font:800 13px Inter,sans-serif;cursor:pointer}.vsw .lkm{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:14px;border:1px dashed rgba(148,163,184,.4);opacity:.9}.vsw .lkm button{border:0;border-radius:99px;padding:6px 12px;background:rgba(245,158,11,.2);color:#f59e0b;font:700 12px Cairo,Inter,sans-serif;cursor:pointer}',
        list: () => Promise.resolve([{ date: '' }]),
        preview: () => 'Look up',
        body: () => '<div class="lkp"><input class="lkq" type="text" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (AR() ? 'اكتب كلمة…' : 'Type a word…') + '" oninput="thLkIn(this)"><div class="lks"></div><div class="lkr"></div></div>'
      });
    }
    if (L) L.add({ key: 'dialogues', title: { en: 'Collection', ar: 'التجميع' }, none: { en: 'Nothing collected yet', ar: 'لسه مفيش تجميعات' } });
    /* دندنة: كل يوم خلية (الجمل اللي اتبعتت له اليوم ده)، من أول يوم، من غير فلتر */
    if (L && !window.__thDndList) {
      window.__thDndList = 1;
      const FK = 'thDndFav', favGet = () => { try { return JSON.parse(localStorage.getItem(FK) || '[]') } catch (e) { return [] } };
      window.__thDndFavHas = id => favGet().some(f => String(f.id) === String(id));
      window.thDndFav = b => { const id = b.dataset.id; let a = favGet(); const on = a.some(f => String(f.id) === String(id)); a = on ? a.filter(f => String(f.id) !== String(id)) : [{ id: id, t: b.dataset.t, ar: b.dataset.ar || '', a: b.dataset.a || '' }].concat(a); try { localStorage.setItem(FK, JSON.stringify(a)) } catch (e) { } document.querySelectorAll('[data-dfv="' + id + '"]').forEach(x => { x.textContent = on ? '♡' : '♥'; x.style.color = on ? '' : '#f43f5e' }) };
      L.add({
        key: 'dandana', noear: true,
        title: { en: 'Dandana', ar: 'دندنة' },
        none: { en: 'No sentences yet', ar: 'لسه مفيش جمل' },
        css: '.vsw .dnl{display:flex;flex-direction:column;gap:12px}.vsw .dni{direction:ltr;display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;padding:12px;border-radius:14px;background:rgba(148,163,184,.1)}.vsw .dni.two{grid-template-columns:1fr 1fr}.vsw .dni .e{font:700 15px/1.6 Inter,sans-serif;text-align:left}.vsw .dni .a{font:500 13px/1.6 Cairo,sans-serif;opacity:.85;text-align:right}.vsw .dni .ctl{grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap}.vsw .dni .ctl button{min-width:44px;height:36px;padding:0 14px;border:0;border-radius:999px;background:rgba(148,163,184,.2);color:inherit;font:800 13px Cairo,Inter,sans-serif;cursor:pointer}.vsw .dni .ctl .g{background:#34d399;color:#06281b}.vsw .dni.td{background:rgba(52,211,153,.16);box-shadow:inset 0 0 0 1px rgba(52,211,153,.55)}.vsw .dni:has(.dpl) .ctl .dnr{display:none}.vsw .dni .dpl{grid-column:1/-1;display:flex;align-items:center;gap:8px;direction:ltr}.vsw .dni .dpl .dps{flex:1;accent-color:#34d399}.vsw .dni .dpl .tm{font:700 11px Inter,sans-serif;opacity:.7;min-width:34px}.vsw .dni .w{cursor:pointer;border-bottom:1px dotted rgba(148,163,184,.6)}',
        fresh: (list, today) => list.some(x => x.date === today && ((x.items || []).length + (x.rev || []).length > 0)),
        list: (D, api) => Promise.all([api.rpc('trainee_dandana_history', { p_token: api.tok() }).catch(() => []), api.rpc('trainee_dandana_today', { p_token: api.tok() }).catch(() => null)]).then(r => {
          const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), m = new Map();
          (Array.isArray(r[0]) ? r[0] : []).forEach(x => m.set(String(x.day).slice(0, 10), { date: String(x.day).slice(0, 10), items: x.items || [], rev: [] }));
          const T = r[1] || {}, nw = T.new || [], od = T.old || [];
          if (nw.length || od.length) { const e = m.get(today) || { date: today, items: [], rev: [] }; if (nw.length) e.items = nw.map(i => ({ id: i.id, t: i.t, ar: i.ar, a: i.a, heard: i.heard })); e.rev = od.map(i => ({ id: i.id, t: i.t, ar: i.ar, a: i.a, heard: i.heard })); m.set(today, e); }
          const out = [...m.values()].sort((a, b) => b.date.localeCompare(a.date)), fv = favGet();
          if (fv.length) out.unshift({ date: '', fav: true, items: fv, rev: [] });
          return out;
        }),
        preview: x => (x.items.length + x.rev.length) + ' · ' + (((x.items[0] || x.rev[0]) || {}).t || ''),
        body: (x, esc) => {
          const A = (typeof thDetectLang === 'function' ? thDetectLang() : 'ar') === 'ar', rate = window.__dndRate || 1;
          const one = (i, hear) => '<div class="dni' + (i.ar ? ' two' : '') + (hear ? ' td' : '') + '"><div class="e" dir="ltr">' + String(i.t).split(/(\s+)/).map(w => /\S/.test(w) ? '<span class="w" onclick="thDndWord(this)" data-w="' + esc(w.replace(/[^A-Za-z\'’-]/g, '')) + '">' + esc(w) + '</span>' : w).join('') + '</div>' + (i.ar ? '<div class="a" dir="rtl">' + esc(i.ar) + '</div>' : '')
            + (window.__VE && i.id ? '<div style="grid-column:1/-1;display:flex;gap:6px;justify-content:flex-end"><button type="button" data-vea="ed" data-id="' + i.id + '" style="border:1px dashed #f59e0b;background:rgba(245,158,11,.15);color:#f59e0b;border-radius:8px;padding:2px 10px">✎</button><button type="button" data-vea="del" data-id="' + i.id + '" style="border:1px dashed #f59e0b;background:rgba(245,158,11,.15);color:#f59e0b;border-radius:8px;padding:2px 10px">🗑</button></div>' : '') + '<div class="ctl"><button type="button" data-dfv="' + (i.id || '') + '" data-id="' + (i.id || '') + '" data-t="' + esc(i.t) + '" data-ar="' + esc(i.ar || '') + '" data-a="' + esc(i.a || '') + '" onclick="thDndFav(this)" aria-label="favorite" style="' + (window.__thDndFavHas(i.id) ? 'color:#f43f5e' : '') + '">' + (window.__thDndFavHas(i.id) ? '♥' : '♡') + '</button><button type="button" onclick="thDndPlay(this)" data-t="' + esc(i.t) + '" data-au="' + esc(i.a || '') + '" aria-label="play">▶</button><button type="button" class="dnr" onclick="thDndRate(this)">' + rate + '×</button>'
            + (hear && i.id ? '<button type="button" class="g" onclick="thDndHear(this)" data-id="' + i.id + '">' + (i.heard ? '✓' : (A ? 'سمعتها ✓' : 'Heard ✓')) + '</button><button type="button" onclick="thDndMir()">🎤</button>' : '') + '</div></div>';
          return '<div class="dnl">' + (x.items.length > 3 ? '<div class="ccnt">' + x.items.length + (A ? ' عنصر' : ' items') + '</div>' : '') + x.items.map(i => one(i, !!x.today || x.date === new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }))).join('')
            + (x.rev && x.rev.length ? '<div class="sm" style="margin-top:4px">' + (A ? 'مراجعة' : 'Review') + '</div>' + x.rev.map(i => one(i, true)).join('') : '') + '</div>';
        }
      });
    }
    const S = L ? L.screen(ctx, ['lookup', 'dandana', 'qol', 'dialogues']) : null;
    function render(b) {
      if (S) S.render(b); else ctx.ucPage(b, 'ydictMsg');
    }

    return { id: 'ydict', render: render, stop: S ? S.stop : undefined, full: function () { return !!S; } };
  };
})();
