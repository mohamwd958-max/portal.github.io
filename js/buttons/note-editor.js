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
.ne-save{height:38px;padding:0 16px;border:0;border-radius:12px;background:#34d399;color:#06281b;font:800 14px Cairo,Inter,sans-serif;cursor:pointer}
.ne-mode{display:flex;gap:4px;padding:3px;border-radius:14px;background:rgba(148,163,184,.14)}
.ne-mode .ne-b{width:42px;height:34px}
.ne-bar{display:flex;align-items:center;gap:2px;padding:6px 8px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid rgba(148,163,184,.14);flex:none}
.ne-bar::-webkit-scrollbar{display:none}
.ne-bar .sep{width:1px;height:22px;background:rgba(148,163,184,.25);margin:0 4px;flex:none}
.ne-dot{width:26px;height:26px;border-radius:50%;border:2px solid transparent;cursor:pointer;flex:none;padding:0;margin:0 2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.ne-dot.on{border-color:#34d399}
.ne-sz{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:0;background:transparent;cursor:pointer;flex:none;border-radius:10px}
.ne-sz i{display:block;border-radius:50%;background:currentColor}
.ne-sz.on{background:rgba(52,211,153,.18)}
.ne-scroll{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.ne-page{position:relative;width:min(760px,100%);margin:0 auto;min-height:100%}
.ne-txt{position:relative;z-index:1;min-height:60vh;padding:18px 18px 120px;outline:0;font-size:17px;line-height:1.8;user-select:text;-webkit-user-select:text;white-space:pre-wrap;word-wrap:break-word}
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
.ne-del{color:#f87171}
.ne-ask{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);padding:16px}
.ne-ask>div{width:min(340px,100%);border-radius:18px;padding:18px;background:#1f1f24;color:#ececf1;text-align:center}
.ne.light .ne-ask>div{background:#fff;color:#16161a}
.ne-ask .row{display:flex;gap:8px;margin-top:14px}.ne-ask button{flex:1;height:40px;border:0;border-radius:12px;font:800 14px Cairo,Inter,sans-serif;cursor:pointer;background:rgba(148,163,184,.2);color:inherit}
.ne-ask button.y{background:#f87171;color:#fff}`;
  const I = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>', kb: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>', hl: '<path d="M9 14l-4 4v2h4l4-4"/><path d="M9 14l7-9 4 4-9 7z"/>',
    er: '<path d="M8 20h12"/><path d="M5 15l8-8 6 6-6 6H9z"/>', img: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-9 8"/>',
    un: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -6)"/>', re: '<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 0 0 0 12h2" transform="translate(0 -6)"/>',
    ul: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    ol: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5l1.5-1V9M3.5 13.5a1.4 1.4 0 1 1 2 1.6L3.5 17h3"/>',
    ck: '<rect x="3" y="4" width="6" height="6" rx="1.5"/><path d="M4.5 7l1 1 2-2M13 7h8M3 16h6M13 16h8"/>',
    al: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>', ac: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>', ar: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
    tr: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>', del: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };
  const sv = p => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  const COLORS = ['#111827', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff'];
  const HCOL = ['#fde047', '#86efac', '#7dd3fc', '#f9a8d4'];
  /* text that comes back from the database is cleaned before it is shown: only formatting survives */
  function clean(html) {
    const t = document.createElement('template'); t.innerHTML = String(html || '');
    const OK = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, S: 1, STRIKE: 1, SPAN: 1, FONT: 1, DIV: 1, P: 1, BR: 1, UL: 1, OL: 1, LI: 1 };
    (function walk(n) {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1 || !OK[c.tagName]) { if (c.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|OBJECT)$/.test(c.tagName)) { walk(c); c.replaceWith(...c.childNodes); } else c.remove(); return; }
        const keep = {};
        const st = c.getAttribute('style') || '';
        st.split(';').forEach(d => { const m = d.split(':'); if (m.length < 2) return; const k = m[0].trim().toLowerCase(), v = m.slice(1).join(':').trim(); if (/^(color|background-color|font-size|text-align|text-decoration|font-weight|font-style)$/.test(k) && /^[#\w\s(),.%-]+$/.test(v)) keep[k] = v; });
        const cls = (c.getAttribute('class') || '').split(/\s+/).filter(x => x === 'ck' || x === 'done').join(' ');
        const col = c.tagName === 'FONT' ? c.getAttribute('color') : null, sz = c.tagName === 'FONT' ? c.getAttribute('size') : null;
        [...c.attributes].forEach(a => c.removeAttribute(a.name));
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
    const T = ar ? { ph: 'اكتب هنا…', save: 'حفظ', kb: 'كتابة', pen: 'قلم', img: 'صورة', del: 'تمسح الخانة دي؟', yes: 'امسح', no: 'لا', fail: 'ما اتحفظش، جرّب تاني', saving: '…' }
                 : { ph: 'Write here…', save: 'Save', kb: 'Type', pen: 'Pen', img: 'Picture', del: 'Delete this cell?', yes: 'Delete', no: 'Cancel', fail: 'Not saved, try again', saving: '…' };
    const el = document.createElement('div'); el.className = 'ne' + (o.light ? ' light' : ''); el.dir = ar ? 'rtl' : 'ltr';
    el.innerHTML = '<style>' + CSS + '</style>' +
      '<div class="ne-top"><button class="ne-b" data-a="close" aria-label="Close">' + sv(I.x) + '</button><h4></h4>' +
      '<div class="ne-mode"><button class="ne-b on" data-m="kb" title="' + T.kb + '">' + sv(I.kb) + '</button><button class="ne-b" data-m="pen" title="' + T.pen + '">' + sv(I.pen) + '</button></div>' +
      '<button class="ne-b" data-a="img" title="' + T.img + '">' + sv(I.img) + '</button>' +
      (o.onDelete ? '<button class="ne-b ne-del" data-a="del">' + sv(I.del) + '</button>' : '') +
      '<button class="ne-save" data-a="save">' + T.save + '</button></div>' +
      '<div class="ne-bar" data-bar="kb">' +
        '<button class="ne-b" data-c="bold" title="B"><b>B</b></button><button class="ne-b" data-c="italic"><i style="font-family:serif">I</i></button><button class="ne-b" data-c="underline"><u>U</u></button><button class="ne-b" data-c="strikeThrough"><s>S</s></button>' +
        '<span class="sep"></span>' + COLORS.slice(0, 7).map(c => '<button class="ne-dot" data-fc="' + c + '" style="background:' + c + '"></button>').join('') +
        '<span class="sep"></span>' + HCOL.map(c => '<button class="ne-dot" data-hc="' + c + '" style="background:' + c + ';border-radius:6px"></button>').join('') + '<button class="ne-b" data-hc="transparent" title="no highlight" style="font-size:12px">⌀</button>' +
        '<span class="sep"></span><button class="ne-b" data-fs="2" style="font-size:12px">A</button><button class="ne-b" data-fs="3" style="font-size:15px">A</button><button class="ne-b" data-fs="5" style="font-size:19px">A</button><button class="ne-b" data-fs="6" style="font-size:23px">A</button>' +
        '<span class="sep"></span><button class="ne-b" data-c="insertUnorderedList">' + sv(I.ul) + '</button><button class="ne-b" data-c="insertOrderedList">' + sv(I.ol) + '</button><button class="ne-b" data-a="ck">' + sv(I.ck) + '</button>' +
        '<span class="sep"></span><button class="ne-b" data-c="justifyLeft">' + sv(I.al) + '</button><button class="ne-b" data-c="justifyCenter">' + sv(I.ac) + '</button><button class="ne-b" data-c="justifyRight">' + sv(I.ar) + '</button>' +
        '<span class="sep"></span><button class="ne-b" data-c="removeFormat" title="clear">' + sv(I.tr) + '</button><button class="ne-b" data-c="undo">' + sv(I.un) + '</button><button class="ne-b" data-c="redo">' + sv(I.re) + '</button>' +
      '</div>' +
      '<div class="ne-bar" data-bar="pen" hidden>' +
        '<button class="ne-b on" data-t="pen" title="pen">' + sv(I.pen) + '</button><button class="ne-b" data-t="hl" title="highlighter">' + sv(I.hl) + '</button><button class="ne-b" data-t="er" title="eraser">' + sv(I.er) + '</button>' +
        '<span class="sep"></span>' + COLORS.map((c, i) => '<button class="ne-dot' + (i === 4 ? ' on' : '') + '" data-pc="' + c + '" style="background:' + c + '"></button>').join('') +
        '<span class="sep"></span>' + [2, 4, 7, 12].map((w, i) => '<button class="ne-sz' + (i === 1 ? ' on' : '') + '" data-w="' + w + '"><i style="width:' + (w + 3) + 'px;height:' + (w + 3) + 'px"></i></button>').join('') +
        '<span class="sep"></span><button class="ne-b" data-a="un">' + sv(I.un) + '</button><button class="ne-b" data-a="re">' + sv(I.re) + '</button>' +
      '</div>' +
      '<div class="ne-scroll"><div class="ne-page"><img class="ne-pic" alt="" hidden><div class="ne-txt" contenteditable="true"></div><canvas class="ne-cv"></canvas></div></div>' +
      '<input type="file" accept="image/*" hidden>';
    el.querySelector('h4').textContent = o.title || '';
    const txt = el.querySelector('.ne-txt'), cv = el.querySelector('.ne-cv'), page = el.querySelector('.ne-page'), pic = el.querySelector('.ne-pic'), fileIn = el.querySelector('input[type=file]');
    txt.dataset.ph = T.ph; txt.innerHTML = clean(e0.text || '');
    let base = e0.base || null;
    /* ink: strokes in page units (x as a fraction of the page width, y in the same unit), so they fit any screen */
    let ink = Array.isArray(e0.ink) ? e0.ink : [], redo = [], tool = 'pen', col = '#3b82f6', wid = 4;
    if (base) { pic.src = base; pic.hidden = false; }
    if (e0.page_w) page.style.width = 'min(' + e0.page_w + 'px,100%)';
    host.appendChild(el);
    try { document.execCommand('styleWithCSS', false, true); } catch (x) { }
    const ctx = cv.getContext('2d');
    function size() {
      const w = page.clientWidth, h = Math.max(page.scrollHeight, el.querySelector('.ne-scroll').clientHeight, txt.offsetHeight + (pic.hidden ? 0 : pic.offsetHeight));
      const d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; cv.style.height = h + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0); draw();
    }
    function line(s, W) {
      if (!s.p.length) return;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (s.t === 'hl') { ctx.globalAlpha = .35; ctx.globalCompositeOperation = 'multiply'; }
      ctx.strokeStyle = s.c; ctx.lineWidth = s.w * W / 400 * (s.t === 'hl' ? 3 : 1);
      ctx.beginPath(); ctx.moveTo(s.p[0][0] * W, s.p[0][1] * W);
      for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i]; ctx.quadraticCurveTo(a[0] * W, a[1] * W, (a[0] + b[0]) / 2 * W, (a[1] + b[1]) / 2 * W); }
      if (s.p.length === 1) ctx.lineTo(s.p[0][0] * W + .1, s.p[0][1] * W);
      ctx.stroke(); ctx.restore();
    }
    function draw() { const W = page.clientWidth; ctx.clearRect(0, 0, cv.width, cv.height); ink.forEach(s => line(s, W)); }
    const pt = e => { const r = cv.getBoundingClientRect(), W = page.clientWidth; return [(e.clientX - r.left) / W, (e.clientY - r.top) / W]; };
    let cur = null;
    function eraseAt(p) { const W = page.clientWidth, r = 14 / W; const n = ink.length; ink = ink.filter(s => !s.p.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < r)); if (ink.length !== n) { redo = []; draw(); } }
    cv.addEventListener('pointerdown', e => { if (!el.classList.contains('pen')) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); const p = pt(e); if (tool === 'er') { cur = { er: 1 }; eraseAt(p); return; } cur = { t: tool, c: tool === 'hl' && col === '#111827' ? '#fde047' : col, w: wid, p: [p] }; ink.push(cur); redo = []; draw(); });
    cv.addEventListener('pointermove', e => { if (!cur) return; const p = pt(e); if (cur.er) { eraseAt(p); return; } const l = cur.p[cur.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .0015) { cur.p.push(p); draw(); } });
    const up = () => { if (cur && !cur.er) cur.p = cur.p.map(q => [Math.round(q[0] * 1e4) / 1e4, Math.round(q[1] * 1e4) / 1e4]); cur = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const ro = new ResizeObserver(size); ro.observe(page); ro.observe(txt); pic.onload = size; setTimeout(size, 30);
    function mode(m) {
      el.classList.toggle('pen', m === 'pen');
      el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      el.querySelector('[data-bar=kb]').hidden = m !== 'kb'; el.querySelector('[data-bar=pen]').hidden = m !== 'pen';
      if (m === 'kb') setTimeout(() => txt.focus(), 30); else txt.blur();
    }
    let range = null;   /* the selection is kept so the toolbar acts on it even after a tap */
    document.addEventListener('selectionchange', () => { const s = (el.getRootNode().getSelection ? el.getRootNode() : document).getSelection(); if (s && s.rangeCount && txt.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); });
    function restore() { txt.focus(); if (!range) return; const s = document.getSelection(); s.removeAllRanges(); s.addRange(range); }
    function cmd(c, v) { restore(); try { document.execCommand(c, false, v); } catch (x) { } }
    function checklist() {
      restore(); cmd('insertUnorderedList');
      const s = document.getSelection(); let n = s.anchorNode; while (n && n !== txt && n.nodeName !== 'UL') n = n.parentNode;
      if (n && n.nodeName === 'UL') n.classList.toggle('ck');
    }
    txt.addEventListener('click', e => { const li = e.target.closest('ul.ck > li'); if (!li) return; const r = li.getBoundingClientRect(), x = ar ? r.right - e.clientX : e.clientX - r.left; if (x < 30) li.classList.toggle('done'); });
    el.addEventListener('pointerdown', e => { if (e.target.closest('.ne-bar button')) e.preventDefault(); });   /* keeps the keyboard and the selection while formatting */
    let busy = false;
    function ask(msg) { return new Promise(res => { const a = document.createElement('div'); a.className = 'ne-ask'; a.innerHTML = '<div><div></div><div class="row"><button class="n">' + T.no + '</button><button class="y">' + T.yes + '</button></div></div>'; a.querySelector('div>div').textContent = msg; a.onclick = e => { const y = e.target.closest('.y'), n = e.target.closest('.n'); if (y || n) { a.remove(); res(!!y); } }; el.appendChild(a); }); }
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
    function close() { ro.disconnect(); el.remove(); }
    el.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || busy) return;
      if (b.dataset.m) { mode(b.dataset.m); return; }
      if (b.dataset.c) { cmd(b.dataset.c); return; }
      if (b.dataset.fc) { cmd('foreColor', b.dataset.fc); return; }
      if (b.dataset.hc) { cmd('hiliteColor', b.dataset.hc); return; }
      if (b.dataset.fs) { cmd('fontSize', b.dataset.fs); return; }
      if (b.dataset.t) { tool = b.dataset.t; el.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); return; }
      if (b.dataset.pc) { col = b.dataset.pc; el.querySelectorAll('[data-pc]').forEach(x => x.classList.toggle('on', x === b)); if (tool === 'er') { tool = 'pen'; el.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'pen')); } return; }
      if (b.dataset.w) { wid = +b.dataset.w; el.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); return; }
      const a = b.dataset.a;
      if (a === 'ck') { checklist(); return; }
      if (a === 'un') { if (ink.length) { redo.push(ink.pop()); draw(); } return; }
      if (a === 're') { if (redo.length) { ink.push(redo.pop()); draw(); } return; }
      if (a === 'img') { fileIn.click(); return; }
      if (a === 'close') { close(); return; }
      if (a === 'del') { if (await ask(T.del)) { busy = true; try { await o.onDelete(); close(); } catch (x) { busy = false; } } return; }
      if (a === 'save') {
        const html = clean(txt.innerHTML), empty = !txt.textContent.trim() && !ink.length && !base;
        if (empty) { close(); return; }
        busy = true; b.textContent = T.saving;
        try { await o.onSave({ text: txt.textContent.trim() ? html : null, image: null, base: base, ink: ink.length ? ink : null, page_w: Math.round(page.clientWidth) }); close(); }
        catch (x) { busy = false; b.textContent = T.save; const h = el.querySelector('h4'); const t0 = h.textContent; h.textContent = T.fail; setTimeout(() => h.textContent = t0, 2500); }
      }
    });
    fileIn.onchange = async () => {
      const f = fileIn.files && fileIn.files[0]; fileIn.value = ''; if (!f) return;
      try { base = await shrink(f, 1600); pic.src = base; pic.hidden = false; mode('pen'); } catch (x) { }
    };
    if (o.startPen) mode('pen'); else setTimeout(() => txt.focus(), 60);
    return { close };
  }

  /* ---------- showing a saved cell exactly as it was written: the page is drawn at its own width and scaled to fit ---------- */
  const VCSS = `.nep{position:relative;overflow:hidden;width:100%}
.nep-in{position:absolute;top:0;transform-origin:top left;left:0}
[dir=rtl] .nep-in,.nep-in[dir=rtl]{transform-origin:top right;left:auto;right:0}
.nep-in .nep-pic{display:block;width:100%;height:auto}
.nep-in .nep-t{padding:18px;font-size:17px;line-height:1.8;white-space:pre-wrap;word-wrap:break-word}
.nep-in .nep-t ul,.nep-in .nep-t ol{padding-inline-start:26px;margin:4px 0}
.nep-in .nep-t ul.ck{list-style:none;padding-inline-start:4px}.nep-in .nep-t ul.ck li{position:relative;padding-inline-start:30px}
.nep-in .nep-t ul.ck li::before{content:'';position:absolute;inset-inline-start:2px;top:.45em;width:16px;height:16px;border-radius:5px;border:2px solid currentColor;opacity:.7;box-sizing:border-box}
.nep-in .nep-t ul.ck li.done{text-decoration:line-through;opacity:.6}.nep-in .nep-t ul.ck li.done::before{background:#34d399;border-color:#34d399;opacity:1}
.nep-in canvas{position:absolute;left:0;top:0;pointer-events:none}`;
  function view(n, dir) {
    const pw = n.page_w || 380, esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    return '<div class="nep" data-pw="' + pw + '"><div class="nep-in" dir="' + (dir || 'auto') + '" style="width:' + pw + 'px">' +
      (n.base ? '<img class="nep-pic" src="' + esc(n.base) + '" alt="">' : '') +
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
        const ink = n && Array.isArray(n.ink) ? n.ink : [];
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
