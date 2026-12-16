/* =====================================================================
   Note editor (قاموسك + الموارد): a page the student writes on, like Samsung Notes.
   - Keyboard: bold, italic, underline, strike, text colour, highlight, size, bullets, numbers, checklist, alignment
   - Pen: pen, highlighter, eraser, colours, thickness, undo / redo
   - Picture: upload one and draw on it
   ThabitNoteEditor.open(host, { ar, title, entry, onSave(rec) -> Promise, onDelete() -> Promise })
     rec = { text, image, base, ink }   image = the page flattened (picture + ink) for showing, base = the picture alone
   ===================================================================== */
(function () {
  const CSS = `
.ne{position:fixed;inset:0;z-index:2147480000;display:flex;flex-direction:column;background:#111114;color:#ececf1;font-family:Cairo,Inter,system-ui,sans-serif}
.ne.light{background:#fbfbfd;color:#16161a}
.ne *{box-sizing:border-box}
.ne-top{display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;border-bottom:1px solid rgba(148,163,184,.18)}
.ne-top h4{flex:1;margin:0;font-size:15px;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ne-b{width:38px;height:38px;border:0;border-radius:12px;background:transparent;color:inherit;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none;padding:0;font:700 15px Cairo,Inter,sans-serif}
.ne-b:active{transform:scale(.92)}
.ne-b.on{background:rgba(52,211,153,.18);color:#34d399}
.ne-b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ne-b:disabled{opacity:.3}
.ne-b.sm{width:30px;height:30px;border-radius:10px}.ne-b.sm svg{width:16px;height:16px}
.ne-vm{display:flex;gap:2px;align-items:center}
.ne-vm .ne-b{width:32px;height:32px}.ne-vm .ne-b svg{width:18px;height:18px}
.ne-vm .eye.on{color:#34d399;background:transparent}.ne-vm .pn.on{background:rgba(52,211,153,.2);color:#34d399}
.ne-ind{position:absolute;left:50%;bottom:calc(66px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:6;padding:4px 12px;border-radius:99px;background:rgba(20,20,24,.78);color:#ececf1;font:700 12px Cairo,Inter,sans-serif;opacity:0;transition:opacity .25s;pointer-events:none;white-space:nowrap}
.ne.light .ne-ind{background:rgba(255,255,255,.92);color:#16161a;box-shadow:0 1px 6px rgba(0,0,0,.15)}
.ne-ind.on{opacity:1}.ne-ind.err{background:#f87171;color:#fff;pointer-events:auto}
.ne-cb{width:34px;height:34px;border:0;background:transparent;display:inline-flex;align-items:center;justify-content:center;flex:none;cursor:pointer;padding:0}
.ne-cb i{display:block;width:24px;height:24px;border-radius:50%;border:2px solid rgba(148,163,184,.6);background:var(--c,#3b82f6)}
.ne-wh{position:absolute;z-index:7;top:100px;inset-inline-start:10px;padding:10px;border-radius:16px;background:#1f1f24;box-shadow:0 8px 30px rgba(0,0,0,.45);touch-action:none;user-select:none;-webkit-user-select:none}
.ne.light .ne-wh{background:#fff}
.ne-wh canvas{display:block;width:170px;height:170px;border-radius:50%;touch-action:none}
.ne-wh .vs{display:block;width:170px;height:22px;margin-top:10px;border-radius:11px;touch-action:none}
.ne-wh .pv{width:34px;height:34px;border-radius:8px;margin:10px auto 0;border:2px solid rgba(148,163,184,.5);background:var(--c,#3b82f6)}
.ne.focus .ne-txt>:not(.ne-selx):not(.ne-selp){filter:blur(3px);opacity:.4}
.ne.focus.picsel .ne-txt{filter:blur(3px);opacity:.4}
.ne.sel .ne-pic{pointer-events:auto}.ne.sel .ne-txt{cursor:pointer}
.ne-selx{outline:2px solid #34d399;outline-offset:2px;border-radius:6px}
span.ne-selx{background:rgba(52,211,153,.2)}
.ne-opt{position:absolute;z-index:6;display:flex;gap:2px;padding:4px;border-radius:14px;background:#1f1f24;color:#ececf1;box-shadow:0 6px 22px rgba(0,0,0,.45);transform:translateX(-50%)}
.ne.light .ne-opt{background:#fff;color:#16161a}
.ne-opt .ne-b{width:38px;height:36px}
.ne-mode{display:flex;gap:4px;padding:3px;border-radius:14px;background:rgba(148,163,184,.14)}
.ne-mode .ne-b{width:42px;height:34px}
.ne-bar{display:flex;align-items:center;gap:2px;padding:6px 8px calc(6px + env(safe-area-inset-bottom));overflow-x:auto;scrollbar-width:none;border-top:1px solid rgba(148,163,184,.18);flex:none;background:inherit}
.ne-bar[hidden]{display:none}
.ne-rec{display:inline-flex;gap:2px}
.ne-txt audio{display:block;max-width:100%;margin:6px 0}
.ne-txt img.ne-ii{display:block;max-width:100%;height:auto;border-radius:8px;margin:6px 0}
.ne-bar::-webkit-scrollbar{display:none}
.ne-bar .sep{width:1px;height:22px;background:rgba(148,163,184,.25);margin:0 4px;flex:none}
.ne-dot{width:26px;height:26px;border-radius:50%;border:2px solid transparent;cursor:pointer;flex:none;padding:0;margin:0 2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.ne-dot.on{border-color:#34d399}
.ne-sz{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:0;background:transparent;cursor:pointer;flex:none;border-radius:10px}
.ne-sz i{display:block;border-radius:50%;background:currentColor}
.ne-sz.on{background:rgba(52,211,153,.18)}
.ne-scroll{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.ne-page{position:relative;width:min(760px,100%);margin:0 auto;min-height:100%}
.ne-txt,.ne-txt div,.ne-txt p,.ne-txt li{unicode-bidi:plaintext;text-align:start}.ne-txt{position:relative;z-index:1;min-height:60vh;padding:18px 18px 90px;outline:0;font-size:17px;line-height:1.8;user-select:text;-webkit-user-select:text;white-space:pre-wrap;word-wrap:break-word}
.ne-txt:empty::before{content:attr(data-ph);opacity:.45;pointer-events:none}
.ne-txt ul,.ne-txt ol{padding-inline-start:26px;margin:4px 0}
.ne-txt ul.ck{list-style:none;padding-inline-start:4px}
.ne-txt ul.ck li{position:relative;padding-inline-start:30px}
.ne-txt ul.ck li::before{content:'';position:absolute;inset-inline-start:2px;top:.45em;width:16px;height:16px;border-radius:5px;border:2px solid currentColor;opacity:.7}
.ne-txt ul.ck li.done{text-decoration:line-through;opacity:.6}
.ne-txt ul.ck li.done::before{background:#34d399;border-color:#34d399;opacity:1}
.ne-txt img{max-width:100%}
.ne-cv{position:absolute;inset:0;z-index:2;width:100%;height:100%;touch-action:none;pointer-events:none}
.ne.pen .ne-cv{pointer-events:auto}
.ne.pen .ne-txt{pointer-events:none}
.ne-pic{display:block;width:100%;height:auto;position:relative;z-index:0;pointer-events:none;user-select:none}
.ne-del{color:#f87171}.ne-b.sm.ne-del{margin-inline-start:2px}
.ne-ask{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);padding:16px}
.ne-ask>div{width:min(340px,100%);border-radius:18px;padding:18px;background:#1f1f24;color:#ececf1;text-align:center}
.ne.light .ne-ask>div{background:#fff;color:#16161a}
.ne-ask .row{display:flex;gap:8px;margin-top:14px}.ne-ask button{flex:1;height:40px;border:0;border-radius:12px;font:800 14px Cairo,Inter,sans-serif;cursor:pointer;background:rgba(148,163,184,.2);color:inherit}
.ne-ask button.y{background:#f87171;color:#fff}`;
  const THEME = `
/* ---- pages ---- */
.ne-pgs{display:flex;gap:14px;padding:6px 0 140px;align-items:flex-start}
.ne-pgs.lay-stack{flex-direction:column;align-items:center}
.ne-pgs.lay-side{flex-direction:row;overflow:visible;width:max-content;min-width:100%}
.ne-pgs.lay-flip{justify-content:center}
.ne-pgs.lay-flip .ne-card:not(.cur){display:none}
.ne-card{position:relative;flex:none;border-radius:14px;overflow:hidden;background:var(--pg,#0b0b0c);box-shadow:0 0 0 1px rgba(255,255,255,.1)}
.ne.light .ne-card{--pg:#fff;box-shadow:0 1px 10px rgba(0,0,0,.14)}
.ne-card:not(.cur){opacity:.75;cursor:pointer}
.ne-card.cur{box-shadow:0 0 0 2px #fff}.ne.light .ne-card.cur{box-shadow:0 0 0 2px #111}
.ne-card .ne-page{width:100%;height:100%;min-height:0;margin:0;border-radius:0;box-shadow:none;background:transparent;overflow-y:auto;overflow-x:hidden}
.ne-card .ne-prev{position:absolute;inset:0;pointer-events:none}
.ne-pn{position:absolute;bottom:8px;inset-inline-end:10px;font:700 12px Cairo,Inter,sans-serif;font-style:normal;opacity:.6}
.ne.pen .ne-card .ne-page{overflow-y:hidden}
.ne-title{flex:1;min-width:0;background:transparent;border:0;color:inherit;text-align:center;font:700 15px Cairo,Inter,sans-serif;outline:0}
.ne-title::placeholder{opacity:.45}
.ne-pgn{position:absolute;z-index:6;left:50%;transform:translateX(-50%);bottom:calc(122px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:4px;padding:2px 8px;border-radius:99px;background:rgba(30,30,34,.9);color:#fff;font:700 12px Cairo,Inter,sans-serif}
.ne-pgn[hidden]{display:none}
.ne.light .ne-pgn{background:rgba(255,255,255,.95);color:#111;box-shadow:0 1px 6px rgba(0,0,0,.2)}
/* ---- overview of all pages ---- */
.ne-over{position:absolute;inset:0;z-index:30;background:#000;color:#f2f2f2;display:flex;flex-direction:column}
.ne.light .ne-over{background:#efeff1;color:#111}
.ne-over .oh{display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 14px 8px;font:800 15px Cairo,Inter,sans-serif}
.ne-over .og{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(2,1fr);gap:16px 12px;padding:8px 16px 40px;justify-items:center;align-content:start}
.ne-over .oc{display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer}
.ne-over .ot{background:#0b0b0c;border-radius:10px;overflow:hidden;position:relative;box-shadow:0 0 0 1px rgba(255,255,255,.14)}
.ne.light .ne-over .ot{background:#fff;box-shadow:0 1px 8px rgba(0,0,0,.18)}
.ne-over .oc.cur .ot{box-shadow:0 0 0 2px #fff}.ne.light .ne-over .oc.cur .ot{box-shadow:0 0 0 2px #111}
.ne-over .ob{position:absolute;inset:0;pointer-events:none}
.ne-over .of{display:flex;align-items:center;gap:8px;font:700 13px Cairo,Inter,sans-serif}
.ne-over .of .ne-del{color:#f87171}
.ne-ask{z-index:40}
/* ---- pull-to-add ring, seamless vertical pages ---- */
.ne-pgs.lay-stack{gap:0;padding-top:0}
.ne-pgs.lay-stack .ne-card{border-radius:0;box-shadow:none;border-bottom:1px solid rgba(128,128,128,.55)}
.ne-pgs.lay-stack .ne-card.cur{box-shadow:none}
.ne-pgs.lay-side{gap:10px;direction:ltr}
.ne.lay-side .ne-scroll{overflow-y:hidden}
.ne-ring{position:absolute;z-index:8;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);width:52px;height:52px;border-radius:50%;background:rgba(20,20,22,.92);display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 4px 18px rgba(0,0,0,.5)}
.ne.light .ne-ring{background:#fff;color:#111}
.ne-ring.h{left:auto;right:10px;bottom:50%;transform:none}
.ne-ring[hidden]{display:none}
.ne-ring svg{position:absolute;inset:3px;width:46px;height:46px;transform:rotate(-90deg)}
.ne-ring circle{fill:none;stroke-width:3}.ne-ring .bg{stroke:rgba(128,128,128,.35)}
.ne-ring .fg{stroke:currentColor;stroke-dasharray:119.4;stroke-dashoffset:119.4}
.ne-ring b{font-size:22px;line-height:1}.ne-ring.full{background:#fff;color:#000}.ne.light .ne-ring.full{background:#111;color:#fff}
/* ---- Thabit black & white, laid out like Samsung Notes: slim top bar, paper page, tool bar + dock above the keyboard ---- */
.ne{background:#000;color:#f2f2f2}.ne.light{background:#efeff1;color:#111}
.ne-top{border-bottom:0;padding-bottom:4px}
.ne-top .ne-vm{display:none}
.ne-top h4{text-align:center;font-weight:700;font-size:14px;opacity:.85}
.ne-scroll{padding:6px 10px 0}
.ne-page{background:#0b0b0c;border-radius:16px;box-shadow:0 0 0 1px rgba(255,255,255,.07);min-height:calc(100% - 8px);overflow:hidden}
.ne.light .ne-page{background:#fff;box-shadow:0 1px 10px rgba(0,0,0,.12)}
.ne-b.on,.ne-sz.on{background:#fff;color:#000}.ne.light .ne-b.on,.ne.light .ne-sz.on{background:#111;color:#fff}
.ne-dot.on{border-color:#fff}.ne.light .ne-dot.on{border-color:#111}
.ne-bar{background:#000;border-top:1px solid rgba(255,255,255,.1)}.ne.light .ne-bar{background:#efeff1;border-top-color:rgba(0,0,0,.1)}
.ne-dock{display:flex;justify-content:center;align-items:center;gap:8px;padding:6px 10px calc(8px + env(safe-area-inset-bottom));background:#000;border-top:1px solid rgba(255,255,255,.1);flex:none}
.ne.light .ne-dock{background:#efeff1;border-top-color:rgba(0,0,0,.1)}
.ne-dock .ne-mode{background:transparent;padding:0;gap:8px}
.ne-dock .ne-b{width:52px;height:44px;border-radius:15px;background:rgba(255,255,255,.07)}.ne.light .ne-dock .ne-b{background:rgba(0,0,0,.06)}
.ne-dock .ne-b.on{background:#fff;color:#000}.ne.light .ne-dock .ne-b.on{background:#111;color:#fff}
.ne-dock .ne-b svg{width:22px;height:22px}
.ne-ind{bottom:calc(120px + env(safe-area-inset-bottom))}
.ne-opt{background:#1a1a1c;border:1px solid rgba(255,255,255,.12)}.ne.light .ne-opt{background:#fff;border-color:rgba(0,0,0,.12)}
.ne-selx{outline-color:#fff}.ne.light .ne-selx{outline-color:#111}
span.ne-selx{background:rgba(255,255,255,.18)}`;
  const I = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>', kb: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>', hl: '<path d="M9 14l-4 4v2h4l4-4"/><path d="M9 14l7-9 4 4-9 7z"/>',
    er: '<path d="M8 20h12"/><path d="M5 15l8-8 6 6-6 6H9z"/>', img: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-9 8"/>',
    un: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -6)"/>', re: '<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 0 0 0 12h2" transform="translate(0 -6)"/>',
    ul: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    ol: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5l1.5-1V9M3.5 13.5a1.4 1.4 0 1 1 2 1.6L3.5 17h3"/>',
    ck: '<rect x="3" y="4" width="6" height="6" rx="1.5"/><path d="M4.5 7l1 1 2-2M13 7h8M3 16h6M13 16h8"/>',
    al: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>', ac: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>', ar: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
    tr: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', sel: '<path d="M5 3l14 8-6 2-2 6z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', shr: '<path d="M4 12v7h16v-7M12 3v12M8 7l4-4 4 4"/>', swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>', del: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };
  const sv = p => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  const COLORS = ['#111827', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff'];
  const HCOL = ['#fde047', '#86efac', '#7dd3fc', '#f9a8d4'];
  /* text that comes back from the database is cleaned before it is shown: only formatting survives */
  function clean(html) {
    const t = document.createElement('template'); t.innerHTML = String(html || '');
    const OK = { IMG: 1, AUDIO: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, S: 1, STRIKE: 1, SPAN: 1, FONT: 1, DIV: 1, P: 1, BR: 1, UL: 1, OL: 1, LI: 1 };
    (function walk(n) {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1 || !OK[c.tagName]) { if (c.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|OBJECT)$/.test(c.tagName)) { walk(c); c.replaceWith(...c.childNodes); } else c.remove(); return; }
        const keep = {};
        const st = c.getAttribute('style') || '';
        st.split(';').forEach(d => { const m = d.split(':'); if (m.length < 2) return; const k = m[0].trim().toLowerCase(), v = m.slice(1).join(':').trim(); if (/^(color|background-color|font-size|text-align|text-decoration|font-weight|font-style)$/.test(k) && /^[#\w\s(),.%-]+$/.test(v)) keep[k] = v; });
        const cls = (c.getAttribute('class') || '').split(/\s+/).filter(x => x === 'ck' || x === 'done').join(' ');
        const col = c.tagName === 'FONT' ? c.getAttribute('color') : null, sz = c.tagName === 'FONT' ? c.getAttribute('size') : null;
        const src = (c.tagName === 'IMG' || c.tagName === 'AUDIO') ? c.getAttribute('src') : null, okSrc = src && (/^data:(image|audio)\//i.test(src) || /^https:\/\//i.test(src));
        [...c.attributes].forEach(a => c.removeAttribute(a.name));
        if (c.tagName === 'IMG' || c.tagName === 'AUDIO') { if (!okSrc) { c.remove(); return; } c.setAttribute('src', src); if (c.tagName === 'AUDIO') c.setAttribute('controls', ''); else c.setAttribute('class', 'ne-ii'); return; }
        if (col && /^#[0-9a-f]{3,8}$/i.test(col)) keep.color = col;
        if (sz) keep['font-size'] = ({ 1: '12px', 2: '14px', 3: '17px', 4: '20px', 5: '24px', 6: '30px', 7: '36px' })[sz] || '';
        const s = Object.keys(keep).filter(k => keep[k]).map(k => k + ':' + keep[k]).join(';'); if (s) c.setAttribute('style', s); if (cls) c.setAttribute('class', cls);
        walk(c);
      });
    })(t.content);
    return t.innerHTML;
  }
  function shrink(file, max) {
    return new Promise((res, rej) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .84)); };
      im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); }; im.src = u;
    });
  }

  function open(host, o) {
    o = o || {}; const ar = !!o.ar, e0 = o.entry || {};
    const T = ar ? { view: 'وضع العرض', editm: 'وضع التعديل', selt: 'عناصر', delall: 'مسح الكل', saving2: 'بيحفظ…', saved: 'اتحفظ ✓', retry: 'ما اتحفظش، دوس للإعادة', del1: 'امسح', rep: 'غيّر', shr: 'ابعت', big: 'كبّر', small: 'صغّر', ph: 'اكتب هنا…', save: 'حفظ', kb: 'كتابة', pen: 'قلم', img: 'صورة', del: 'تمسح الخانة دي؟', yes: 'امسح', no: 'لا', fail: 'ما اتحفظش، جرّب تاني', saving: '…' }
                 : { view: 'View mode', editm: 'Edit mode', selt: 'Elements', delall: 'Delete all', saving2: 'Saving…', saved: 'Saved ✓', retry: 'Not saved, tap to retry', del1: 'Delete', rep: 'Replace', shr: 'Send', big: 'Bigger', small: 'Smaller', ph: 'Write here…', save: 'Save', kb: 'Type', pen: 'Pen', img: 'Picture', del: 'Delete this cell?', yes: 'Delete', no: 'Cancel', fail: 'Not saved, try again', saving: '…' };
    const el = document.createElement('div'); el.className = 'ne' + (o.light ? ' light' : ''); el.dir = ar ? 'rtl' : 'ltr';
    el.innerHTML = '<style>' + CSS + THEME + '</style>' +
      '<div class="ne-top"><button class="ne-b" data-a="close" aria-label="Close">' + sv(I.x) + '</button>' +
      '<div class="ne-vm"><button class="ne-b eye" data-a="close" title="' + T.view + '">' + sv(I.eye) + '</button><button class="ne-b pn on" title="' + T.editm + '">' + sv(I.pen) + '</button></div><h4></h4>' +
      '<div class="ne-mode"><button class="ne-b on" data-m="kb" title="' + T.kb + '">' + sv(I.kb) + '</button><button class="ne-b" data-m="pen" title="' + T.pen + '">' + sv(I.pen) + '</button><button class="ne-b" data-m="sel" title="' + T.selt + '">' + sv(I.sel) + '</button></div>' +
      '<button class="ne-b" data-a="img" title="' + T.img + '">' + sv(I.img) + '</button>' +
      (o.onDelete ? '<button class="ne-b sm ne-del" data-a="del" title="' + T.delall + '">' + sv(I.del) + '</button>' : '') + '</div>' +
      '<div class="ne-bar" data-bar="kb">' +
        '<button class="ne-b" data-c="bold" title="B"><b>B</b></button><button class="ne-b" data-c="italic"><i style="font-family:serif">I</i></button><button class="ne-b" data-c="underline"><u>U</u></button><button class="ne-b" data-c="strikeThrough"><s>S</s></button>' +
        '<span class="sep"></span><button class="ne-cb" data-a="applycol" title="طبّق اللون"><i></i></button><button class="ne-b sm" data-a="wheel" title="ألوان">▾</button><span class="ne-rec"></span><button class="ne-b" data-a="hlc" title="highlight">' + sv(I.hl) + '</button><button class="ne-b" data-hc="transparent" title="no highlight" style="font-size:12px">⌀</button>' +
        '<span class="sep"></span><button class="ne-b" data-fs="2" style="font-size:12px">A</button><button class="ne-b" data-fs="3" style="font-size:15px">A</button><button class="ne-b" data-fs="5" style="font-size:19px">A</button><button class="ne-b" data-fs="6" style="font-size:23px">A</button>' +
        '<span class="sep"></span><button class="ne-b" data-c="insertUnorderedList">' + sv(I.ul) + '</button><button class="ne-b" data-c="insertOrderedList">' + sv(I.ol) + '</button><button class="ne-b" data-a="ck">' + sv(I.ck) + '</button>' +
        '<span class="sep"></span><button class="ne-b" data-c="justifyLeft">' + sv(I.al) + '</button><button class="ne-b" data-c="justifyCenter">' + sv(I.ac) + '</button><button class="ne-b" data-c="justifyRight">' + sv(I.ar) + '</button>' +
        '<span class="sep"></span><button class="ne-b" data-a="pimg" title="صورة في النص">' + sv(I.img) + '</button><button class="ne-b" data-a="rec" title="تسجيل صوت"><b>🎙</b></button>' +
        '<span class="sep"></span><button class="ne-b" data-c="removeFormat" title="clear">' + sv(I.tr) + '</button><button class="ne-b" data-c="undo">' + sv(I.un) + '</button><button class="ne-b" data-c="redo">' + sv(I.re) + '</button>' +
      '</div>' +
      '<div class="ne-bar" data-bar="pen" hidden>' +
        '<button class="ne-b on" data-t="pen" title="pen">' + sv(I.pen) + '</button><button class="ne-b" data-t="hl" title="highlighter">' + sv(I.hl) + '</button><button class="ne-b" data-t="er" title="eraser">' + sv(I.er) + '</button>' +
        '<span class="sep"></span><button class="ne-cb" data-a="applycol" title="طبّق اللون"><i></i></button><button class="ne-b sm" data-a="wheel" title="ألوان">▾</button><span class="ne-rec"></span>' +
        '<span class="sep"></span>' + [2, 4, 7, 12].map((w, i) => '<button class="ne-sz' + (i === 1 ? ' on' : '') + '" data-w="' + w + '"><i style="width:' + (w + 3) + 'px;height:' + (w + 3) + 'px"></i></button>').join('') +
        '<span class="sep"></span><button class="ne-b" data-a="un">' + sv(I.un) + '</button><button class="ne-b" data-a="re">' + sv(I.re) + '</button>' +
      '</div>' +
      '<div class="ne-ind"></div><div class="ne-scroll"><div class="ne-page"><img class="ne-pic" alt="" hidden><div class="ne-txt" contenteditable="true"></div><canvas class="ne-cv"></canvas></div></div>' +
      '<input type="file" accept="image/*" hidden>';
    el.querySelector('h4').textContent = o.title || '';
    { const sc0 = el.querySelector('.ne-scroll'); el.querySelectorAll('.ne-bar').forEach(b => el.insertBefore(b, el.querySelector('input[type=file]'))); void sc0; }
    const txt = el.querySelector('.ne-txt'), cv = el.querySelector('.ne-cv'), page = el.querySelector('.ne-page'), pic = el.querySelector('.ne-pic'), fileIn = el.querySelector('input[type=file]');
    txt.dataset.ph = T.ph; txt.innerHTML = clean(e0.text || '');
    let base = e0.base || null;
    /* ink: strokes in page units (x as a fraction of the page width, y in the same unit), so they fit any screen */
    let ink = Array.isArray(e0.ink) ? e0.ink.filter(q => q && q.t !== 'meta' && q.t !== 'pages') : [], redo = [], tool = 'pen', col = '#3b82f6', wid = 4;
    const m0 = (Array.isArray(e0.ink) ? e0.ink : []).find(q => q && q.t === 'meta');
    let picScale = m0 && m0.s >= .2 && m0.s <= 1 ? m0.s : 1;
    const applyScale = () => { pic.style.width = (picScale * 100) + '%'; pic.style.margin = '0 auto'; };
    /* ---- autosave: about a second after the last change; the page never has a Save button ---- */
    const ind = el.querySelector('.ne-ind'); let tm = 0, saving = null, again = false, wrote = false, lastSig = '';
    function showInd(t, cls) { ind.textContent = t; ind.className = 'ne-ind on' + (cls ? ' ' + cls : ''); clearTimeout(ind._h); if (!cls) ind._h = setTimeout(() => ind.classList.remove('on'), 1600); }
    function rec() {
      pages[pgi] = snapPage(); const p0 = pages[0] || { text: null, ink: [], base: null, s: 1 };
      const meta = p0.base && p0.s < 1 ? [{ t: 'meta', s: Math.round(p0.s * 100) / 100, c: '#000000', w: 0, p: [] }] : [];
      const extra = pages.length > 1 || title ? [{ t: 'pages', title: title, lay: layout, pages: pages.slice(1), c: '#000000', w: 0, p: [] }] : [];
      const all = meta.concat(p0.ink || []).concat(extra);
      return { text: p0.text, image: null, base: p0.base, ink: all.length ? all : null, page_w: Math.round(page.clientWidth), title: title };
    }
    function flush() {
      clearTimeout(tm); tm = 0;
      if (saving) { again = true; return saving; }
      const r = rec(), sig = JSON.stringify(r); if (sig === lastSig) return Promise.resolve();
      const empty = !r.text && !r.ink && !r.base; if (empty && !wrote && !(o.exists && o.exists())) return Promise.resolve();
      showInd(T.saving2);
      saving = Promise.resolve().then(() => o.onSave(r)).then(() => { wrote = true; lastSig = sig; showInd(T.saved); }, () => { showInd(T.retry, 'err'); }).then(() => { saving = null; if (again) { again = false; return flush(); } });
      return saving;
    }
    function dirty() { clearTimeout(tm); tm = setTimeout(flush, 1000); }
    ind.onclick = () => { if (ind.classList.contains('err')) flush(); };
    if (base) { pic.src = base; pic.hidden = false; applyScale(); }
    /* Samsung-style dock: modes + picture sit at the bottom, undo / redo at the top */
    { const dock = document.createElement('div'); dock.className = 'ne-dock'; dock.appendChild(el.querySelector('.ne-mode')); dock.appendChild(el.querySelector('[data-a=img]')); el.insertBefore(dock, el.querySelector('input[type=file]'));
      const top = el.querySelector('.ne-top'), h4 = top.querySelector('h4'); const mk = (a, ic, t) => { const b = document.createElement('button'); b.className = 'ne-b'; b.dataset.a = a; b.title = t; b.innerHTML = sv(ic); return b; };
      const ti = document.createElement('input'); ti.className = 'ne-title'; ti.placeholder = o.title || 'اسم الملاحظة'; ti.oninput = () => { title = ti.value; dirty(); }; h4.replaceWith(ti); window.__neti = ti;
      const lb = document.createElement('button'); lb.className = 'ne-b'; lb.dataset.a = 'layout'; lb.title = 'الصفحات'; lb.textContent = '▦'; const ob = document.createElement('button'); ob.className = 'ne-b'; ob.dataset.a = 'over'; ob.title = 'كل الصفحات'; ob.innerHTML = sv('<path d="M12 2.5c.8 0 1.3 1 1.3 2.4v3.2l8.2 4.4v2.2l-8.2-1.9v3.3l2.6 2.2v1.6L12 18.4l-3.9 1.5v-1.6l2.6-2.2v-3.3l-8.2 1.9v-2.2l8.2-4.4V4.9c0-1.4.5-2.4 1.3-2.4z"/>'); ti.after(ob, lb); { const dk = el.querySelector('.ne-dock'); const ib = dk.querySelector('[data-a=img]'); ib.dataset.a = 'pimg'; ib.title = 'صور'; dk.insertBefore(mk('uredo', I.re, 'إعادة'), dk.firstChild); dk.insertBefore(mk('uundo', I.un, 'تراجع'), dk.firstChild); } }
    host.appendChild(el);
    try { document.execCommand('styleWithCSS', false, true); } catch (x) { }
    const ctx = cv.getContext('2d');
    function size() {
      const w = page.clientWidth, h = Math.max(page.scrollHeight, page.clientHeight, txt.offsetHeight + (pic.hidden ? 0 : pic.offsetHeight));
      const d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; cv.style.height = h + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0); draw();
    }
    /* ---- pages (like Samsung Notes): a note has a name and any number of pages you add yourself.
       Page 1 lives in the usual text / ink / base fields; the others ride inside ink as one {t:'pages'} entry. ---- */
    const HH = 1.414;   /* page height / page width (A4) */
    let layout = 'stack', pages = [null], pgi = 0, title = '';
    try { layout = localStorage.getItem('ne_layout') || 'stack'; } catch (x) { }
    { const pm = (Array.isArray(e0.ink) ? e0.ink : []).find(q => q && q.t === 'pages'); if (pm) { if (pm.lay === 'stack' || pm.lay === 'side') layout = pm.lay; title = String(pm.title || ''); (pm.pages || []).forEach(pg => pages.push(pg)); } }
    { const t0 = el.querySelector('.ne-title'); if (t0) t0.value = title; }
    if (layout !== 'stack' && layout !== 'side') layout = 'stack';
    const toScr = (q, W) => [q[0] * W, q[1] * W], fromScr = (X, Y, W) => [X / W, Y / W];
    const PWf = () => page.clientWidth;
    const scr0 = () => el.querySelector('.ne-scroll');
    const wrap = document.createElement('div'); wrap.className = 'ne-pgs'; scr0().appendChild(wrap);
    const pgn = document.createElement('div'); pgn.className = 'ne-pgn';
    pgn.innerHTML = '<button data-a="pgprev" class="ne-b sm">' + (ar ? '›' : '‹') + '</button><span></span><button data-a="pgnext" class="ne-b sm">' + (ar ? '‹' : '›') + '</button>'; el.appendChild(pgn);
    function snapPage() { const real = ink.filter(q => q.p && q.p.length); return { text: (txt.textContent.trim() || txt.querySelector('img,audio')) ? clean(txt.innerHTML) : null, ink: real, base: base, s: picScale }; }
    function loadPage(pg) {
      txt.innerHTML = clean((pg && pg.text) || ''); ink = ((pg && pg.ink) || []).filter(q => q && q.p && q.p.length); redo = [];
      base = (pg && pg.base) || null; picScale = (pg && pg.s >= .2 && pg.s <= 1) ? pg.s : 1;
      if (base) { pic.src = base; pic.hidden = false; applyScale(); } else { pic.hidden = true; pic.removeAttribute('src'); }
      draw();
    }
    function cardW() { const vw = scr0().clientWidth - 20; return layout === 'stack' ? Math.min(vw, 760) : Math.min(vw * .9, 520); }
    function pgLabel() { const sp = pgn.querySelector('span'); if (sp) sp.textContent = (pgi + 1) + ' / ' + pages.length; }
    function renderCards(keepScroll) {
      pages[pgi] = snapPage(); const W = cardW(), H = W * HH;
      if (page.parentNode) page.remove(); wrap.innerHTML = ''; wrap.className = 'ne-pgs lay-' + layout; el.classList.remove('lay-stack', 'lay-side', 'lay-flip'); el.classList.add('lay-' + layout);
      pages.forEach((pg, i) => {
        const c = document.createElement('div'); c.className = 'ne-card' + (i === pgi ? ' cur' : ''); c.dataset.i = i; c.style.cssText = 'width:' + W + 'px;height:' + H + 'px;direction:' + (ar ? 'rtl' : 'ltr');
        if (i === pgi) c.appendChild(page);
        else { const bx = document.createElement('div'); bx.className = 'ne-prev'; bx.innerHTML = view(Object.assign({}, pg || {}, { page_w: W }), ar ? 'rtl' : 'ltr'); c.appendChild(bx); const n = document.createElement('i'); n.className = 'ne-pn'; n.textContent = i + 1; c.appendChild(n); }
        wrap.appendChild(c);
      });
      pgLabel(); pgn.hidden = false;
      setTimeout(() => { fit(wrap, box => { const c = box.closest('.ne-card'); return c ? Object.assign({}, pages[+c.dataset.i] || {}) : null; }); size(); const cc = wrap.querySelector('.ne-card.cur'); if (cc && !keepScroll) { try { cc.scrollIntoView({ block: layout === 'stack' ? 'start' : 'nearest', inline: 'center', behavior: 'smooth' }); } catch (x) { } } }, 30);
    }
    function goPage(i) { if (i < 0 || i >= pages.length || i === pgi) return; pages[pgi] = snapPage(); pgi = i; loadPage(pages[pgi]); renderCards(); }
    function hasContent(pg) { return !!(pg && ((pg.text && String(pg.text).replace(/<[^>]*>/g, '').trim()) || /<(img|audio)/i.test(pg.text || '') || (pg.ink && pg.ink.length) || pg.base)); }
    function canAdd() { const last = pages.length - 1; return hasContent(pgi === last ? snapPage() : pages[last]); }
    function addPage() {
      if (!canAdd()) { showInd('كمّل الصفحة اللي أنت فيها الأول'); return false; }
      pages[pgi] = snapPage(); pages.push({ text: null, ink: [], base: null, s: 1 }); pgi = pages.length - 1; loadPage(pages[pgi]); renderCards(); dirty(); showInd('صفحة ' + (pgi + 1)); return true;
    }
    function deleteAt(i) { if (pages.length < 2) return; pages[pgi] = snapPage(); pages.splice(i, 1); if (pgi >= i) pgi = Math.max(0, pgi - (pgi === i ? 0 : 1)); pgi = Math.min(pgi, pages.length - 1); loadPage(pages[pgi]); renderCards(true); dirty(); }
    /* the bird's-eye view: every page of the note as a thumbnail; open one, or delete it (after asking) */
    function confirmBox(msg, yes, no) {
      return new Promise(res => {
        const a = document.createElement('div'); a.style.cssText = 'position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);padding:16px';
        a.innerHTML = '<div style="width:min(320px,100%);border-radius:18px;padding:18px;background:#1c1c1f;color:#f2f2f2;text-align:center;font:700 15px Cairo,Inter,sans-serif;box-shadow:0 0 0 1px rgba(255,255,255,.12)"><div class="m" style="line-height:1.6"></div><div style="display:flex;gap:10px;margin-top:16px"><button data-v="0" style="flex:1;height:44px;border:0;border-radius:12px;background:#38383d;color:#fff;font:800 15px Cairo,Inter,sans-serif;cursor:pointer"></button><button data-v="1" style="flex:1;height:44px;border:0;border-radius:12px;background:#ef4444;color:#fff;font:800 15px Cairo,Inter,sans-serif;cursor:pointer"></button></div></div>';
        a.querySelector('.m').textContent = msg; a.querySelector('[data-v="0"]').textContent = no; a.querySelector('[data-v="1"]').textContent = yes;
        a.onclick = e => { const b = e.target.closest('button'); if (b) { a.remove(); res(b.dataset.v === '1'); } }; el.appendChild(a);
      });
    }
    function overview() {
      pages[pgi] = snapPage(); const ov = document.createElement('div'); ov.className = 'ne-over';
      const paint = () => {
        const W = Math.floor((Math.min(el.clientWidth, 760) - 48) / 2);
        ov.innerHTML = '<div class="oh"><b>' + (title || o.title || 'الصفحات') + ' · ' + pages.length + '</b><button class="ne-b" data-ov="x">' + sv(I.x) + '</button></div><div class="og"></div>';
        const g = ov.querySelector('.og');
        pages.forEach((pg, i) => {
          const c = document.createElement('div'); c.className = 'oc' + (i === pgi ? ' cur' : ''); c.dataset.i = i;
          c.innerHTML = '<div class="ot" style="width:' + W + 'px;height:' + (W * HH) + 'px"><div class="ob"></div></div><div class="of"><span>' + (i + 1) + '</span>' + (pages.length > 1 ? '<button class="ne-b sm" data-ov="d" data-i="' + i + '" title="مسح">' + sv(I.del) + '</button>' : '') + '</div>';
          c.querySelector('.ob').innerHTML = view(Object.assign({}, pg || {}, { page_w: 380 }), ar ? 'rtl' : 'ltr'); g.appendChild(c);
        });
        setTimeout(() => fit(g, box => { const c = box.closest('.oc'); return c ? pages[+c.dataset.i] || {} : null; }), 20);
      };
      paint(); el.appendChild(ov);
      ov.onclick = async e => {
        const b = e.target.closest('[data-ov]'), c = e.target.closest('.oc');
        if (b && b.dataset.ov === 'x') { ov.remove(); return; }
        if (b && b.dataset.ov === 'd') { const i = +b.dataset.i; if (await confirmBox('تمسح الصفحة ' + (i + 1) + '؟', 'امسح', 'لا')) { deleteAt(i); paint(); } return; }
        if (c) { ov.remove(); goPage(+c.dataset.i); }
      };
    }
    const applyLayout = () => renderCards(), relayout = () => { };
    let layEl = null; const closeLay = () => { if (layEl) { layEl.remove(); layEl = null; } };
    function layMenu(btn) {
      if (layEl) { closeLay(); return; }
      layEl = document.createElement('div'); layEl.className = 'ne-opt'; layEl.style.cssText = 'position:absolute;top:54px;left:10px;transform:none;flex-direction:column;min-width:150px;z-index:9';
      layEl.innerHTML = [['stack', 'فوق وتحت', '↕'], ['side', 'يمين وشمال', '↔']].map(x => '<button class="ne-b' + (layout === x[0] ? ' on' : '') + '" style="width:auto;justify-content:flex-start;gap:8px;padding:0 12px" data-lay="' + x[0] + '"><span>' + x[2] + '</span><span style="font-size:13px">' + x[1] + '</span></button>').join('');
      el.appendChild(layEl);
    }
    function setLayout(l) { layout = l; try { localStorage.setItem('ne_layout', l); } catch (x) { } renderCards(); }
    wrap.addEventListener('click', e => { const c = e.target.closest('.ne-card'); if (c && !c.classList.contains('cur')) goPage(+c.dataset.i); });
    /* ---- pull past the last page to add one: a ring fills up, a full ring becomes a new page ---- */
    const ring = document.createElement('div'); ring.className = 'ne-ring'; ring.hidden = true;
    ring.innerHTML = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg"/></svg><b>＋</b>'; el.appendChild(ring);
    const fg = ring.querySelector('.fg');
    function ringSet(pr) { ring.hidden = pr <= 0; ring.classList.toggle('h', layout === 'side'); ring.classList.toggle('full', pr >= 1); fg.style.strokeDashoffset = String(119.4 * (1 - Math.min(1, pr))); }
    const sc = scr0();
    const atEnd = () => layout === 'stack' ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 3 : sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 3;
    let t0 = null, pr = 0;
    sc.addEventListener('touchstart', e => { t0 = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, end: atEnd() } : null; pr = 0; }, { passive: true });
    sc.addEventListener('touchmove', e => {
      if (!t0 || el.classList.contains('pen')) return; if (!t0.end && !atEnd()) return;
      const d = layout === 'stack' ? t0.y - e.touches[0].clientY : t0.x - e.touches[0].clientX; pr = d > 8 ? Math.min(1, d / 110) : 0; ringSet(pr);
    }, { passive: true });
    sc.addEventListener('touchend', () => { const ok = pr >= 1; pr = 0; t0 = null; ringSet(0); if (ok) addPage(); }, { passive: true });
    let wacc = 0, wt = 0;
    sc.addEventListener('wheel', e => { if (el.classList.contains('pen') || !atEnd()) { wacc = 0; return; } const d = layout === 'stack' ? e.deltaY : e.deltaX; if (d <= 0) return; wacc += d; ringSet(wacc / 260); clearTimeout(wt); if (wacc >= 260) { wacc = 0; ringSet(0); addPage(); } else wt = setTimeout(() => { wacc = 0; ringSet(0); }, 450); }, { passive: true });
    function line(s, W) {
      if (!s.p.length) return;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (s.t === 'hl') { ctx.globalAlpha = .35; ctx.globalCompositeOperation = 'multiply'; }
      ctx.strokeStyle = s.c; ctx.lineWidth = s.w * W / 400 * (s.t === 'hl' ? 3 : 1);
      const P = s.p.map(q => toScr(q, W));
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > W * 1.2) { ctx.moveTo(b[0], b[1]); continue; } ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      if (P.length === 1) ctx.lineTo(P[0][0] + .1, P[0][1]);
      ctx.stroke(); ctx.restore();
    }
    function draw() { const W = PWf(); ctx.clearRect(0, 0, cv.width, cv.height); ink.forEach(s => line(s, W)); }
    const pt = e => { const r = cv.getBoundingClientRect(), W = PWf(); return fromScr(e.clientX - r.left, e.clientY - r.top, W); };
    let cur = null;
    function eraseAt(p) { const W = PWf(), r = 14 / W; const n = ink.length; ink = ink.filter(s => !s.p.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < r)); if (ink.length !== n) { redo = []; draw(); dirty(); } }
    cv.addEventListener('pointerdown', e => { if (!el.classList.contains('pen')) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); const p = pt(e); if (tool === 'er') { cur = { er: 1 }; eraseAt(p); return; } cur = { t: tool, c: tool === 'hl' && col === '#111827' ? '#fde047' : col, w: wid, p: [p] }; ink.push(cur); redo = []; draw(); });
    cv.addEventListener('pointermove', e => { if (!cur) return; const p = pt(e); if (cur.er) { eraseAt(p); return; } const l = cur.p[cur.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .0015) { cur.p.push(p); draw(); } });
    const up = () => { if (cur) dirty(); if (cur && !cur.er) cur.p = cur.p.map(q => [Math.round(q[0] * 1e4) / 1e4, Math.round(q[1] * 1e4) / 1e4]); cur = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const ro = new ResizeObserver(() => { size(); relayout(); }); ro.observe(page); ro.observe(txt); pic.onload = size; setTimeout(() => { renderCards(true); }, 40);
    function mode(m) {
      deselect(); closeWheel();
      el.classList.toggle('pen', m === 'pen'); el.classList.toggle('sel', m === 'sel');
      txt.contentEditable = m === 'sel' ? 'false' : 'true';
      if (m === 'sel') blocks();
      el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      el.querySelector('[data-bar=kb]').hidden = m !== 'kb'; el.querySelector('[data-bar=pen]').hidden = m !== 'pen';
      if (m === 'kb') setTimeout(() => txt.focus(), 30); else txt.blur();
    }

    /* ---- colour: one button, a small wheel; the colour under the finger shows in a small square, lifting the finger picks it ---- */
    let wh = null, hue = 210, sat = .8, val = 1;
    const hsv = (h, sa, v) => { const f = n => { const k = (n + h / 60) % 6; return v - v * sa * Math.max(0, Math.min(k, 4 - k, 1)); }; return '#' + [f(5), f(3), f(1)].map(x => ('0' + Math.round(x * 255).toString(16)).slice(-2)).join(''); };
    const setCol = c => { col = c; try { paintRecent(); } catch (x) { } el.querySelectorAll('.ne-cb').forEach(b => b.style.setProperty('--c', c)); if (tool === 'er') { tool = 'pen'; el.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'pen')); } };
    setCol(col);
    function closeWheel() { if (wh) { wh.remove(); wh = null; } }
    function openWheel(btn) {
      if (wh) { closeWheel(); return; }
      wh = document.createElement('div'); wh.className = 'ne-wh'; wh.innerHTML = '<canvas width="340" height="340"></canvas><canvas class="vs" width="340" height="44"></canvas><div class="pv"></div>';
      const r0 = btn.getBoundingClientRect(), er = el.getBoundingClientRect(); wh.style.top = (r0.bottom - er.top + 6) + 'px'; wh.style[ar ? 'right' : 'left'] = Math.max(8, Math.min(er.width - 196, ar ? er.right - r0.right : r0.left - er.left)) + 'px';
      el.appendChild(wh);
      const c = wh.querySelector('canvas'), g = c.getContext('2d'), vs = wh.querySelector('.vs'), vg = vs.getContext('2d'), pv = wh.querySelector('.pv');
      const paint = () => {
        const R = 170, img = g.createImageData(340, 340);
        for (let y = 0; y < 340; y++) for (let x = 0; x < 340; x++) { const dx = x - R, dy = y - R, d = Math.hypot(dx, dy), i = (y * 340 + x) * 4; if (d > R) continue; const h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, c2 = hsv(h, d / R, val); img.data[i] = parseInt(c2.substr(1, 2), 16); img.data[i + 1] = parseInt(c2.substr(3, 2), 16); img.data[i + 2] = parseInt(c2.substr(5, 2), 16); img.data[i + 3] = 255; }
        g.putImageData(img, 0, 0);
        const gr = vg.createLinearGradient(0, 0, 340, 0); gr.addColorStop(0, '#000'); gr.addColorStop(1, hsv(hue, sat, 1)); vg.fillStyle = gr; vg.fillRect(0, 0, 340, 44);
        const x = val * 336 + 2; vg.strokeStyle = '#fff'; vg.lineWidth = 4; vg.strokeRect(x - 3, 2, 6, 40);
        pv.style.setProperty('--c', hsv(hue, sat, val));
      };
      let drag = null;
      const at = (e, kind) => { const b = (kind === 'w' ? c : vs).getBoundingClientRect(); if (kind === 'w') { const x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1; hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; sat = Math.min(1, Math.hypot(x, y)); } else val = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); paint(); };
      const dn = k => e => { e.preventDefault(); e.target.setPointerCapture(e.pointerId); drag = k; at(e, k); };
      const mv = e => { if (drag) at(e, drag); };
      const upW = e => { if (!drag) return; const k = drag; drag = null; at(e, k); const cc = hsv(hue, sat, val); setCol(cc); pushRecent(cc); if (el.classList.contains('pen')) { } else { cmd('foreColor', cc); dirty(); } if (k === 'w') { paint(); } closeWheel(); };
      c.onpointerdown = dn('w'); vs.onpointerdown = dn('v'); c.onpointermove = vs.onpointermove = mv; c.onpointerup = vs.onpointerup = upW; c.onpointercancel = vs.onpointercancel = () => { drag = null; };
      paint();
    }
    /* ---- elements: a picture, a block of text, or any selected run of words; each can be deleted, replaced or sent on its own ---- */
    let selN = null, optEl = null;
    function blocks() {   /* loose text at the top level becomes blocks so every line can be picked */
      let run = [];
      const wrap = () => { if (!run.length) return; if (run.every(n => n.nodeType === 3 && !n.textContent.trim())) { run = []; return; } const d = document.createElement('div'); run[0].before(d); run.forEach(n => d.appendChild(n)); run = []; };
      [...txt.childNodes].forEach(n => { if (n.nodeType === 3 || (n.nodeType === 1 && !/^(DIV|P|UL|OL|BLOCKQUOTE)$/.test(n.tagName))) { if (n.nodeName === 'BR') { run.push(n); } else run.push(n); } else wrap(); });
      wrap();
    }
    function deselect() { el.querySelectorAll('.ne-selx,.ne-selp').forEach(x => x.classList.remove('ne-selx', 'ne-selp')); el.classList.remove('focus', 'picsel'); if (optEl) { optEl.remove(); optEl = null; } selN = null; }
    function selectEl(n) {
      deselect(); selN = n; el.classList.add('focus'); n.classList.add('ne-selx');
      const isPic = n === pic; if (isPic) el.classList.add('picsel'); else { let p = n; while (p.parentNode !== txt && p.parentNode) p = p.parentNode; if (p !== n) p.classList.add('ne-selp'); }
      optEl = document.createElement('div'); optEl.className = 'ne-opt';
      optEl.innerHTML = '<button class="ne-b ne-del" data-o="del" title="' + T.del1 + '">' + sv(I.del) + '</button>' + (isPic ? '<button class="ne-b" data-o="rep" title="' + T.rep + '">' + sv(I.swap) + '</button><button class="ne-b" data-o="big" title="' + T.big + '">' + sv(I.plus) + '</button><button class="ne-b" data-o="small" title="' + T.small + '">' + sv(I.minus) + '</button>' : '') + (isPic ? '' : '<button class="ne-b" data-o="mu" title="فوق">▲</button><button class="ne-b" data-o="md" title="تحت">▼</button>') + '<button class="ne-b" data-o="shr" title="' + T.shr + '">' + sv(I.shr) + '</button>' + (isPic ? '' : '<button class="ne-b" data-o="cp" title="نسخ">⧉</button><button class="ne-b" data-o="sp" title="اسمعها">🔊</button>') + toolBtns() + '<button class="ne-b" data-o="x">' + sv(I.x) + '</button>';
      page.appendChild(optEl);
      const pr = page.getBoundingClientRect(), r = n.getBoundingClientRect(); let top = r.top - pr.top - 50; if (top < 4) top = r.bottom - pr.top + 8;
      optEl.style.top = top + 'px'; optEl.style.left = Math.max(80, Math.min(pr.width - 80, r.left - pr.left + r.width / 2)) + 'px';
    }
    /* our own tools: o.tools = [{ id, label, icon, run(text, node) }] (e.g. add to the dictionary) */
    const toolBtns = () => (o.tools || []).map(t => '<button class="ne-b" data-o="t:' + t.id + '" title="' + (t.label || '') + '">' + (t.icon || t.label || '•') + '</button>').join('');
    const topBlock = n => { let b = n; while (b.parentNode && b.parentNode !== txt) b = b.parentNode; return b.parentNode === txt ? b : null; };
    function moveSel(dir) {
      const n = selN; if (!n || n === pic) return; const b = topBlock(n); if (!b) return;
      const nb = dir < 0 ? b.previousElementSibling : b.nextElementSibling; if (!nb) { showInd(dir < 0 ? 'هو فوق خلاص' : 'هو تحت خلاص'); return; }
      if (dir < 0) nb.before(b); else nb.after(b);
      selectEl(n); try { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { } dirty();
    }
    function speak(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = /[\u0600-\u06FF]/.test(t) ? 'ar' : 'en-US'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (x) { } }
    function pickSel(s) {   /* a long-press selection of 1, 2, 5, 10 words becomes an element of its own */
      if (!s || s.isCollapsed || !s.rangeCount || selN) return; const rg = s.getRangeAt(0); if (!txt.contains(rg.commonAncestorContainer)) return;
      clearTimeout(pickSel.t); pickSel.t = setTimeout(() => {
        const s2 = document.getSelection(); if (!s2 || s2.isCollapsed || !s2.rangeCount) return; const r2 = s2.getRangeAt(0); if (!txt.contains(r2.commonAncestorContainer)) return;
        const sp = document.createElement('span'); try { r2.surroundContents(sp); } catch (x) { return; } s2.removeAllRanges(); selectEl(sp);
      }, 450);
    }
    page.addEventListener('click', e => {
      if (!el.classList.contains('sel') || e.target.closest('.ne-opt')) return;
      if (e.target === pic && !pic.hidden) { selectEl(pic); return; }
      if (selN && selN.tagName === 'SPAN' && selN.contains(e.target)) return;
      let n = e.target.closest('.ne-txt') ? e.target : null; if (!n) { deselect(); return; }
      while (n.parentNode && n.parentNode !== txt) n = n.parentNode; if (n === txt || n.nodeType !== 1) { deselect(); return; }
      selectEl(n);
    });
    function shareSel() {
      const isPic = selN === pic, text = isPic ? '' : (selN.textContent || '').trim();
      if (!isPic) { try { (window.top || window).postMessage({ type: 'thabit-open-page', page: 'messenger', quote: text }, '*'); } catch (x) { } return; }
      try { fetch(base).then(r => r.blob()).then(b => { const f = new File([b], 'note.jpg', { type: b.type || 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }); }).catch(() => { }); } catch (x) { }
    }
    function optAct(a) {
      if (a === 'x') { deselect(); return; }
      if (a === 'del') { if (selN === pic) { base = null; pic.hidden = true; pic.removeAttribute('src'); picScale = 1; } else { const n = selN; const p = n.parentNode; n.remove(); if (p && p !== txt && !p.textContent.trim() && !p.querySelector('img')) p.remove(); } deselect(); size(); dirty(); return; }
      if (a === 'rep') { fileIn.click(); return; }
      if (a === 'big' || a === 'small') { picScale = Math.max(.2, Math.min(1, Math.round((picScale + (a === 'big' ? .1 : -.1)) * 10) / 10)); applyScale(); size(); setTimeout(() => { if (selN === pic) selectEl(pic); }, 30); dirty(); return; }
      if (a === 'shr') { shareSel(); showInd('اتبعتت للماسنجر ✓'.replace('اتبعتت', 'اتبعت')); return; }
      if (a === 'mu') { moveSel(-1); return; }
      if (a === 'md') { moveSel(1); return; }
      if (a === 'cp') { try { navigator.clipboard.writeText((selN.textContent || '').trim()); showInd('اتنسخ ✓'); } catch (x) { } return; }
      if (a === 'sp') { speak((selN.textContent || '').trim()); return; }
      if (a.indexOf('t:') === 0) { const t = (o.tools || []).find(z => 't:' + z.id === a); if (t) { try { t.run((selN.textContent || '').trim(), selN); showInd((t.label || '') + ' ✓'); } catch (x) { } } return; }
    }

    /* ---- keyboard-aware: the page always ends above the keyboard, and the caret never goes under it ---- */
    const vv = window.visualViewport, scr = el.querySelector('.ne-scroll');
    function caretVisible() {
      if (!el.isConnected || el.classList.contains('pen')) return;
      const s = document.getSelection(); if (!s || !s.rangeCount || !txt.contains(s.anchorNode)) return;
      const r = s.getRangeAt(0).cloneRange(); r.collapse(false);
      let rc = r.getClientRects()[0];
      if (!rc || (!rc.height && !rc.width)) { let n = s.anchorNode; if (n && n.nodeType === 3) n = n.parentNode; if (n && n.getBoundingClientRect) rc = n.getBoundingClientRect(); }
      if (!rc) return;
      const sr = page.getBoundingClientRect(), vb = (window.visualViewport ? window.visualViewport.offsetTop + window.visualViewport.height : innerHeight) - 130, lim = Math.min(sr.bottom, vb), pad = 36;
      if (rc.bottom > lim - pad) page.scrollTop += rc.bottom - lim + pad + 24;
      else if (rc.top < sr.top + 8) page.scrollTop -= sr.top - rc.top + 24;
    }
    function fitVV() {
      if (!vv) return;
      el.style.bottom = 'auto'; el.style.height = vv.height + 'px'; el.style.top = vv.offsetTop + 'px';
      scr.style.paddingBottom = '0'; setTimeout(caretVisible, 30);
    }
    if (vv) { vv.addEventListener('resize', fitVV); vv.addEventListener('scroll', fitVV); fitVV(); }
    txt.addEventListener('input', () => setTimeout(caretVisible, 0)); txt.addEventListener('keyup', caretVisible); txt.addEventListener('focus', () => setTimeout(caretVisible, 250));

    /* ---- recent colours: one tap re-applies a colour you already used ---- */
    let recent = []; try { recent = JSON.parse(localStorage.getItem('ne_recent') || '[]').filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 6); } catch (x) { }
    if (!recent.length) recent = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'];
    function paintRecent() { el.querySelectorAll('.ne-rec').forEach(h => { h.innerHTML = recent.map(c => '<button class="ne-dot' + (c === col ? ' on' : '') + '" data-rc="' + c + '" style="background:' + c + '"></button>').join(''); }); }
    function pushRecent(c) { recent = [c].concat(recent.filter(x => x !== c)).slice(0, 6); try { localStorage.setItem('ne_recent', JSON.stringify(recent)); } catch (x) { } paintRecent(); }
    paintRecent();
    /* ---- inline picture / voice note inside the text ---- */
    function insertHTML(h) { restore(); try { document.execCommand('insertHTML', false, h); } catch (x) { } dirty(); setTimeout(caretVisible, 50); }
    const picIn = document.createElement('input'); picIn.type = 'file'; picIn.accept = 'image/*'; picIn.multiple = true; picIn.hidden = true; el.appendChild(picIn);
    picIn.onchange = async () => { const fs = [...(picIn.files || [])]; picIn.value = ''; for (const f of fs) { try { const d = await shrink(f, 1000); insertHTML('<img class="ne-ii" src="' + d + '"><br>'); } catch (x) { } } };
    let mr = null, mchunks = [], mstream = null;
    async function recToggle(btn) {
      if (mr && mr.state === 'recording') { mr.stop(); return; }
      try {
        mstream = await navigator.mediaDevices.getUserMedia({ audio: true }); mchunks = [];
        mr = new MediaRecorder(mstream, { audioBitsPerSecond: 32000 });
        mr.ondataavailable = e => { if (e.data && e.data.size) mchunks.push(e.data); };
        mr.onstop = () => { btn.classList.remove('on'); btn.firstChild.textContent = '🎙'; mstream.getTracks().forEach(t => t.stop()); const bl = new Blob(mchunks, { type: mr.mimeType || 'audio/webm' }), fr = new FileReader(); fr.onload = () => insertHTML('<audio controls src="' + fr.result + '"></audio><br>'); fr.readAsDataURL(bl); };
        mr.start(); btn.classList.add('on'); btn.firstChild.textContent = '⏹';
      } catch (x) { showInd(T.retry, 'err'); }
    }
    let range = null;   /* the selection is kept so the toolbar acts on it even after a tap */
    const onSel = () => { const s = (el.getRootNode().getSelection ? el.getRootNode() : document).getSelection(); if (s && s.rangeCount && txt.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); if (el.classList.contains('sel')) pickSel(s); };
    document.addEventListener('selectionchange', onSel);
    function restore() { txt.focus(); if (!range) return; const s = document.getSelection(); s.removeAllRanges(); s.addRange(range); }
    function cmd(c, v) { restore(); try { document.execCommand(c, false, v); } catch (x) { } }
    function checklist() {
      restore(); cmd('insertUnorderedList');
      const s = document.getSelection(); let n = s.anchorNode; while (n && n !== txt && n.nodeName !== 'UL') n = n.parentNode;
      if (n && n.nodeName === 'UL') n.classList.toggle('ck');
    }
    /* paste: keep the formatting (bold, italic, lists, colours) exactly, drop everything that breaks direction or spacing */
    txt.addEventListener('paste', e => {
      const cd = e.clipboardData; if (!cd) return;
      const html = cd.getData('text/html'), plain = cd.getData('text/plain');
      e.preventDefault();
      if (html) {
        const t = document.createElement('template'); t.innerHTML = html.replace(/<!--[\s\S]*?-->/g, '');
        t.content.querySelectorAll('meta,style,script,title,link,head').forEach(x => x.remove());
        t.content.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h => { const d = document.createElement('div'), b = document.createElement('b'); b.append(...h.childNodes); d.appendChild(b); h.replaceWith(d); });
        t.content.querySelectorAll('table,thead,tbody,tr').forEach(x => { const d = document.createElement('div'); d.append(...x.childNodes); x.replaceWith(d); });
        t.content.querySelectorAll('td,th').forEach(x => { const d = document.createElement('div'); d.append(...x.childNodes); x.replaceWith(d); });
        t.content.querySelectorAll('[style]').forEach(x => { const st = (x.getAttribute('style') || '').split(';').filter(d => /^\s*(font-weight|font-style|text-decoration|color|background-color)\s*:/i.test(d) && !/unset|inherit|initial|normal|rgba?\(0,\s*0,\s*0/i.test(d.split(':')[1] || '')).join(';'); if (st) x.setAttribute('style', st); else x.removeAttribute('style'); });
        t.content.querySelectorAll('*').forEach(x => { x.removeAttribute('dir'); x.removeAttribute('class'); x.removeAttribute('id'); });
        const w = document.createTreeWalker(t.content, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
        nodes.forEach(n => { const v = n.nodeValue.replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' '); if (!v.trim() && /^(UL|OL|DIV|BODY|P|LI|#document-fragment)$/.test((n.parentNode.nodeName || '')) ) n.remove(); else n.nodeValue = v; });
        const box = document.createElement('div'); box.appendChild(t.content);
        const out = clean(box.innerHTML);
        if (out.replace(/<[^>]+>/g, '').trim() || /<img/i.test(out)) { document.execCommand('insertHTML', false, out); return; }
      }
      document.execCommand('insertText', false, plain.replace(/\r/g, ''));
    });
    txt.addEventListener('input', () => { dirty(); relayout(); });
    txt.addEventListener('click', e => { const li = e.target.closest('ul.ck > li'); if (!li) return; const r = li.getBoundingClientRect(), x = ar ? r.right - e.clientX : e.clientX - r.left; if (x < 30) { li.classList.toggle('done'); dirty(); } });
    el.addEventListener('pointerdown', e => { if (e.target.closest('.ne-bar button')) e.preventDefault(); });   /* keeps the keyboard and the selection while formatting */
    let busy = false;
    function ask(msg, yes, no) { return confirmBox(msg, yes || T.yes, no || T.no); }
    function flatten() {
      if (!ink.length && !base) return null;
      const W = 900, s = W / page.clientWidth, h = Math.min(6000, Math.ceil((ink.reduce((m, st) => Math.max(m, ...st.p.map(q => q[1])), 0) * W) + 30));
      const ph = base && !pic.hidden ? pic.offsetHeight * s : 0, H = Math.max(ph, h, 120);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
      if (ph) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); }
      if (ph) g.drawImage(pic, 0, 0, W, ph);
      const keep = ctx; const tmp = c.getContext('2d');
      ink.forEach(st => { tmp.save(); tmp.lineCap = 'round'; tmp.lineJoin = 'round'; if (st.t === 'hl') { tmp.globalAlpha = .35; tmp.globalCompositeOperation = 'multiply'; } tmp.strokeStyle = st.c; tmp.lineWidth = st.w * W / 400 * (st.t === 'hl' ? 3 : 1); tmp.beginPath(); tmp.moveTo(st.p[0][0] * W, st.p[0][1] * W); for (let i = 1; i < st.p.length; i++) { const a = st.p[i - 1], b = st.p[i]; tmp.quadraticCurveTo(a[0] * W, a[1] * W, (a[0] + b[0]) / 2 * W, (a[1] + b[1]) / 2 * W); } if (st.p.length === 1) tmp.lineTo(st.p[0][0] * W + .1, st.p[0][1] * W); tmp.stroke(); tmp.restore(); });
      void keep; return ph ? c.toDataURL('image/jpeg', .82) : c.toDataURL('image/png');
    }
    function close() { try { if (o.onClose) o.onClose(); } catch (x) { } if (vv) { vv.removeEventListener('resize', fitVV); vv.removeEventListener('scroll', fitVV); } try { if (mr && mr.state === 'recording') mr.stop(); } catch (x) { } ro.disconnect(); document.removeEventListener('selectionchange', onSel); el.remove(); }
    async function closeSave() { try { await flush(); } catch (x) { } if (saving) { try { await saving; } catch (x) { } } if (ind.classList.contains('err')) { if (!(await ask(ar ? 'ما اتحفظش. تقفل من غير حفظ؟' : 'Not saved. Close without saving?', ar ? 'اقفل' : 'Close', ar ? 'ارجع' : 'Back'))) return; } close(); }
    el.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || busy) return;
      if (b.dataset.rc) { /* handled below */ }
      if (b.dataset.m) { mode(b.dataset.m); return; }
      if (b.dataset.c) { cmd(b.dataset.c); dirty(); return; }
      if (b.dataset.fc) { cmd('foreColor', b.dataset.fc); dirty(); return; }
      if (b.dataset.hc) { cmd('hiliteColor', b.dataset.hc); dirty(); return; }
      if (b.dataset.fs) { cmd('fontSize', b.dataset.fs); dirty(); return; }
      if (b.dataset.t) { tool = b.dataset.t; el.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); return; }
      if (b.dataset.pc && 0) { col = b.dataset.pc; el.querySelectorAll('[data-pc]').forEach(x => x.classList.toggle('on', x === b)); if (tool === 'er') { tool = 'pen'; el.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'pen')); } return; }
      if (b.dataset.w) { wid = +b.dataset.w; el.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); return; }
      const a = b.dataset.a;
      if (a === 'ck') { checklist(); dirty(); return; }
      if (a === 'wheel') { openWheel(b); return; }
      if (a === 'applycol') { if (!el.classList.contains('pen')) { cmd('foreColor', col); dirty(); } pushRecent(col); return; }
      if (b.dataset.rc) { setCol(b.dataset.rc); pushRecent(b.dataset.rc); if (!el.classList.contains('pen')) { cmd('foreColor', b.dataset.rc); dirty(); } return; }
      if (a === 'pimg') { picIn.click(); return; }
      if (a === 'rec') { recToggle(b); return; }
      if (a === 'hlc') { cmd('hiliteColor', col); dirty(); return; }
      if (b.dataset.o) { optAct(b.dataset.o); return; }
      if (a === 'pgnext') { goPage(pgi + 1); return; }
      if (a === 'pgprev') { goPage(pgi - 1); return; }
      if (a === 'over') { overview(); return; }
      if (a === 'layout') { layMenu(b); return; }
      if (b.dataset.lay) { setLayout(b.dataset.lay); closeLay(); return; }
      if (a === 'uundo') { if (el.classList.contains('pen')) { if (ink.length) { redo.push(ink.pop()); draw(); dirty(); } } else cmd('undo'); return; }
      if (a === 'uredo') { if (el.classList.contains('pen')) { if (redo.length) { ink.push(redo.pop()); draw(); dirty(); } } else cmd('redo'); return; }
      if (a === 'un') { if (ink.length) { redo.push(ink.pop()); draw(); dirty(); } return; }
      if (a === 're') { if (redo.length) { ink.push(redo.pop()); draw(); dirty(); } return; }
      if (a === 'img') { fileIn.click(); return; }
      if (a === 'close') { closeSave(); return; }
      if (a === 'del') { if (await ask(T.del)) { busy = true; try { await o.onDelete(); close(); } catch (x) { busy = false; } } return; }
    });
    fileIn.onchange = async () => {
      const f = fileIn.files && fileIn.files[0]; fileIn.value = ''; if (!f) return;
      try { base = await shrink(f, 1600); pic.src = base; pic.hidden = false; applyScale(); mode('pen'); dirty(); } catch (x) { }
    };
    if (o.startPen || ((e0.base || (e0.ink && e0.ink.length)) && !String(e0.text || '').trim())) mode('pen'); else setTimeout(() => txt.focus(), 60);
    o.exists = o.exists || (() => !!e0.id);
    return { close };
  }

  /* ---------- showing a saved cell exactly as it was written: the page is drawn at its own width and scaled to fit ---------- */
  const VCSS = `.nep{position:relative;overflow:hidden;width:100%}
.nep-in{position:absolute;top:0;transform-origin:top left;left:0}
[dir=rtl] .nep-in,.nep-in[dir=rtl]{transform-origin:top right;left:auto;right:0}
.nep-in .nep-pic{display:block;width:100%;height:auto}
.nep-in .nep-t,.nep-in .nep-t div,.nep-in .nep-t p,.nep-in .nep-t li{unicode-bidi:plaintext;text-align:start}.nep-in .nep-ti{padding:14px 18px 0;font-size:19px;font-weight:800;line-height:1.5}.nep-in .nep-t{padding:18px;font-size:17px;line-height:1.8;white-space:pre-wrap;word-wrap:break-word}
.nep-in .nep-t ul,.nep-in .nep-t ol{padding-inline-start:26px;margin:4px 0}
.nep-in .nep-t ul.ck{list-style:none;padding-inline-start:4px}.nep-in .nep-t ul.ck li{position:relative;padding-inline-start:30px}
.nep-in .nep-t ul.ck li::before{content:'';position:absolute;inset-inline-start:2px;top:.45em;width:16px;height:16px;border-radius:5px;border:2px solid currentColor;opacity:.7;box-sizing:border-box}
.nep-in .nep-t ul.ck li.done{text-decoration:line-through;opacity:.6}.nep-in .nep-t ul.ck li.done::before{background:#34d399;border-color:#34d399;opacity:1}
.nep-in canvas{position:absolute;left:0;top:0;pointer-events:none}`;
  function view(n, dir) {
    const mt = (Array.isArray(n.ink) ? n.ink : []).find(q => q && q.t === 'meta'), ps = mt && mt.s >= .2 && mt.s < 1 ? ' style="width:' + (mt.s * 100) + '%;margin:0 auto"' : '';
    const pm = (Array.isArray(n.ink) ? n.ink : []).find(q => q && q.t === 'pages'), ttl = pm && pm.title ? String(pm.title).trim() : '';
    const pw = n.page_w || 380, esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    return '<div class="nep" data-pw="' + pw + '"><div class="nep-in" dir="' + (dir || 'auto') + '" style="width:' + pw + 'px">' +
      (ttl ? '<div class="nep-ti" dir="auto">' + esc(ttl) + '</div>' : '') +
      (n.base ? '<img class="nep-pic"' + ps + ' src="' + esc(n.base) + '" alt="">' : '') +
      (n.text ? '<div class="nep-t">' + clean(n.text) + '</div>' : '') +
      (n.ink ? '<canvas></canvas>' : '') + (!n.base && !n.ink && n.image ? '<img class="nep-pic" src="' + esc(n.image) + '" alt="">' : '') +
      '</div></div>';
  }
  /* call after the cells are on the page (and on resize) */
  function fit(root, notes) {
    root.querySelectorAll('.nep').forEach(box => {
      const inn = box.firstElementChild, pw = +box.dataset.pw, cv = inn.querySelector('canvas'), n = notes(box);
      const go = () => {
        const W = box.clientWidth || pw, sc = W / pw;
        let h = 0; [...inn.children].forEach(c => { if (c !== cv) h = Math.max(h, c.offsetTop + c.offsetHeight); });
        const ink = n && Array.isArray(n.ink) ? n.ink.filter(q => q && Array.isArray(q.p) && q.p.length) : [];
        const iy = ink.reduce((m, st) => Math.max(m, ...st.p.map(q => q[1])), 0) * pw + 16; h = Math.max(h, iy, 40);
        inn.style.height = h + 'px'; inn.style.transform = 'scale(' + sc + ')'; box.style.height = (h * sc) + 'px';
        if (cv) {
          const d = Math.min(2, devicePixelRatio || 1) * Math.max(1, sc); cv.width = pw * d; cv.height = h * d; cv.style.width = pw + 'px'; cv.style.height = h + 'px';
          const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
          ink.forEach(st => { if (!st.p || !st.p.length) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; if (st.t === 'hl') { g.globalAlpha = .35; g.globalCompositeOperation = 'multiply'; } g.strokeStyle = st.c; g.lineWidth = st.w * pw / 400 * (st.t === 'hl' ? 3 : 1); g.beginPath(); g.moveTo(st.p[0][0] * pw, st.p[0][1] * pw); for (let i = 1; i < st.p.length; i++) { const a = st.p[i - 1], b = st.p[i]; g.quadraticCurveTo(a[0] * pw, a[1] * pw, (a[0] + b[0]) / 2 * pw, (a[1] + b[1]) / 2 * pw); } if (st.p.length === 1) g.lineTo(st.p[0][0] * pw + .1, st.p[0][1] * pw); g.stroke(); g.restore(); });
        }
      };
      const im = inn.querySelector('img'); if (im && !im.complete) im.addEventListener('load', go, { once: true });
      go();
    });
  }
  window.ThabitNoteEditor = { open, clean, view, fit, VCSS };
})();
