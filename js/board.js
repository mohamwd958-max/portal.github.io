/* ==========================================================
   Thabit Board — js/board.js
   لوحة لانهائية: قلم/هايلايتر/ممحاتين (فلاي أوت جنب القلم)، نص وستيكي بالسحب
   بحجم خط تلقائي، مقابض تكبير كاملة، أسهم متصلة بالعناصر، قفل،
   صور ولقطات شاشة (كاملة أو قص جزء)، تراجع/إعادة، لوحات متعددة، تصدير.
   التخزين حالياً محلي (localStorage). مكان ربط السيرفر: كائن Backend.
   ========================================================== */
(() => {
'use strict';

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const root = document.documentElement;
const body = document.body;
const cv = $('#cv'), ctx = cv.getContext('2d');
const mctx = document.createElement('canvas').getContext('2d');
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RTL = /[\u0590-\u08FF]/;
const FONT = '"Cairo", system-ui, sans-serif';
const CFG = { minZoom: .02, maxZoom: 8, maxImg: 1600, saveDelay: 600 };
const COLORS = ['auto', '#e5484d', '#f76b15', '#f5c518', '#30a46c', '#3e63dd', '#8e4ec6'];
const STICKY = ['#fff2a8', '#ffd1dc', '#c8f0d2', '#cfe3ff', '#e5d4ff'];
const PEN_SIZES = [2, 5, 12], ER_SIZES = [16, 36, 72];
const ICON_X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const SIDES = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const CORNERS = ['nw', 'ne', 'se', 'sw'], EDGES = ['n', 'e', 's', 'w'];
const CURSORS = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', p1: 'crosshair', p2: 'crosshair', cend: 'crosshair', dot: 'crosshair' };
const isInk = t => t === 'pen' || t === 'hl' || t === 'eraser';

/* Backend: لما تربط السيرفر، حط الدوال هنا (login / load / save / list) */
const Backend = { enabled: false };

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

/* ---------- state ---------- */
const S = { tool: 'select', shape: 'rect', color: 'auto', width: 5, sticky: STICKY[0], touchDraw: true, space: false, erMode: 'part', erSize: 36, penOpen: false, grid: (() => { try { return localStorage.getItem('thabit_grid') || ''; } catch { return ''; } })() };
let cam = { x: innerWidth / 2, y: innerHeight / 2, z: 1 };
let objs = [], imgs = {}, imgCache = {};
let msel = [], marq = null;
let sel = null, undo = [], redo = [], editing = null, placing = null;
const mouse = { x: 0, y: 0, on: false };
let boards = LS.get('thabit_index', []), cur = null;
const params = new URLSearchParams(location.search);
const viewMode = params.get('mode') === 'view';
const LINK = params.get('l');   /* رابط مشاركة: عرض فقط للكل، والتعديل بالقلم (الأدمن بالباسورد) أو بإذن منه */
const NATIVE_LIGHT = () => /(^|[#&])t=/.test(location.hash);
const LK = { gid: '', can: false, speak: false, locked: false, name: '', board: null };
const STUDENT = params.has('student');   /* سبيس الطالب: بيشتغل جوه داشبورد الطالب عن طريق دوال trainee_space_* */
if (STUDENT) document.body.classList.add('stu');
if (viewMode) body.classList.add('view');
if (LINK) { body.classList.add('view', 'lk'); root.dataset.theme = 'light'; }
let RO = false;   /* a shared space the student can only look at */
let EYE = false;
const canEdit = () => !viewMode && !RO && !EYE;

/* ---------- theme / toast / status ---------- */
const ink = () => root.dataset.theme === 'dark' ? '#f3f3f6' : '#1a1a1f';
const col = c => c === 'auto' ? ink() : c;
function setTheme(t) {
  root.dataset.theme = t;
  LS.set('thabit_theme', t);
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = t === 'dark' ? '#17171b' : '#ffffff';
  renderProps(); renderPen(); draw();
}
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600);
}
function status(s, txt) { $('#status').dataset.s = s; $('#statusTxt').textContent = txt; }

/* ---------- history ---------- */
const snap = () => JSON.stringify(objs, (k, v) => k[0] === '_' ? undefined : v);
function checkpoint() { undo.push(snap()); if (undo.length > 100) undo.shift(); redo = []; syncUndo(); }
function doUndo() { closeEditor(); if (!undo.length) return; redo.push(snap()); objs = JSON.parse(undo.pop()); sel = null; afterHistory(); }
function doRedo() { closeEditor(); if (!redo.length) return; undo.push(snap()); objs = JSON.parse(redo.pop()); sel = null; afterHistory(); }
function afterHistory() { syncUndo(); dirty(); draw(); renderProps(); }
function syncUndo() { $('#btnUndo').disabled = !undo.length; $('#btnRedo').disabled = !redo.length; }

/* ---------- geometry ---------- */
const toWorld = (sx, sy) => ({ x: (sx - cam.x) / cam.z, y: (sy - cam.y) / cam.z });
const getObj = id => objs.find(o => o.id === id);
const BOXED = o => o.t === 'n' || o.t === 'i' || o.t === 't' || (o.t === 'sh' && (o.k === 'rect' || o.k === 'ellipse'));
function cleanConns() {
  const ids = new Set(objs.map(o => o.id));
  objs = objs.filter(o => o.t !== 'c' || (ids.has(o.from.id) && (!o.to || ids.has(o.to.id))));
}
function sidePt(o, side) {
  const b = bounds(o);
  return side === 'n' ? { x: b.x + b.w / 2, y: b.y } : side === 's' ? { x: b.x + b.w / 2, y: b.y + b.h }
    : side === 'e' ? { x: b.x + b.w, y: b.y + b.h / 2 } : { x: b.x, y: b.y + b.h / 2 };
}
/* هندسة السهم المتصل: منحنى بيزيه بيلتوي حسب جهة الخروج والدخول */
function connGeom(c) {
  const a = getObj(c.from.id); if (!a) return null;
  const p0 = sidePt(a, c.from.side), n0 = SIDES[c.from.side]; let p1, n1 = null;
  if (c.to) { const t = getObj(c.to.id); if (!t) return null; p1 = sidePt(t, c.to.side); n1 = SIDES[c.to.side]; }
  else p1 = { x: c.tx, y: c.ty };
  const d = Math.hypot(p1.x - p0.x, p1.y - p0.y), k = clamp(d * .45, 24, 600);
  const c1 = { x: p0.x + n0[0] * k, y: p0.y + n0[1] * k };
  const c2 = n1 ? { x: p1.x + n1[0] * k, y: p1.y + n1[1] * k } : { x: p1.x, y: p1.y };
  const from = n1 ? c2 : c1;
  return { p0, c1, c2, p1, ang: Math.atan2(p1.y - from.y, p1.x - from.x) };
}
const bez = (g, t) => {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return { x: a * g.p0.x + b * g.c1.x + c * g.c2.x + d * g.p1.x, y: a * g.p0.y + b * g.c1.y + c * g.c2.y + d * g.p1.y };
};

/* حجم الخط التلقائي: أكبر خط يدخل جوه البوكس */
function wrapLines(c, text, maxW) {
  const out = [];
  for (const para of (text || '').split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const t = line ? line + ' ' + word : word;
      if (line && c.measureText(t).width > maxW) { out.push(line); line = word; } else line = t;
    }
    out.push(line);
  }
  return out;
}
const padOf = o => o.t === 'n' ? 14 : 6;
const fitCache = new Map();
function fitSize(o) {
  if (o.t === 't' && !o.fit) return o.fs;
  const pad = padOf(o), cap = o.t === 'n' ? o.h * .22 : 1e9;
  const hi0 = Math.max(6, Math.min(cap, o.h - 2 * pad) / 1.35);
  if (!(o.text || '').trim()) return hi0;
  const key = o.t + '|' + o.text + '|' + Math.round(o.w) + '|' + Math.round(o.h);
  const hit = fitCache.get(key); if (hit) return hit;
  let lo = 6, hi = hi0;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2; mctx.font = fontOf(o, mid);
    if (wrapLines(mctx, o.text, o.w - 2 * pad).length * mid * 1.35 <= o.h - 2 * pad) lo = mid; else hi = mid;
  }
  if (fitCache.size > 600) fitCache.clear();
  fitCache.set(key, lo); return lo;
}
function growText(o) { /* نص بدون fit: الارتفاع بيزيد مع الكتابة */
  mctx.font = fontOf(o, o.fs);
  /* like a whiteboard: a text made by a tap is as wide as what is typed and grows sideways with it; the first new line (or pulling the handle) fixes the width, then it only grows downwards */
  if (o.auto) { if (/\n/.test(o.text || '')) o.auto = false; else o.w = Math.max(o.fs * 1.2, mctx.measureText((o.text || '').replace(/\s+$/, '')).width + o.fs * .6) + 12; }
  o.h = Math.max(o.fs * 1.35 + 12, wrapLines(mctx, o.text, o.w - 12).length * o.fs * 1.35 + 12);
}

function bounds(o) {
  if (o.t === 's') {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of o.pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    const r = o.w / 2; return { x: a - r, y: b - r, w: c - a + o.w, h: d - b + o.w };
  }
  if (o.t === 'sh') return { x: Math.min(o.x1, o.x2), y: Math.min(o.y1, o.y2), w: Math.abs(o.x2 - o.x1), h: Math.abs(o.y2 - o.y1) };
  if (o.t === 'c') {
    const g = connGeom(o); if (!g) return { x: 0, y: 0, w: 0, h: 0 };
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i <= 20; i++) { const p = bez(g, i / 20); a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, p.x); d = Math.max(d, p.y); }
    return { x: a, y: b, w: c - a, h: d - b };
  }
  return { x: o.x, y: o.y, w: o.w, h: o.h };
}
function setBox(o, b) {
  if (o.t === 'sh') { o.x1 = b.x; o.y1 = b.y; o.x2 = b.x + b.w; o.y2 = b.y + b.h; }
  else { o.x = b.x; o.y = b.y; o.w = b.w; o.h = b.h; }
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function hit(o, x, y, tol) {
  if (o.t === 's') {
    const p = o.pts, r = o.w / 2 + tol;
    if (p.length === 1) return Math.hypot(x - p[0][0], y - p[0][1]) <= r;
    for (let i = 0; i < p.length - 1; i++) if (segDist(x, y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]) <= r) return true;
    return false;
  }
  if (o.t === 'c') {
    const g = connGeom(o); if (!g) return false;
    let prev = bez(g, 0);
    for (let i = 1; i <= 40; i++) { const q = bez(g, i / 40); if (segDist(x, y, prev.x, prev.y, q.x, q.y) <= o.w / 2 + tol) return true; prev = q; }
    return false;
  }
  if (o.t === 'sh' && (o.k === 'line' || o.k === 'arrow')) return segDist(x, y, o.x1, o.y1, o.x2, o.y2) <= o.w / 2 + tol;
  const b = bounds(o);
  return x >= b.x - tol && x <= b.x + b.w + tol && y >= b.y - tol && y <= b.y + b.h + tol;
}
function union(list) {
  const l = list.filter(o => o.t !== 'c' || connGeom(o));
  if (!l.length) return null;
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const o of l) { const r = bounds(o); a = Math.min(a, r.x); b = Math.min(b, r.y); c = Math.max(c, r.x + r.w); d = Math.max(d, r.y + r.h); }
  return { x: a, y: b, w: c - a, h: d - b };
}

/* ---------- مقابض التحكم ---------- */
function hlist(o) { /* مقابض التكبير (إحداثيات العالم) */
  if (o.lock) return [];
  if (BOXED(o)) {
    const b = bounds(o), mx = b.x + b.w / 2, my = b.y + b.h / 2, r = b.x + b.w, bt = b.y + b.h;
    return [['nw', b.x, b.y], ['n', mx, b.y], ['ne', r, b.y], ['e', r, my], ['se', r, bt], ['s', mx, bt], ['sw', b.x, bt], ['w', b.x, my]].map(([id, x, y]) => ({ id, x, y }));
  }
  if (o.t === 'sh') return [{ id: 'p1', x: o.x1, y: o.y1 }, { id: 'p2', x: o.x2, y: o.y2 }];
  if (o.t === 'c') { const g = connGeom(o); return g ? [{ id: 'cend', x: g.p1.x, y: g.p1.y }] : []; }
  return [];
}
function dotsOf(o) { /* نقط خروج الأسهم (إحداثيات الشاشة) */
  if (!BOXED(o)) return [];
  return Object.keys(SIDES).map(sd => {
    const p = sidePt(o, sd), n = SIDES[sd];
    return { side: sd, x: cam.x + p.x * cam.z + n[0] * 24, y: cam.y + p.y * cam.z + n[1] * 24 };
  });
}
function hitHandle(o, sx, sy) {
  for (const d of dotsOf(o)) if (Math.hypot(d.x - sx, d.y - sy) < 12) return { k: 'dot', id: 'dot', side: d.side };
  for (const h of hlist(o)) if (Math.hypot(cam.x + h.x * cam.z - sx, cam.y + h.y * cam.z - sy) < 11) return { k: 'h', id: h.id };
  return null;
}
function resizeBox(b, h, p, minS) {
  let l = b.x, t = b.y, r = b.x + b.w, bt = b.y + b.h;
  if (h.length === 2) { /* ركن: تكبير متناسب */
    const ox = h.includes('w') ? r : l, oy = h.includes('n') ? bt : t;
    const sc = Math.max(Math.abs(p.x - ox) / Math.max(b.w, 1), Math.abs(p.y - oy) / Math.max(b.h, 1), minS / Math.max(Math.min(b.w, b.h), 1));
    const nw = Math.max(b.w, 1) * sc, nh = Math.max(b.h, 1) * sc;
    if (h.includes('w')) { r = ox; l = r - nw; } else { l = ox; r = l + nw; }
    if (h.includes('n')) { bt = oy; t = bt - nh; } else { t = oy; bt = t + nh; }
  } else { /* حافة: تمدد في اتجاه واحد */
    if (h === 'w') l = Math.min(p.x, r - minS); if (h === 'e') r = Math.max(p.x, l + minS);
    if (h === 'n') t = Math.min(p.y, bt - minS); if (h === 's') bt = Math.max(p.y, t + minS);
  }
  return { x: l, y: t, w: r - l, h: bt - t };
}

/* ---------- drawing ---------- */
function getImg(ref) {
  let im = imgCache[ref];
  if (!im) { im = imgCache[ref] = new Image(); im.crossOrigin = 'anonymous'; im.onload = draw; im.src = imgs[ref] || ''; }
  return im;
}
const fontOf = (o, s) => `${o.i ? 'italic ' : ''}${o.b ? 700 : 500} ${s}px ${FONT}`;
function drawBoxText(c, o, color) {
  const pad = padOf(o), s = fitSize(o);
  c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); c.clip();
  c.font = fontOf(o, s); c.textBaseline = 'top'; c.fillStyle = color; c.strokeStyle = color; c.lineWidth = Math.max(1, s / 14);
  wrapLines(c, o.text, o.w - 2 * pad).forEach((ln, i) => {
    const r = RTL.test(ln); c.direction = r ? 'rtl' : 'ltr'; c.textAlign = r ? 'right' : 'left';
    const x = r ? o.x + o.w - pad : o.x + pad, y = o.y + pad + i * s * 1.35;
    c.fillText(ln, x, y);
    if (o.u || o.s) { const w = c.measureText(ln).width, x0 = r ? x - w : x; c.beginPath(); if (o.u) { c.moveTo(x0, y + s * 1.12); c.lineTo(x0 + w, y + s * 1.12); } if (o.s) { c.moveTo(x0, y + s * .6); c.lineTo(x0 + w, y + s * .6); } c.stroke(); }
  });
  c.restore();
}
function arrowHead(c, x, y, a, w) {
  const h = Math.max(12, w * 4);
  c.moveTo(x - h * Math.cos(a - .45), y - h * Math.sin(a - .45)); c.lineTo(x, y); c.lineTo(x - h * Math.cos(a + .45), y - h * Math.sin(a + .45));
}
function drawObj(c, o) {
  if (o._edit && o.t !== 'n') return;
  c.save();
  if (o.t === 's') {
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = col(o.color); c.lineWidth = o.w;
    if (o.hl) { c.globalAlpha = .35; c.lineCap = 'butt'; }
    const p = o.pts; c.beginPath();
    if (p.length === 1) { c.arc(p[0][0], p[0][1], o.w / 2, 0, 7); c.fill(); }
    else {
      c.moveTo(p[0][0], p[0][1]);
      for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
      c.lineTo(p[p.length - 1][0], p[p.length - 1][1]); c.stroke();
    }
  } else if (o.t === 'sh') {
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col(o.color); c.lineWidth = o.w; c.beginPath();
    const b = bounds(o);
    if (o.k === 'rect') c.roundRect(b.x, b.y, b.w, b.h, Math.min(8, b.w / 4, b.h / 4));
    else if (o.k === 'ellipse') c.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, 7);
    else { c.moveTo(o.x1, o.y1); c.lineTo(o.x2, o.y2); if (o.k === 'arrow') arrowHead(c, o.x2, o.y2, Math.atan2(o.y2 - o.y1, o.x2 - o.x1), o.w); }
    c.stroke();
  } else if (o.t === 'c') {
    const g = connGeom(o);
    if (g) {
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col(o.color); c.lineWidth = o.w; c.beginPath();
      c.moveTo(g.p0.x, g.p0.y); c.bezierCurveTo(g.c1.x, g.c1.y, g.c2.x, g.c2.y, g.p1.x, g.p1.y);
      arrowHead(c, g.p1.x, g.p1.y, g.ang, o.w); c.stroke();
    }
  } else if (o.t === 't') {
    drawBoxText(c, o, col(o.color));
  } else if (o.t === 'n') {
    c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
    c.fillStyle = o.color; c.beginPath(); c.roundRect(o.x, o.y, o.w, o.h, 6); c.fill();
    c.shadowColor = 'transparent';
    if (!o._edit) drawBoxText(c, o, '#1a1a1f');
  } else if (o.t === 'i') {
    const im = getImg(o.ref);
    if (im.complete && im.naturalWidth) c.drawImage(im, o.x, o.y, o.w, o.h);
    else { c.fillStyle = 'rgba(128,128,128,.2)'; c.fillRect(o.x, o.y, o.w, o.h); }
  }
  c.restore();
}

let raf = 0;
function draw() { if (!raf) raf = requestAnimationFrame(render); }
function drawSelection(o, bare) {
  const b = bounds(o), z = cam.z, X = v => cam.x + v * z, Y = v => cam.y + v * z;
  const isT = o.t === 't' || o.t === 'n';
  ctx.lineWidth = 1.5; ctx.strokeStyle = isT && o._edit ? '#8fb0ff' : isT ? '#1d4ed8' : '#4262ff';
  if (isT && !o._edit) { ctx.save(); ctx.globalAlpha = .22; ctx.lineWidth = 6; ctx.strokeRect(X(b.x) - 4, Y(b.y) - 4, b.w * z + 8, b.h * z + 8); ctx.restore(); ctx.lineWidth = 2; }
  if (BOXED(o)) ctx.strokeRect(X(b.x), Y(b.y), b.w * z, b.h * z);
  else if (o.t === 's') { ctx.setLineDash([5, 4]); ctx.strokeRect(X(b.x) - 4, Y(b.y) - 4, b.w * z + 8, b.h * z + 8); ctx.setLineDash([]); }
  if (bare) return;
  for (const h of hlist(o)) {
    const x = X(h.x), y = Y(h.y); ctx.fillStyle = '#fff'; ctx.beginPath();
    if (CORNERS.includes(h.id)) ctx.rect(x - 4, y - 4, 8, 8);
    else if (h.id === 'n' || h.id === 's') ctx.roundRect(x - 7, y - 2.5, 14, 5, 2.5);
    else if (h.id === 'e' || h.id === 'w') ctx.roundRect(x - 2.5, y - 7, 5, 14, 2.5);
    else ctx.arc(x, y, 4.5, 0, 7);
    ctx.fill(); ctx.stroke();
  }
  for (const d of dotsOf(o)) {
    ctx.beginPath(); ctx.arc(d.x, d.y, 6, 0, 7); ctx.fillStyle = '#4262ff'; ctx.fill();
    ctx.beginPath(); ctx.arc(d.x, d.y, 2.2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  }
}
function drawGrid() {
  /* like Miro / whiteboard: thin minor lines, every 4th line stronger; the spacing re-scales by x4 so cells never get tiny or huge */
  let minor = 50 * cam.z; while (minor < 30) minor *= 4; while (minor >= 120) minor /= 4;
  const major = minor * 4, W = cv.width / (devicePixelRatio || 1), H = cv.height / (devicePixelRatio || 1);
  const lines = (step, alpha) => {
    ctx.globalAlpha = alpha; ctx.beginPath();
    for (let x = ((cam.x % step) + step) % step; x < W; x += step) { ctx.moveTo(Math.round(x) + .5, 0); ctx.lineTo(Math.round(x) + .5, H); }
    for (let y = ((cam.y % step) + step) % step; y < H; y += step) { ctx.moveTo(0, Math.round(y) + .5); ctx.lineTo(W, Math.round(y) + .5); }
    ctx.stroke();
  };
  ctx.save(); ctx.strokeStyle = S.grid; ctx.lineWidth = 1;
  const soft = S.grid === '#ffffff' || S.grid === '#000000';
  lines(minor, soft ? .09 : .13); lines(major, soft ? .2 : .3);
  ctx.restore();
}
function drawMulti() {
  const X = v => cam.x + v * cam.z, Y = v => cam.y + v * cam.z;
  ctx.save(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#4262ff';
  if (msel.length) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    ctx.setLineDash([5, 4]);
    for (const o of msel) { const q = bounds(o); a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x + q.w); d = Math.max(d, q.y + q.h); ctx.strokeRect(X(q.x) - 3, Y(q.y) - 3, q.w * cam.z + 6, q.h * cam.z + 6); }
    ctx.setLineDash([]); if (!marq) ctx.strokeRect(X(a) - 8, Y(b) - 8, (c - a) * cam.z + 16, (d - b) * cam.z + 16);
  }
  if (marq && marq.pts.length > 1) {
    ctx.setLineDash([2, 6]); ctx.lineCap = 'round'; ctx.lineWidth = 2.5; ctx.fillStyle = 'rgba(66,98,255,.07)';
    ctx.beginPath(); marq.pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke(); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
const inPoly = (pt, poly) => { let c = false; for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) { const a = poly[i], b = poly[k]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
function lassoHits(pts) {
  const tol = 6 / cam.z;
  return objs.filter(o => {
    if (o.t === 'c') return false; const q = bounds(o);
    if (pts.some(p => p[0] > q.x - tol && p[0] < q.x + q.w + tol && p[1] > q.y - tol && p[1] < q.y + q.h + tol)) return true;
    return pts.length > 3 && inPoly([q.x + q.w / 2, q.y + q.h / 2], pts);
  });
}
function render() {
  raf = 0;
  const dpr = devicePixelRatio || 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * cam.x, dpr * cam.y);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (S.grid) drawGrid();
  ctx.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * cam.x, dpr * cam.y);
  for (const o of objs) drawObj(ctx, o);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (sel && canEdit()) drawSelection(sel, !!sel._edit);
  if (msel.length || marq) drawMulti();
  renderTx();
  if (g && g.k === 'conn' && g.hover) { /* تلميح: نقط الاتصال على العنصر الهدف */
    for (const sd of Object.keys(SIDES)) {
      const p = sidePt(g.hover, sd); ctx.beginPath(); ctx.arc(cam.x + p.x * cam.z, cam.y + p.y * cam.z, 6, 0, 7);
      ctx.fillStyle = '#4262ff'; ctx.fill();
    }
  }
  if (g && g.k === 'box' && g.rect) {
    const r = g.rect; ctx.setLineDash([6, 4]); ctx.strokeStyle = '#4262ff'; ctx.lineWidth = 1.5;
    ctx.strokeRect(cam.x + r.x * cam.z, cam.y + r.y * cam.z, r.w * cam.z, r.h * cam.z); ctx.setLineDash([]);
  }
  if (placing && mouse.on) {
    const pw = placing.w * cam.z, ph = placing.h * cam.z;
    ctx.globalAlpha = .85; ctx.drawImage(placing.src, mouse.x - pw / 2, mouse.y - ph / 2, pw, ph); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#4262ff'; ctx.lineWidth = 1.5; ctx.strokeRect(mouse.x - pw / 2, mouse.y - ph / 2, pw, ph);
  } else if (S.tool === 'eraser' && S.erMode === 'part' && mouse.on && canEdit()) {
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, S.erSize / 2, 0, 7);
    ctx.fillStyle = 'rgba(128,128,128,.15)'; ctx.fill(); ctx.strokeStyle = ink(); ctx.lineWidth = 1.5; ctx.stroke();
  }
  syncGrid();
  $('#zoomPct').textContent = Math.round(cam.z * 100) + '%';
}
/* الشبكة اللانهائية: الـ CSS بيقرأ المتغيرات دي */
function syncGrid() {
  let size = 100 * cam.z;
  while (size < 40) size *= 5;
  while (size > 200) size /= 5;
  root.style.setProperty('--gs', size + 'px');
  root.style.setProperty('--gx', (cam.x % size) + 'px');
  root.style.setProperty('--gy', (cam.y % size) + 'px');
}
function resize() {
  const dpr = devicePixelRatio || 1;
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  renderPen(); draw();
}

/* ---------- camera ---------- */
function zoomAt(sx, sy, nz) {
  nz = clamp(nz, CFG.minZoom, CFG.maxZoom);
  const wx = (sx - cam.x) / cam.z, wy = (sy - cam.y) / cam.z;
  cam.z = nz; cam.x = sx - wx * nz; cam.y = sy - wy * nz; draw(); dirty(true);
}
function fit() {
  const b = union(objs);
  if (!b) { cam = { x: innerWidth / 2, y: innerHeight / 2, z: 1 }; draw(); return; }
  const pad = 90, z = clamp(Math.min((innerWidth - pad * 2) / Math.max(b.w, 1), (innerHeight - pad * 2) / Math.max(b.h, 1)), CFG.minZoom, 2);
  cam.z = z; cam.x = innerWidth / 2 - (b.x + b.w / 2) * z; cam.y = innerHeight / 2 - (b.y + b.h / 2) * z; draw(); dirty(true);
}
const camLocked = () => FOLLOW.on && !FOLLOW.free && !(cloud && cloud.admin);
cv.addEventListener('wheel', e => {
  e.preventDefault(); if (camLocked()) return; closeEditor();
  const mouseWheel = e.deltaX === 0 && Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY);
  /* وضع "العجلة تكبّر/تصغّر" (الافتراضي) أو "العجلة تحرّك": زرار صغير جنب أزرار التكبير */
  if (e.ctrlKey || e.metaKey || (S.wheelZoom ? e.deltaX === 0 : mouseWheel)) zoomAt(e.clientX, e.clientY, cam.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)));
  else { cam.x -= e.deltaX; cam.y -= e.deltaY; draw(); dirty(true); }
}, { passive: false });

S.wheelZoom = true;

/* ---------- pointer gestures ---------- */
const ptrs = new Map();
let g = null, pinch = null;

function cancelGesture() {
  if (g && (g.k === 'draw' || g.k === 'shape')) { objs = objs.filter(o => o !== g.o); undo.pop(); syncUndo(); }
  g = null; draw();
}
function startPinch() {
  if (camLocked()) return;
  const [a, b] = [...ptrs.values()];
  pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, cam: { ...cam } };
}
function movePinch() {
  const [a, b] = [...ptrs.values()];
  const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
  const z = clamp(pinch.cam.z * d / pinch.d, CFG.minZoom, CFG.maxZoom);
  const wx = (pinch.cx - pinch.cam.x) / pinch.cam.z, wy = (pinch.cy - pinch.cam.y) / pinch.cam.z;
  cam.z = z; cam.x = cx - wx * z; cam.y = cy - wy * z; draw();
}
function objAt(w, skipId) {
  for (let i = objs.length - 1; i >= 0; i--) { const o = objs[i]; if (BOXED(o) && o.id !== skipId && hit(o, w.x, w.y, 6 / cam.z)) return o; }
  return null;
}
function nearestSide(o, w) {
  let best = 'n', bd = 1e9;
  for (const sd of Object.keys(SIDES)) { const p = sidePt(o, sd), d = Math.hypot(p.x - w.x, p.y - w.y); if (d < bd) { bd = d; best = sd; } }
  return best;
}

cv.addEventListener('pointerdown', e => {
  closeEditor();
  cv.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (placing && e.button === 0) { placeShot(e.clientX, e.clientY); return; }
  if (ptrs.size === 2) { cancelGesture(); if (!camLocked()) startPinch(); return; }
  if (ptrs.size > 2) return;
  const touch = e.pointerType === 'touch';
  const w = toWorld(e.clientX, e.clientY);
  const tool = S.tool;
  const pan = e.button === 1 || e.button === 2 || tool === 'hand' || S.space || !canEdit() || (touch && !S.touchDraw);
  const startPan = () => { if (camLocked()) return; g = { k: 'pan', id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y }; body.dataset.panning = '1'; };
  if (pan) { startPan(); return; }
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const tol = 8 / cam.z;

  if (tool === 'pen' || tool === 'hl') {
    checkpoint();
    const o = { id: uid(), t: 's', pts: [[w.x, w.y]], color: S.color, w: tool === 'hl' ? S.width * 3 : S.width, hl: tool === 'hl' };
    objs.push(o); g = { k: 'draw', id: e.pointerId, o };
  } else if (tool === 'shape') {
    checkpoint();
    const o = { id: uid(), t: 'sh', k: S.shape, x1: w.x, y1: w.y, x2: w.x, y2: w.y, color: S.color, w: 4 };
    objs.push(o); g = { k: 'shape', id: e.pointerId, o };
  } else if (tool === 'eraser') {
    g = { k: 'erase', id: e.pointerId, did: false, last: w };
    S.erMode === 'obj' ? eraseAt(w, tol, g) : erasePart(w, w, g);
  } else if (tool === 'text' || tool === 'sticky') {
    g = { k: 'box', id: e.pointerId, x0: w.x, y0: w.y, sx: e.clientX, sy: e.clientY, rect: null };
  } else { /* select */
    if (sel) {
      const hh = hitHandle(sel, e.clientX, e.clientY);
      if (hh && hh.k === 'dot') {
        checkpoint();
        const c = { id: uid(), t: 'c', from: { id: sel.id, side: hh.side }, to: null, tx: w.x, ty: w.y, color: S.color, w: 3 };
        objs.push(c); g = { k: 'conn', id: e.pointerId, o: c, isNew: true, sx: e.clientX, sy: e.clientY, hover: null }; return;
      }
      if (hh && hh.id === 'cend') { g = { k: 'conn', id: e.pointerId, o: sel, isNew: false, did: false, hover: null }; return; }
      if (hh) { g = { k: 'hresize', id: e.pointerId, o: sel, h: hh.id, orig: JSON.parse(JSON.stringify(sel)), did: false }; return; }
    }
    let found = null;
    /* two passes: first whatever the finger is really ON (topmost), only then the grab-rim around boxes, so a box under another one is not stolen by the top one's rim */
    for (let i = objs.length - 1; i >= 0 && !found; i--) if (hit(objs[i], w.x, w.y, tol)) found = objs[i];
    for (let i = objs.length - 1; i >= 0 && !found; i--) if ((objs[i].t === 't' || objs[i].t === 'n') && hit(objs[i], w.x, w.y, 16 / cam.z)) found = objs[i];
    if (msel.length) {
      if (found && msel.includes(found)) { g = { k: 'mmove', id: e.pointerId, list: msel.map(o => ({ o, orig: JSON.parse(JSON.stringify(o)) })), w, did: false }; return; }
      msel = []; renderProps();
    }
    sel = found; renderProps(); draw();
    if (!found) {
      g = { k: 'marq', id: e.pointerId, pts: [[w.x, w.y]], sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, wait: touch };
      if (touch) { const gg = g; setTimeout(() => { if (g === gg && gg.wait) { gg.wait = false; try { navigator.vibrate && navigator.vibrate(25); } catch { } toast('حدّد حوالين الحاجات اللي عايزها'); } }, 380); }
      return;
    }
    if (found && !found.lock && found.t !== 'c') {
      const q = bounds(found), ins = Math.min(10 / cam.z, q.w / 4, q.h / 4);
      const inner = (found.t === 't' || found.t === 'n') && w.x > q.x + ins && w.x < q.x + q.w - ins && w.y > q.y + ins && w.y < q.y + q.h - ins;
      found._mv = true;
      g = { k: 'move', id: e.pointerId, o: found, orig: JSON.parse(JSON.stringify(found)), w, did: false, inner };
    }
    else startPan();
  }
});

function eraseAt(w, tol, gg) {
  for (let i = objs.length - 1; i >= 0; i--) {
    if (!objs[i].lock && hit(objs[i], w.x, w.y, tol)) {
      if (!gg.did) { checkpoint(); gg.did = true; }
      if (sel === objs[i]) sel = null;
      objs.splice(i, 1); cleanConns(); draw(); break;
    }
  }
}
/* ممحاة الجزء: بتقص الخطوط (قلم/هايلايتر) وتسيب الباقي */
function densify(p, step) {
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step) || 1;
    for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
function erasePart(a, b, gg) {
  const r = S.erSize / 2 / cam.z, steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (r / 2)));
  for (let i = 0; i <= steps; i++) cutAt(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps, r, gg);
}
function cutAt(cx, cy, r, gg) {
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i]; if (o.t !== 's' || o.lock) continue;
    const bb = bounds(o), rr = r + o.w / 2;
    if (cx < bb.x - rr || cx > bb.x + bb.w + rr || cy < bb.y - rr || cy > bb.y + bb.h + rr) continue;
    const pts = densify(o.pts, Math.max(rr / 2, .5)), runs = []; let run = [], cut = false;
    for (const q of pts) {
      if (Math.hypot(q[0] - cx, q[1] - cy) < rr) { cut = true; if (run.length) runs.push(run); run = []; } else run.push(q);
    }
    if (!cut) continue;
    if (run.length) runs.push(run);
    if (!gg.did) { checkpoint(); gg.did = true; }
    if (sel === o) sel = null;
    objs.splice(i, 1, ...runs.filter(x => x.length > 1).map(x => ({ ...o, id: uid(), pts: x })));
    draw();
  }
}
function applyMove(o, orig, dx, dy) {
  if (o.t === 's') o.pts = orig.pts.map(p => [p[0] + dx, p[1] + dy]);
  else if (o.t === 'sh') { o.x1 = orig.x1 + dx; o.x2 = orig.x2 + dx; o.y1 = orig.y1 + dy; o.y2 = orig.y2 + dy; }
  else if (o.t !== 'c') { o.x = orig.x + dx; o.y = orig.y + dy; }
}

cv.addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
  if (placing || (S.tool === 'eraser' && S.erMode === 'part')) draw();
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size >= 2) { movePinch(); return; }
  if (!g) { /* شكل المؤشر فوق المقابض */
    if (S.tool === 'select' && sel && canEdit()) { const hh = hitHandle(sel, e.clientX, e.clientY); cv.style.cursor = hh ? CURSORS[hh.id] : ''; }
    return;
  }
  if (g.id !== e.pointerId) return;
  const w = toWorld(e.clientX, e.clientY);
  if (g.k === 'pan') { cam.x = g.cx + e.clientX - g.sx; cam.y = g.cy + e.clientY - g.sy; draw(); }
  else if (g.k === 'marq') {
    if (g.wait) {
      if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 8) return;
      g = { k: 'pan', id: g.id, sx: g.sx, sy: g.sy, cx: g.cx, cy: g.cy }; body.dataset.panning = '1';
      cam.x = g.cx + e.clientX - g.sx; cam.y = g.cy + e.clientY - g.sy; draw(); return;
    }
    g.pts.push([w.x, w.y]); marq = { pts: g.pts }; msel = lassoHits(g.pts); draw();
  }
  else if (g.k === 'mmove') {
    const dx = w.x - g.w.x, dy = w.y - g.w.y;
    if (!g.did && Math.hypot(dx, dy) * cam.z < 3) return;
    if (!g.did) { checkpoint(); g.did = true; }
    g.list.forEach(it => { if (!it.o.lock) applyMove(it.o, it.orig, dx, dy); }); draw();
  }
  else if (g.k === 'draw') {
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) { const p = toWorld(ev.clientX, ev.clientY); g.o.pts.push([p.x, p.y]); }
    LIVE.stroke(g.o); draw();
  }
  else if (g.k === 'shape') {
    g.o.x2 = w.x; g.o.y2 = w.y;
    if (e.shiftKey && (g.o.k === 'rect' || g.o.k === 'ellipse')) { const s = Math.max(Math.abs(w.x - g.o.x1), Math.abs(w.y - g.o.y1)); g.o.x2 = g.o.x1 + Math.sign(w.x - g.o.x1 || 1) * s; g.o.y2 = g.o.y1 + Math.sign(w.y - g.o.y1 || 1) * s; }
    draw();
  }
  else if (g.k === 'box') {
    g.rect = { x: Math.min(g.x0, w.x), y: Math.min(g.y0, w.y), w: Math.abs(w.x - g.x0), h: Math.abs(w.y - g.y0) }; draw();
  }
  else if (g.k === 'erase') { if (S.erMode === 'obj') eraseAt(w, 8 / cam.z, g); else { erasePart(g.last, w, g); g.last = w; } }
  else if (g.k === 'move') {
    const dx = w.x - g.w.x, dy = w.y - g.w.y;
    if (!g.did && Math.hypot(dx, dy) * cam.z < 3) return;
    if (!g.did) { checkpoint(); g.did = true; }
    applyMove(g.o, g.orig, dx, dy); draw();
  }
  else if (g.k === 'hresize') {
    if (!g.did) { checkpoint(); g.did = true; }
    const o = g.o;
    if (g.h === 'p1') { o.x1 = w.x; o.y1 = w.y; }
    else if (g.h === 'p2') { o.x2 = w.x; o.y2 = w.y; }
    else {
      const nb = resizeBox({ ...bounds(g.orig) }, g.h, w, 14 / cam.z);
      setBox(o, nb);
      if (o.t === 't' && !o.fit) { o.fit = true; delete o.fs; }
      o.auto = false;
    }
    draw();
  }
  else if (g.k === 'conn') {
    if (!g.isNew && !g.did) { checkpoint(); g.did = true; }
    const o = g.o, hov = objAt(w, o.from.id);
    if (hov) { o.to = { id: hov.id, side: nearestSide(hov, w) }; g.hover = hov; }
    else { o.to = null; o.tx = w.x; o.ty = w.y; g.hover = null; }
    draw();
  }
});

function endPointer(e) {
  ptrs.delete(e.pointerId);
  if (pinch && ptrs.size < 2) { pinch = null; dirty(true); }
  if (!g || g.id !== e.pointerId) return;
  const gg = g; g = null; delete body.dataset.panning;
  if (gg && gg.o && gg.o._mv) delete gg.o._mv;
  if (gg.k === 'pan') dirty(true);
  else if (gg.k === 'marq') {
    if (marq && gg.pts.length > 3) { msel = lassoHits(gg.pts); sel = null; } else msel = [];
    marq = null; renderProps(); draw();
  }
  else if (gg.k === 'mmove') { if (gg.did) dirty(); }
  else if (gg.k === 'move' && !gg.did && isTx(gg.o) && e.type === 'pointerup') {
    if (gg.inner && !gg.o.lock) { checkpoint(); sel = gg.o; edit(gg.o); }   /* a plain tap on the text = write in it */
    else { sel = gg.o; draw(); }                                              /* tap on the rim = ready to move (handles + small bar) */
  }
  else if (gg.k === 'shape') {
    const o = gg.o;
    if (Math.hypot(o.x2 - o.x1, o.y2 - o.y1) * cam.z < 4) { objs = objs.filter(x => x !== o); undo.pop(); syncUndo(); }
    else if (e.type === 'pointerup') { sel = null; dirty(); }
  }
  else if (gg.k === 'conn') {
    if (gg.isNew) {
      if (Math.hypot(e.clientX - gg.sx, e.clientY - gg.sy) < 8) { objs = objs.filter(x => x !== gg.o); undo.pop(); syncUndo(); }
      else { sel = gg.o; dirty(); renderProps(); }
    } else if (gg.did) dirty();
  }
  else if (gg.k === 'draw' || gg.k === 'erase' || gg.k === 'move' || gg.k === 'hresize') { if (gg.k === 'draw' || gg.did) dirty(); }
  else if (gg.k === 'box' && e.type === 'pointerup') createBox(gg, Math.hypot(e.clientX - gg.sx, e.clientY - gg.sy) < 14);
  draw();
}
/* نص/ستيكي: بالسحب بتحدد البوكس والخط بيتظبط له، وبالضغطة بيتعمل حجم منطقي حسب الزوم */
function createBox(gg, click) {
  const f = clamp(1 / Math.sqrt(cam.z), .2, 6), isText = S.tool === 'text';
  let o;
  checkpoint();
  if (isText) {
    if (click) { const fs = 26 * f; o = { id: uid(), t: 't', x: gg.x0, y: gg.y0, w: fs * 1.8 + 12, h: fs * 1.35 + 12, text: '', color: S.color, fit: false, fs, auto: true, _new: true }; }
    else o = { id: uid(), t: 't', ...gg.rect, text: '', color: S.color, fit: true, _new: true };
  } else {
    const r = click ? { x: gg.x0 - 100 * f, y: gg.y0 - 100 * f, w: 200 * f, h: 200 * f } : gg.rect;
    o = { id: uid(), t: 'n', ...r, text: '', color: S.sticky, _new: true };
  }
  objs.push(o); setTool('select'); sel = o; edit(o);
}
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', endPointer);
cv.addEventListener('dblclick', e => {
  if (!canEdit()) return;
  const w = toWorld(e.clientX, e.clientY);
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i];
    if ((o.t === 't' || o.t === 'n') && hit(o, w.x, w.y, 4 / cam.z)) { checkpoint(); sel = o; edit(o); return; }
  }
});
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerleave', () => { mouse.on = false; draw(); });

/* ---------- text editor ---------- */
function edit(o) {
  closeEditor();
  const isN = o.t === 'n', pad = padOf(o), ta = document.createElement('textarea'), st = ta.style;
  ta.dir = 'auto'; ta.spellcheck = false; ta.value = o.text || '';
  o._edit = true; draw();
  const restyle = () => { st.fontWeight = o.b ? '700' : '500'; st.fontStyle = o.i ? 'italic' : 'normal'; st.textDecoration = [o.u ? 'underline' : '', o.s ? 'line-through' : ''].join(' ').trim() || 'none'; st.color = isN ? '#1a1a1f' : col(o.color); st.background = isN ? o.color : 'transparent'; };
  st.fontFamily = FONT; st.lineHeight = '1.35'; restyle();
  st.whiteSpace = 'pre-wrap'; st.overflow = 'hidden';
  const place = () => {
    if (o.t === 't' && !o.fit) growText(o);
    const z = cam.z;
    st.left = cam.x + o.x * z + 'px'; st.top = cam.y + o.y * z + 'px';
    st.width = o.w * z + 'px'; st.height = o.h * z + 'px'; st.padding = pad * z + 'px';
    st.fontSize = fitSize(o) * z + 'px'; st.borderRadius = isN ? '6px' : '4px'; restyle();
  };
  const done = () => {
    if (!ta.isConnected) return;
    ta.remove(); editing = null; delete o._edit; typeMode(false);
    if (!(o.text || '').trim()) {
      objs = objs.filter(x => x !== o); if (sel === o) sel = null;
      if (o._new) { undo.pop(); syncUndo(); }
    }
    delete o._new; dirty(); draw(); renderProps();
  };
  ta.addEventListener('input', () => { o.text = ta.value; place(); centerTyping(); if (cloud) dirty(); });   /* others watch it being typed, letter by letter */
  /* pressing the empty margin just inside the border = grab the box (move), not caret placement */
  ta.addEventListener('pointerdown', e => {
    const r = ta.getBoundingClientRect(), m = Math.min(10, r.width / 4, r.height / 4);
    if (e.clientX > r.left + m && e.clientX < r.right - m && e.clientY > r.top + m && e.clientY < r.bottom - m) return;
    e.preventDefault(); e.stopPropagation(); ta._f = 1; ta.blur();
    cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: e.pointerId, pointerType: e.pointerType, clientX: e.clientX, clientY: e.clientY, button: e.button, buttons: e.buttons, isPrimary: true, bubbles: true }));
  });
  ta.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); ta._f = 1; ta.blur(); }
  });
  $('#editLayer').appendChild(ta); editing = { ta, o, place, restyle }; typeMode(true, o); place();
  /* بنأجّل الـfocus وربط الـblur شوية: على التاتش/الويب-فيو، نفس لمسة الإنشاء بتكمل تطلق
     click/pointerup تانية ممكن تسحب الفوكس برّه الـtextarea فورًا فتتقفل وتتمسح قبل ما
     المستخدم يكتب حرف واحد. */
  setTimeout(() => { if (ta.isConnected) { ta.focus(); ta.addEventListener('blur', done); } }, 60);
}
let PENDING_FOCUS = null;
cv.addEventListener('click', () => { const t = PENDING_FOCUS; PENDING_FOCUS = null; if (t && t.isConnected) t.focus(); });   /* focusing inside the tap's own click makes the phone keyboard open */
function closeEditor() { if (editing) { editing.ta._f = 1; editing.ta.blur(); } }

/* ---------- tools & flyouts ---------- */
function setTool(t) {
  closeEditor(); placing = null; S.tool = t; body.dataset.tool = t; body.dataset.er = S.erMode; delete body.dataset.placing;
  document.querySelectorAll('.t[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t || (b.dataset.tool === 'pen' && isInk(t))));
  if (t !== 'shape') $('#shapePop').hidden = true;
  if (t !== 'select') { sel = null; msel = []; cv.style.cursor = ''; }
  renderProps(); renderPen(); draw();
}
function togglePop(pop, btn, show) {
  show = show ?? pop.hidden;
  document.querySelectorAll('.pop').forEach(p => p.hidden = true);
  pop.hidden = !show; if (!show) return;
  { const r = btn.getBoundingClientRect();
    pop.style.left = r.right + 10 + 'px'; pop.style.top = r.top + r.height / 2 + 'px'; pop.style.transform = 'translateY(-50%)'; }
}
document.querySelectorAll('.t[data-tool]').forEach(b => b.addEventListener('click', () => {
  const t = b.dataset.tool;
  if (t === 'pen') { if (isInk(S.tool)) { S.penOpen = !S.penOpen; renderPen(); } else { S.penOpen = true; setTool('pen'); } return; }
  if (t === 'shape') { if (S.tool === 'shape') togglePop($('#shapePop'), b); else { setTool('shape'); togglePop($('#shapePop'), b, true); } return; }
  setTool(t);
}));
document.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => {
  S.shape = b.dataset.shape; setTool('shape'); $('#shapePop').hidden = true;
  document.querySelectorAll('[data-shape]').forEach(x => x.classList.toggle('on', x === b));
}));

/* الفلاي أوت اللي بيطلع جنب القلم: أنواع الأقلام والممحاة + الألوان + الأحجام */
function renderPen() {
  const pop = $('#penPop');
  pop.hidden = !(isInk(S.tool) && S.penOpen && canEdit());
  if (pop.hidden) return;
  const cur = S.tool === 'eraser' ? (S.erMode === 'part' ? 'er-part' : 'er-obj') : S.tool;
  pop.querySelectorAll('[data-ink]').forEach(b => b.classList.toggle('on', b.dataset.ink === cur));
  let h = '';
  if (cur === 'pen' || cur === 'hl') {
    h += COLORS.map(c => `<button class="cdot ${c === S.color ? 'on' : ''}" data-c="${c}" title="لون"><i style="background:${c === 'auto' ? ink() : c}"></i></button>`).join('');
    h += '<i class="sep"></i>' + PEN_SIZES.map(s => `<button class="sdot ${s === S.width ? 'on' : ''}" data-w="${s}" title="سُمك"><i style="width:${s + 3}px;height:${s + 3}px"></i></button>`).join('');
  } else if (cur === 'er-part') {
    h += ER_SIZES.map(s => `<button class="sdot ${s === S.erSize ? 'on' : ''}" data-es="${s}" title="حجم الممحاة"><i style="width:${s / 3 + 4}px;height:${s / 3 + 4}px;background:transparent;border:2px solid var(--ink)"></i></button>`).join('');
  }
  $('#inkOpts').innerHTML = h; $('#inkOpts').hidden = !h;
  {
    const r = document.querySelector('.t[data-tool="pen"]').getBoundingClientRect();
    pop.style.left = r.right + 10 + 'px';
    pop.style.top = clamp(r.top - 8, 8, Math.max(8, innerHeight - pop.offsetHeight - 8)) + 'px';
  }
}
$('#penPop').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.ink) {
    if (d.ink === 'er-part') { S.erMode = 'part'; setTool('eraser'); }
    else if (d.ink === 'er-obj') { S.erMode = 'obj'; setTool('eraser'); }
    else setTool(d.ink);
  }
  else if (d.c) S.color = d.c;
  else if (d.w) S.width = +d.w;
  else if (d.es) S.erSize = +d.es;
  renderPen(); renderProps(); draw();
});

/* شريط الخصائص (تحت): بيظهر مع النص/الستيكي/الأشكال أو لما تحدد عنصر */
function renderProps() {
  const bar = $('#propBar'), o = sel, t = S.tool;
  if (msel.length && canEdit() && t === 'select') {
    bar.innerHTML = `<b style="padding:0 6px">${msel.length} عنصر</b><button class="ib" data-act="mdel" title="مسح الكل"><svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button><button class="ib" data-act="mclr" title="إلغاء التحديد"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    bar.hidden = false; return;
  }
  const toolShows = ['text', 'sticky', 'shape'].includes(t) || (t === 'eraser' && S.erMode === 'part');
  if (!canEdit() || (!o && !toolShows) || (o && isTx(o) && t === 'select')) { bar.hidden = true; return; }
  const kind = o ? o.t : t === 'eraser' ? 'er' : t === 'text' ? 't' : t === 'sticky' ? 'n' : 'sh';
  const curCol = o ? o.color : (kind === 'n' ? S.sticky : S.color);
  let h = '';
  if (kind === 'er') h += `<label>حجم الممحاة <input type="range" min="8" max="200" data-p="er" value="${S.erSize}"></label>`;
  if (kind !== 'i' && kind !== 'er') h += (kind === 'n' ? STICKY : COLORS).map(c => `<button class="sw ${c === curCol ? 'on' : ''}" data-c="${c}" style="background:${c === 'auto' ? ink() : c}"></button>`).join('');
  if (kind === 's' || kind === 'sh' || kind === 'c') h += `<i class="sep"></i><label>السُمك <input type="range" min="1" max="40" data-p="w" value="${o ? o.w : S.width}"></label>`;
  if (o) {
    const lock = o.lock ? '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>' : '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-1.5"/>';
    h += `<i class="sep"></i><button class="ib ${o.lock ? 'on' : ''}" data-act="lock" title="${o.lock ? 'فك القفل' : 'قفل العنصر'}"><svg viewBox="0 0 24 24">${lock}</svg></button>`;
    if (o.t !== 'c') h += `<button class="ib" data-act="dup" title="نسخ (Ctrl+D)"><svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button>`;
    h += `<button class="ib" data-act="del" title="حذف (Delete)"><svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button>`;
  }
  bar.innerHTML = h; bar.hidden = !h;
}
$('#propBar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c) {
    if (sel) { checkpoint(); sel.color = b.dataset.c; dirty(); draw(); }
    else if (S.tool === 'sticky') S.sticky = b.dataset.c; else S.color = b.dataset.c;
    renderProps();
  } else if (b.dataset.act === 'mdel') { checkpoint(); const s = new Set(msel); objs = objs.filter(o => !s.has(o)); cleanConns(); msel = []; dirty(); draw(); renderProps(); }
  else if (b.dataset.act === 'mclr') { msel = []; draw(); renderProps(); }
  else if (b.dataset.act === 'del') delSel();
  else if (b.dataset.act === 'dup') dupSel();
  else if (b.dataset.act === 'lock' && sel) { checkpoint(); sel.lock = !sel.lock; dirty(); draw(); renderProps(); }
});
$('#propBar').addEventListener('pointerdown', e => { if (e.target.dataset.p && sel) checkpoint(); });
$('#propBar').addEventListener('input', e => {
  const p = e.target.dataset.p; if (!p) return;
  const v = +e.target.value;
  if (p === 'er') { S.erSize = v; renderPen(); draw(); return; }
  if (sel) { sel[p] = v; dirty(); draw(); } else S.width = v;
});
function delSel() { if (msel.length) { checkpoint(); const s = new Set(msel); objs = objs.filter(o => !s.has(o)); cleanConns(); msel = []; dirty(); draw(); renderProps(); return; } if (!sel) return; checkpoint(); objs = objs.filter(o => o !== sel); cleanConns(); sel = null; dirty(); draw(); renderProps(); }
function dupSel() {
  if (!sel || sel.t === 'c') return; checkpoint();
  const c = JSON.parse(JSON.stringify(sel, (k, v) => k[0] === '_' ? undefined : v)); c.id = uid(); delete c.lock;
  applyMove(c, c, 24, 24); objs.push(c); sel = c; dirty(); draw(); renderProps();
}

/* top bars */
if ($('#btnTheme')) $('#btnTheme').onclick = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
{ const fb = $('#btnFull'), FULL_SVG = fb.innerHTML, X_SVG = '<svg viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>'; let XP = false;
  /* inside a page that can expand it (the student's dashboard): the button fills the whole page, and becomes an X to come back */
  fb.onclick = () => {
    if (document.body.classList.contains('canx')) { XP = !XP; try { parent.postMessage({ type: 'thabit-board-expand', on: XP }, '*'); } catch { } fb.innerHTML = XP ? X_SVG : FULL_SVG; fb.classList.toggle('red', XP); fb.title = XP ? 'تصغير' : 'توسيع'; return; }
    if (document.fullscreenElement) { document.exitFullscreen(); try { screen.orientation.unlock(); } catch { } return; }
    if (!root.requestFullscreen) { toast('الشاشة الكاملة مش متاحة هنا، لف التليفون بإيدك'); return; }
    root.requestFullscreen().then(() => { if (matchMedia('(pointer:coarse)').matches) { try { screen.orientation.lock('landscape').catch(() => toast('لف التليفون بإيدك')); } catch { toast('لف التليفون بإيدك'); } } }).catch(() => toast('تعذّر فتح الشاشة الكاملة'));
  };
  document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; fb.innerHTML = on ? X_SVG : FULL_SVG; fb.classList.toggle('red', on); fb.title = on ? 'تصغير' : 'ملء الشاشة'; });
  addEventListener('message', e => { if (e.data && e.data.type === 'thabit-board-ok') { document.body.classList.add('canx'); fb.title = 'توسيع'; } if (e.data && e.data.type === 'thabit-board-closed') { XP = false; fb.innerHTML = FULL_SVG; fb.title = 'توسيع'; } });
  if (window.parent !== window) { try { parent.postMessage({ type: 'thabit-board-hello' }, '*'); } catch { } } }
$('#btnUndo').onclick = doUndo;
$('#btnRedo').onclick = doRedo;
/* zoom pulley: pull it up = zoom in, pull it down = zoom out (like pulling a rope) */
{ const zw = $('#zoomWheel'); let dr = null;
  zw.addEventListener('pointerdown', e => { dr = { id: e.pointerId, y: e.clientY, off: 0 }; zw.setPointerCapture(e.pointerId); zw.classList.add('on'); e.preventDefault(); e.stopPropagation(); });
  zw.addEventListener('pointermove', e => { if (!dr || dr.id !== e.pointerId) return; const dy = e.clientY - dr.y; dr.y = e.clientY; dr.off += dy; zw.style.setProperty('--o', (dr.off % 8) + 'px'); zoomAt(innerWidth / 2, innerHeight / 2, cam.z * Math.exp(-dy * 0.012)); });
  const up = e => { if (!dr || dr.id !== e.pointerId) return; dr = null; zw.classList.remove('on'); zw.style.setProperty('--o', '0px'); status('saved', 'تم الحفظ'); const st = $('#status'); st.classList.add('flash'); setTimeout(() => st.classList.remove('flash'), 1600); };
  zw.addEventListener('pointerup', up); zw.addEventListener('pointercancel', up); }
$('#zoomPct').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1);
$('#btnFit').onclick = fit;
if ($('#btnTouch')) $('#btnTouch').onclick = e => { S.touchDraw = !S.touchDraw; e.currentTarget.classList.toggle('on', S.touchDraw); toast(S.touchDraw ? 'الإصبع يرسم ويحرّك' : 'الإصبع يحرّك اللوحة فقط'); };
$('#btnImage').onclick = () => { scrShow(); togglePop($('#imgPop'), $('#btnImage')); };
document.querySelectorAll('[data-img]').forEach(b => b.addEventListener('click', () => {
  $('#imgPop').hidden = true;
  const k = b.dataset.img;
  k === 'file' ? $('#fileIn').click() : k === 'scr' ? scratchPicker() : startScreenshot(k);
}));
$('#fileIn').onchange = e => { [...e.target.files].forEach(f => addImage(f)); e.target.value = ''; };
$('#btnExportV').onclick = exportPng;

/* ---------- images & screenshots ---------- */
function addFromSrc(src) {
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => {
    const { ref, c } = packImage(im, im.naturalWidth, im.naturalHeight, 'image/png');
    const w = Math.min(c.width, 500 / cam.z), h = w * c.height / c.width, p = toWorld(innerWidth / 2, innerHeight / 2);
    checkpoint(); const o = { id: uid(), t: 'i', ref, x: p.x - w / 2, y: p.y - h / 2, w, h };
    objs.push(o); setTool('select'); sel = o; dirty(); draw(); renderProps();
  };
  im.onerror = () => toast('تعذّر تحميل الصورة');
  im.src = src;
}
/* "خربشات" = images saved on a board: mine (admin-main) or any student's */
async function scratchPicker() {
  if (!cloud || !cloud.admin) { toast('خربشات متاحة للأدمن بس'); return; }
  const names = cloud.names || {};
  const o = document.createElement('div'); o.className = 'lkOv';
  o.innerHTML = '<div class="lkCard" style="max-width:420px;max-height:80vh;overflow:auto"><b>صورة من خربشات مين؟</b><div class="scrSrc" style="display:flex;flex-direction:column;gap:6px;margin-top:10px"></div><div class="scrGrid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px"></div><button class="pill" data-x>إغلاق</button></div>';
  document.body.appendChild(o);
  const src = o.querySelector('.scrSrc'), g = o.querySelector('.scrGrid');
  const close = () => o.remove(); o.querySelector('[data-x]').onclick = close; o.onclick = e => { if (e.target === o) close(); };
  const load = async (id, label) => {
    src.hidden = true; g.innerHTML = '<div style="grid-column:1/3;opacity:.7">جارٍ التحميل…</div>';
    let list = [];
    try { const r = await (await cloud.fetch('space_boards?select=data&id=eq.' + encodeURIComponent(id))).json(); list = Object.values((r && r[0] && r[0].data || {}).imgs || {}).filter(Boolean); } catch { g.innerHTML = '<div style="grid-column:1/3">تعذّر التحميل</div>'; return; }
    if (!list.length) { g.innerHTML = '<div style="grid-column:1/3;opacity:.7">مفيش صور في خربشات ' + esc(label) + '</div>'; src.hidden = false; return; }
    g.innerHTML = '';
    list.forEach(s => { const i = document.createElement('img'); i.src = s; i.style.cssText = 'width:100%;aspect-ratio:1;object-fit:contain;background:#f3f5f4;border-radius:10px;cursor:pointer'; i.onclick = () => { close(); addFromSrc(s); }; g.appendChild(i); });
  };
  const mk = (txt, id) => { const b = document.createElement('button'); b.className = 'pill'; b.textContent = txt; b.onclick = () => load(id, txt); src.appendChild(b); };
  mk('خربشاتي أنا', CLOUD_MAIN);
  Object.keys(names).sort((a, b) => String(names[a]).localeCompare(String(names[b]))).forEach(t => mk(names[t], t + '~main'));
}
function shotShow() { const ok = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia); document.querySelectorAll('[data-img="shot"],[data-img="snip"]').forEach(b => b.hidden = !ok); }
function scrShow() { shotShow(); const b = $('#scrBtn'); if (b) b.hidden = !(cloud && cloud.admin); }

function packImage(src, w, h, mime, max = CFG.maxImg) {
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const ref = uid(); imgs[ref] = c.toDataURL(mime, .88);
  return { ref, c };
}
function addImage(file, at) {
  if (!file || !file.type.startsWith('image/')) return;
  const r = new FileReader();
  r.onload = () => {
    const im = new Image();
    im.onload = () => {
      const { ref, c } = packImage(im, im.naturalWidth, im.naturalHeight, file.type === 'image/png' ? 'image/png' : 'image/jpeg');
      const w = Math.min(c.width, 500 / cam.z), h = w * c.height / c.width;
      const p = at || toWorld(innerWidth / 2, innerHeight / 2);
      checkpoint();
      const o = { id: uid(), t: 'i', ref, x: p.x - w / 2, y: p.y - h / 2, w, h };
      objs.push(o); setTool('select'); sel = o; dirty(); draw(); renderProps();
    };
    im.src = r.result;
  };
  r.readAsDataURL(file);
}
async function captureFrame() {
  if (!navigator.mediaDevices?.getDisplayMedia) { toast('المتصفح ده مش بيدعم لقطة الشاشة'); return null; }
  let stream;
  try { stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false, selfBrowserSurface: 'exclude' }); }
  catch { toast('تم إلغاء اللقطة'); return null; }
  try {
    const v = document.createElement('video'); v.srcObject = stream; v.muted = true; v.playsInline = true;
    await v.play();
    if (!v.videoWidth) await new Promise(r => v.onloadedmetadata = r);
    await new Promise(r => setTimeout(r, 450));
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0);
    return c;
  } catch { toast('فشلت اللقطة'); return null; }
  finally { stream.getTracks().forEach(t => t.stop()); }
}
/* القص: الشاشة كلها بتظلم وأنت بتحدد المنطقة بالسحب، زي قص الكمبيوتر بالظبط */
function snip(src) {
  return new Promise(resolve => {
    const W = innerWidth, H = innerHeight, dpr = devicePixelRatio || 1;
    const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr;
    Object.assign(c.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: 500, cursor: 'crosshair', touchAction: 'none' });
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const s = Math.min(W / src.width, H / src.height), dw = src.width * s, dh = src.height * s, dx = (W - dw) / 2, dy = (H - dh) / 2;
    let a = null, b = null;
    const rect = () => {
      const l = clamp(Math.min(a.x, b.x), dx, dx + dw), t = clamp(Math.min(a.y, b.y), dy, dy + dh);
      return { x: l, y: t, w: clamp(Math.max(a.x, b.x), dx, dx + dw) - l, h: clamp(Math.max(a.y, b.y), dy, dy + dh) - t };
    };
    const paint = () => {
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.drawImage(src, dx, dy, dw, dh);
      x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, 0, W, H);
      if (a && b) {
        const r = rect(); x.save(); x.beginPath(); x.rect(r.x, r.y, r.w, r.h); x.clip(); x.drawImage(src, dx, dy, dw, dh); x.restore();
        x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.strokeRect(r.x, r.y, r.w, r.h);
      } else {
        x.fillStyle = '#fff'; x.font = `600 16px ${FONT}`; x.textAlign = 'center'; x.direction = 'rtl';
        x.fillText('اسحب لتحديد المنطقة — Esc للإلغاء', W / 2, 40);
      }
    };
    const finish = out => { c.remove(); document.removeEventListener('keydown', onKey, true); resolve(out); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); finish(null); } };
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); a = b = { x: e.clientX, y: e.clientY }; paint(); });
    c.addEventListener('pointermove', e => { if (a) { b = { x: e.clientX, y: e.clientY }; paint(); } });
    c.addEventListener('pointerup', () => {
      if (!a) return;
      const r = rect(); if (r.w < 6 || r.h < 6) { a = b = null; paint(); return; }
      const sw = Math.round(r.w / s), sh = Math.round(r.h / s), out = document.createElement('canvas');
      out.width = sw; out.height = sh;
      out.getContext('2d').drawImage(src, (r.x - dx) / s, (r.y - dy) / s, r.w / s, r.h / s, 0, 0, sw, sh);
      finish(out);
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(c); paint();
  });
}
async function startScreenshot(mode) {
  const full = await captureFrame(); if (!full) return;
  let c = full;
  if (mode === 'snip') { c = await snip(full); if (!c) { toast('تم إلغاء القص'); return; } }
  const { ref, c: pc } = packImage(c, c.width, c.height, mode === 'snip' ? 'image/png' : 'image/jpeg', 2000);
  const disp = Math.min(pc.width / (devicePixelRatio || 1), innerWidth * .6);
  setTool('select'); sel = null;
  placing = { ref, src: pc, w: disp / cam.z, h: disp * pc.height / pc.width / cam.z };
  body.dataset.placing = '1';
  if (!mouse.on) { mouse.x = innerWidth / 2; mouse.y = innerHeight / 2; mouse.on = true; }
  draw(); renderProps(); toast('دوس في أي مكان لوضع اللقطة (Esc للإلغاء)');
}
function placeShot(sx, sy) {
  const p = placing; placing = null; delete body.dataset.placing;
  const w = toWorld(sx, sy); checkpoint();
  const o = { id: uid(), t: 'i', ref: p.ref, x: w.x - p.w / 2, y: w.y - p.h / 2, w: p.w, h: p.h };
  objs.push(o); sel = o; dirty(); draw(); renderProps();
}
document.addEventListener('paste', e => {
  if (!canEdit() || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  for (const it of e.clipboardData?.items || []) if (it.kind === 'file' && it.type.startsWith('image/')) { addImage(it.getAsFile()); e.preventDefault(); }
});
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => {
  e.preventDefault(); if (!canEdit()) return;
  [...e.dataTransfer.files].forEach(f => addImage(f, toWorld(e.clientX, e.clientY)));
});

/* ---------- export ---------- */
function download(href, name) { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
function exportPng() {
  const b = union(objs); if (!b) { toast('اللوحة فاضية'); return; }
  const pad = 40, sc = Math.min(2, 8000 / Math.max(b.w + pad * 2, b.h + pad * 2));
  const c = document.createElement('canvas'); c.width = Math.round((b.w + pad * 2) * sc); c.height = Math.round((b.h + pad * 2) * sc);
  const x = c.getContext('2d'); x.fillStyle = root.dataset.theme === 'dark' ? '#17171b' : '#ffffff'; x.fillRect(0, 0, c.width, c.height);
  x.setTransform(sc, 0, 0, sc, (pad - b.x) * sc, (pad - b.y) * sc);
  objs.forEach(o => drawObj(x, o));
  c.toBlob(bl => { const u = URL.createObjectURL(bl); download(u, (cur?.name || 'board') + '.png'); setTimeout(() => URL.revokeObjectURL(u), 4000); });
}
function exportJson() {
  const u = URL.createObjectURL(new Blob([JSON.stringify({ name: cur.name, objs: JSON.parse(snap()), imgs })], { type: 'application/json' }));
  download(u, (cur.name || 'board') + '.thabit.json'); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function importJson(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result); if (!Array.isArray(d.objs)) throw 0;
      checkpoint(); objs = d.objs; imgs = d.imgs || {}; imgCache = {}; sel = null; dirty(); fit(); toast('تم الاستيراد');
    } catch { toast('ملف غير صالح'); }
  };
  r.readAsText(file);
}

/* ---------- storage & boards ---------- */
/* وضعين: محلي (localStorage) للزوار، وسحابي (Supabase) لما الأدمن يدخل: كل لوحة سطر في جدول space_boards */
let cloud = null;                    /* { fetch, url, key, token } بيجي من board-admin.js بعد لوجن الأدمن */
const CLOUD_MAIN = 'admin-main';
const mainId = () => (cloud && cloud.mainId) || CLOUD_MAIN;
let saveT, camT, unsaved = false, failed = false, loadSeq = 0;
const jobs = new Map();
let pumping = false;
const hasAdminSession = () => { try { const x = JSON.parse(localStorage.getItem('thabit_admin_session') || 'null'); return !!(x && x.refresh_token); } catch { return false; } };

function dirty(camOnly) {
  if (!cur) return;
  if (cloud) {
    if (camOnly) { clearTimeout(camT); camT = setTimeout(saveCam, 2500); return; }
    if (RO) return;
    unsaved = true; status('saving', 'جارٍ الحفظ…'); LIVE.push();
    clearTimeout(saveT); saveT = setTimeout(saveNow, 1200); return;
  }
  status('saving', 'جارٍ الحفظ…');
  clearTimeout(saveT); saveT = setTimeout(saveNow, CFG.saveDelay);
}
function saveNow() {
  if (!cur) return;
  if (cloud) { clearTimeout(saveT); if (!viewMode && !RO) queueCloud(); return; }
  const used = {}; objs.forEach(o => { if (o.t === 'i' && imgs[o.ref]) used[o.ref] = imgs[o.ref]; });
  const ok = LS.set('thabit_b_' + cur.id, { objs: JSON.parse(snap()), imgs: used, cam });
  cur.updated = Date.now(); LS.set('thabit_index', boards);
  ok ? status('saved', 'تم الحفظ') : (status('offline', 'مساحة التخزين ممتلئة'), toast('المتصفح رفض الحفظ، قلل الصور أو صدّر اللوحة'));
}

/* ---- cloud: كل حفظ بيتصور لحظتها (لقطة) وبيتبعت بالترتيب، فتبديل اللوحة وسط الحفظ مش بيخلّط حاجة ---- */
function queueCloud() {
  const used = {}; objs.forEach(o => { if (o.t === 'i' && imgs[o.ref]) used[o.ref] = imgs[o.ref]; });
  unsaved = false;
  jobs.set(cur.id, { b: cur, objs: JSON.parse(snap()), imgs: used, cam: { ...cam } });
  pump();
}
async function dataToBlob(u) { return (await fetch(u)).blob(); }
async function uploadImg(boardId, ref, dataUrl) {
  const blob = await dataToBlob(dataUrl), type = blob.type || 'image/jpeg';
  const ext = /png/.test(type) ? 'png' : /webp/.test(type) ? 'webp' : 'jpg';
  const path = `${boardId}/${ref}.${ext}`;
  const r = await fetch(`${cloud.url}/storage/v1/object/space-images/${path}`, {
    method: 'POST', headers: { apikey: cloud.key, Authorization: 'Bearer ' + cloud.token(), 'Content-Type': type, 'x-upsert': 'true' }, body: blob
  });
  if (!r.ok) throw new Error(await r.text());
  return `${cloud.url}/storage/v1/object/public/space-images/${path}`;
}
async function pump() {
  if (pumping) return; pumping = true; failed = false;
  while (jobs.size && cloud) {
    const [id, j] = jobs.entries().next().value; jobs.delete(id);
    try {
      for (const o of j.objs) if (!cloud.noUpload && o.t === 'i' && j.imgs[o.ref] && j.imgs[o.ref].startsWith('data:')) {
        try {
          const url = await uploadImg(id, o.ref, j.imgs[o.ref]);
          j.imgs[o.ref] = url; if (cur === j.b && imgs[o.ref]) { imgs[o.ref] = url; LIVE.push(); }   /* الصورة بقت لينك مش base64 */
        } catch (e) { toast('تعذّر رفع صورة (هتتحفظ جوه اللوحة): ' + e.message); }
      }
      const b = j.b;
      await cloud.fetch('space_boards?on_conflict=id', {
        method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ id, name: b.name || '', kind: b.kind || 'free', trainee_id: b.trainee_id || null, data: { objs: j.objs, imgs: j.imgs }, cam: j.cam, updated_at: new Date().toISOString() })
      });
      b.updated = Date.now();
    } catch (e) { status('offline', 'فشل الحفظ'); toast('فشل حفظ السبيس: ' + e.message); unsaved = true; failed = true; }
  }
  pumping = false;
  if (!jobs.size && cur && !failed) status('saved', 'تم الحفظ');
}
async function saveCam() {
  if (!cloud || !cur || viewMode || RO) return;
  try { await cloud.fetch('space_boards?id=eq.' + encodeURIComponent(cur.id), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ cam }) }); } catch {}
}
function mapRow(r) { return { id: r.id, name: r.name, kind: r.kind, trainee_id: r.trainee_id, updated: Date.parse(r.updated_at) || 0 }; }
async function enterCloud(api) {
  if (cloud) return;
  if (cur) saveNow();                               /* آخر حاجة اتعملت محليًا تتحفظ محليًا قبل التحويل */
  clearTimeout(saveT); saveT = 0;
  cloud = api; cur = null; objs = []; imgs = {}; imgCache = {}; sel = null;
  status('saving', 'جارٍ تحميل السبيس…');
  try {
    const rows = await (await api.fetch('space_boards?select=id,name,kind,trainee_id,updated_at&order=updated_at.desc')).json();
    let list = (Array.isArray(rows) ? rows : []).map(mapRow);
    const MID = mainId();
    if (!list.some(b => b.id === MID) && !viewMode && api.firstCreate) { SPUI.done(); await SPUI.first(); }
    if (!list.some(b => b.id === MID) && !viewMode) {
      const main = { id: MID, name: api.mainName ? api.mainName() : 'Space', kind: 'main', updated: Date.now() };
      const seed = api.seed ? api.seed() : null;
      await api.fetch('space_boards?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: main.id, name: main.name, kind: main.kind, data: seed || {} }) });
      list.unshift(main);
    }
    { const w0 = new URLSearchParams(location.search).get('b'), mt = /^([0-9a-f-]{36})~main$/i.exec(w0 || '');
      if (api.admin && mt && !list.some(b => b.id === w0)) { try { await api.fetch('rpc/admin_space_trainee_board', { method: 'POST', body: JSON.stringify({ p_trainee_id: mt[1] }) }); list.unshift({ id: w0, name: 'Space', kind: 'main', trainee_id: mt[1], updated: Date.now() }); } catch { } } }
    if (!list.length) { status('saved', ''); toast('لا يوجد سبيس بعد'); return; }
    boards = list.sort((a, b) => (b.id === MID) - (a.id === MID));
    const want2 = new URLSearchParams(location.search).get('b');
    let first = boards.some(b => b.id === want2) ? want2 : (/~main$/.test(want2 || '') ? null : boards[0].id);
    if (!first) { toast('مساحة الطالب لسه متعملتش'); status('offline', 'مفيش مساحة'); return; }
    if (api.pickTrainee) {
      const sb = boards.find(b => b.trainee_id === api.pickTrainee);
      if (sb) first = sb.id; else toast('الطالب ده لسه معملش مساحة');
    }
    await openBoard(first);
  } catch (e) {
    cloud = null; status('offline', 'فشل تحميل السبيس');
    toast('تعذّر تحميل السبيس: ' + e.message + ' (شغّل 01_space.sql في Supabase لو لسه)');
  }
}

function newBoard(name) {
  const b = { id: uid(), name: name || (cloud && cloud.newName ? cloud.newName(boards) : 'لوحة بدون اسم'), updated: Date.now() };
  if (cloud) { b.kind = 'free'; boards.push(b); return b; }
  boards.unshift(b); LS.set('thabit_index', boards); return b;
}
async function openBoard(id) {
  closeEditor(); if (cur) saveNow();
  const b = boards.find(x => x.id === id); if (!b) return;
  const seq = ++loadSeq;
  let d = null;
  if (cloud) {
    status('saving', 'جارٍ التحميل…');
    try {
      const r = await (await cloud.fetch('space_boards?select=data,cam&id=eq.' + encodeURIComponent(id))).json();
      const row = Array.isArray(r) && r[0];
      d = row ? { objs: row.data && row.data.objs, imgs: row.data && row.data.imgs, cam: row.cam } : null;
    } catch (e) { toast('تعذّر تحميل اللوحة: ' + e.message); status('offline', 'فشل التحميل'); return; }
    if (seq !== loadSeq) return;
  } else d = LS.get('thabit_b_' + id, null);
  cur = b; objs = d?.objs || []; imgs = d?.imgs || {}; imgCache = {};
  objs.forEach(o => { /* ترقية النصوص القديمة لشكل البوكس */
    if (o.t === 't' && o.w == null) { const fs = o.size || 28; mctx.font = `500 ${fs}px ${FONT}`; const ls = (o.text || '').split('\n'); o.fs = fs; o.fit = false; o.w = Math.max(80, ...ls.map(l => mctx.measureText(l).width)) + 12; o.h = ls.length * fs * 1.35 + 12; }
  });
  cam = d?.cam || { x: innerWidth / 2, y: innerHeight / 2, z: 1 };
  undo = []; redo = []; sel = null; syncUndo();
  $('#title').value = b.name;
  try { const q = new URLSearchParams(location.search); q.set('b', id); history.replaceState(null, '', '?' + q.toString()); } catch {}
  RO = (STUDENT && b.kind === 'shared') || (!!LINK && !LK.can);
  if (LINK) body.classList.toggle('view', RO);
  $('#title').readOnly = viewMode || RO || !!LINK || (STUDENT && (b.kind || '').startsWith('shared'));
  { const k = $('#kindTag'); const sh = (b.kind || '').startsWith('shared'); k.hidden = !(viewMode || sh); k.textContent = RO || viewMode ? 'عرض فقط' : sh ? 'مشتركة' : ''; }
  if (cloud && cloud.admin && b.trainee_id) { const k = $('#kindTag'); k.hidden = false; k.textContent = (cloud.names || {})[b.trainee_id] || 'طالب'; }
  if (RO) { sel = null; setTool('hand'); }
  { let mb = document.getElementById('memBtn'); if (cloud && cloud.admin && b.kind === 'shared') { if (!mb) { mb = document.createElement('button'); mb.id = 'memBtn'; mb.className = 'pill'; mb.textContent = '👥 Collaborate'; mb.style.cssText = 'margin-inline-start:6px'; mb.onclick = membersPanel; $('#kindTag').after(mb); } mb.hidden = false; } else if (mb) mb.hidden = true; }
  status('saved', RO ? 'عرض فقط' : 'تم الحفظ'); draw(); renderProps(); SPUI.done(); LIVE.join(b);
}
function deleteBoard(id) {
  if (cloud) {
    if (id === mainId()) { toast('السبيس الرئيسية ما تتمسحش'); return; }
    cloud.fetch('space_boards?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }).catch(e => toast('فشل المسح: ' + e.message));
    boards = boards.filter(b => b.id !== id); jobs.delete(id);
    if (cur && cur.id === id) { cur = null; openBoard(mainId()); }
    return;
  }
  boards = boards.filter(b => b.id !== id); LS.set('thabit_index', boards);
  try { localStorage.removeItem('thabit_b_' + id); } catch {}
  if (cur && cur.id === id) { cur = null; if (!boards.length) newBoard(); openBoard(boards[0].id); }
}
async function flush() { if (cloud && cur && unsaved) saveNow(); while (pumping || jobs.size) await new Promise(r => setTimeout(r, 100)); }
window.ThabitBoard = { flush, enterCloud, isCloud: () => !!cloud, current: () => cur, reload: () => cur && openBoard(cur.id), boards: () => boards, open: id => openBoard(id) };
$('#title').addEventListener('input', e => { if (cur) { cur.name = e.target.value; dirty(); } });
if (viewMode) { $('#title').readOnly = true; const k = $('#kindTag'); k.hidden = false; k.textContent = 'عرض فقط'; }

/* panels */
const boardsP = $('#boardsPanel'), shareP = $('#sharePanel');
function renderBoards() {
  const row = b => `<div class="row ${cur && b.id === cur.id ? 'on' : ''}" data-id="${b.id}"><span class="grow">${esc(b.name || 'بدون اسم')}${b.kind === 'shared' || b.kind === 'shared-edit' ? ' <small style="opacity:.6">· مشتركة</small>' : ''}</span>${b.id === mainId() || (b.kind || '').startsWith('shared') && STUDENT ? '' : `<button class="ib" data-del="${b.id}" title="حذف">${ICON_X}</button>`}</div>`;
  if (cloud && cloud.admin) {
    const names = cloud.names || {}, mine = boards.filter(b => !b.trainee_id && b.kind !== 'shared'), sh = boards.filter(b => b.kind === 'shared'), st = boards.filter(b => b.trainee_id);
    const by = {}; st.forEach(b => { const n = names[b.trainee_id] || 'طالب'; (by[n] = by[n] || []).push(b); });
    const have = new Set(st.map(b => b.trainee_id)); const none = Object.keys(names).filter(t => !have.has(t)).sort((a, b) => String(names[a]).localeCompare(String(names[b])));
    boardsP.innerHTML = (innerWidth <= 640 && cur ? '<div style="font-weight:800;padding:2px 4px 8px;border-bottom:1px solid var(--line,#ddd);margin-bottom:8px">' + esc(cur.name || 'لوحة') + '</div>' : '') + '<b>مساحاتي</b>' + mine.map(row).join('') + '<button class="pill dark" id="newBoardBtn">+ لوحة جديدة</button>'
      + '<b style="display:block;margin-top:12px">المساحات المشتركة</b>' + sh.map(row).join('') + '<button class="pill dark" id="newSharedBtn">+ مساحة مشتركة</button>'
      + '<b style="display:block;margin-top:12px">مساحات الطلاب</b>' + (Object.keys(by).sort().map(n => `<div style="opacity:.7;font-size:12px;margin:8px 4px 2px">${esc(n)}</div>` + by[n].map(row).join('')).join('') + (none.length ? '<div style="opacity:.7;font-size:12px;margin:10px 4px 2px">لسه من غير مساحة (دوس تفتحله)</div>' + none.map(t => `<div class="row" data-tid="${t}"><span class="grow">${esc(names[t])}</span><small style="opacity:.55">+ فتح</small></div>`).join('') : '') || '<div style="opacity:.6;font-size:12px;padding:6px">لسه مفيش طلاب</div>');
    return;
  }
  boardsP.innerHTML = '<b>لوحاتي</b>' + boards.map(row).join('') + '<button class="pill dark" id="newBoardBtn">+ لوحة جديدة</button>';
}
/* the admin picks who joins a shared space, and who may edit it (Collaborate) */
async function membersPanel() {
  if (!cloud || !cloud.admin || !cur || cur.kind !== 'shared') return;
  let mem = [];
  try { mem = await (await cloud.fetch('space_members?select=trainee_id,can_edit&board_id=eq.' + encodeURIComponent(cur.id))).json(); } catch { }
  const m = {}; (mem || []).forEach(x => m[x.trainee_id] = x.can_edit);
  const names = cloud.names || {}, ids = Object.keys(names).sort((a, b) => names[a].localeCompare(names[b]));
  let p = document.getElementById('memPanel');
  if (!p) { p = document.createElement('div'); p.id = 'memPanel'; p.className = 'panel sheet right'; p.style.cssText = 'max-height:70vh;overflow:auto;min-width:250px'; document.body.appendChild(p); }
  p.hidden = false;
  p.innerHTML = '<b>مين في المساحة دي؟</b><div style="font-size:12px;opacity:.65;margin:4px 0 8px">✓ يدخل ويشوف · ✎ يعدّل معاك (Collaborate)</div>'
    + '<div class="row" style="gap:6px"><button class="pill" data-all="1">الكل يدخل</button><button class="pill" data-all="edit">الكل يعدّل</button><button class="pill" data-all="0">إيقاف التعديل</button></div>'
    + ids.map(id => `<div class="row" data-tid="${id}"><span class="grow">${esc(names[id])}</span><label title="يدخل"><input type="checkbox" data-k="in" ${id in m ? 'checked' : ''}> ✓</label><label title="يعدّل"><input type="checkbox" data-k="ed" ${m[id] ? 'checked' : ''}> ✎</label></div>`).join('')
    + '<button class="pill dark" data-close="1" style="margin-top:8px">تم</button>';
  const put = async (tid, inn, ed) => {
    try {
      if (!inn) await cloud.fetch('space_members?board_id=eq.' + encodeURIComponent(cur.id) + '&trainee_id=eq.' + tid, { method: 'DELETE' });
      else await cloud.fetch('space_members?on_conflict=board_id,trainee_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ board_id: cur.id, trainee_id: tid, can_edit: !!ed }) });
    } catch (e) { toast('فشل الحفظ: ' + e.message); }
  };
  p.onchange = async e => {
    const r = e.target.closest('[data-tid]'); if (!r) return;
    const inn = r.querySelector('[data-k=in]'), ed = r.querySelector('[data-k=ed]');
    if (e.target === ed && ed.checked) inn.checked = true;
    if (e.target === inn && !inn.checked) ed.checked = false;
    await put(r.dataset.tid, inn.checked, ed.checked); LIVE.poke();
  };
  p.onclick = async e => {
    if (e.target.closest('[data-close]')) { p.hidden = true; return; }
    const a = e.target.closest('[data-all]'); if (!a) return;
    for (const r of p.querySelectorAll('[data-tid]')) {
      const inn = r.querySelector('[data-k=in]'), ed = r.querySelector('[data-k=ed]');
      if (a.dataset.all === '1') inn.checked = true; else if (a.dataset.all === 'edit') { inn.checked = true; ed.checked = true; } else { if (!inn.checked) continue; ed.checked = false; }
      await put(r.dataset.tid, inn.checked, ed.checked);
    }
    LIVE.poke(); toast('تم');
  };
}
boardsP.addEventListener('click', e => {
  const del = e.target.closest('[data-del]');
  if (del) { if (confirm('حذف اللوحة نهائياً؟')) { deleteBoard(del.dataset.del); renderBoards(); } return; }
  if (e.target.closest('#newSharedBtn')) {
    saveNow(); const d = new Date(); const b = newBoard('Shared · ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
    b.kind = 'shared'; openBoard(b.id).then(() => { saveNow(); setTimeout(membersPanel, 600); }); boardsP.hidden = true; return;
  }
  if (e.target.closest('#newBoardBtn')) { saveNow(); openBoard(newBoard().id).then(() => { if (cloud) saveNow(); }); boardsP.hidden = true; return; }
  const tr = e.target.closest('[data-tid]');
  if (tr) { const t = tr.dataset.tid; boardsP.hidden = true; toast('جارٍ فتح مساحة الطالب…');
    (async () => { try { await cloud.fetch('rpc/admin_space_trainee_board', { method: 'POST', body: JSON.stringify({ p_trainee_id: t }) });
      const id = t + '~main'; if (!boards.some(b => b.id === id)) boards.push({ id, name: 'Space', kind: 'main', trainee_id: t, updated: Date.now() });
      await openBoard(id); } catch (er) { toast('تعذّر فتح المساحة: ' + er.message); } })(); return; }
  const row = e.target.closest('[data-id]'); if (row) { openBoard(row.dataset.id); boardsP.hidden = true; }
});
$('#btnBoards').onclick = () => { shareP.hidden = true; renderBoards(); boardsP.hidden = !boardsP.hidden; };
function renderShare() {
  if (cloud && cloud.admin && cur) { renderLinkShare(); makeLink(); return; }
  const link = location.origin + location.pathname + '?b=' + cur.id + '&mode=view';
  shareP.innerHTML = `<b>مشاركة</b><small>${cloud ? 'اللوحة محفوظة في السحابة. روابط الجلسات المشتركة جاية في المرحلة 3' : 'الرابط بيفتح على نفس الجهاز لحد ما نربط السيرفر'}</small><input id="shLink" readonly dir="ltr" value="${esc(link)}"><button class="pill dark" id="shCopy">نسخ الرابط</button><hr><button class="pill" id="shPng">حفظ كصورة</button><button class="pill" id="shExp">تصدير ملف</button><button class="pill" id="shImp">استيراد ملف</button>`;
}
shareP.addEventListener('click', e => {
  const id = e.target.closest('button')?.id;
  if (id === 'lkNew') { makeLink(); return; }
  if (id === 'lkCopy') { navigator.clipboard?.writeText($('#shLink').value).then(() => toast('تم نسخ الرابط'), () => { $('#shLink').select(); toast('انسخه يدوياً'); }); return; }
  if (id === 'lkCopyO') { navigator.clipboard?.writeText($('#shOwn').value).then(() => toast('تم نسخ رابطك'), () => { $('#shOwn').select(); toast('انسخه يدوياً'); }); return; }
  if (id === 'lkWa') { window.open('https://wa.me/?text=' + encodeURIComponent($('#shLink').value), '_blank'); return; }
  if (id === 'shCopy') navigator.clipboard?.writeText($('#shLink').value).then(() => toast('تم نسخ الرابط'), () => { $('#shLink').select(); toast('انسخه يدوياً'); });
  else if (id === 'shPng') exportPng();
  else if (id === 'shExp') exportJson();
  else if (id === 'shImp') { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json'; f.onchange = () => f.files[0] && importJson(f.files[0]); f.click(); }
});
$('#btnShare').onclick = () => { boardsP.hidden = true; renderShare(); shareP.hidden = !shareP.hidden; };
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.sheet, #btnBoards, #btnShare')) { boardsP.hidden = true; shareP.hidden = true; }
  if (!e.target.closest('.pop, #btnShapes, #btnImage')) document.querySelectorAll('.pop').forEach(p => p.hidden = true);
});

/* login (جاهز للربط) */
$('#loginForm').addEventListener('submit', e => { e.preventDefault(); $('#lgErr').textContent = Backend.enabled ? '' : 'السيرفر غير مربوط بعد'; });

/* ---------- keyboard ---------- */
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
document.addEventListener('keydown', e => {
  if (typing(e)) return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (e.code === 'Space') { S.space = true; e.preventDefault(); return; }
  if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
  if (mod && k === 'y') { e.preventDefault(); doRedo(); return; }
  if (mod && k === 'd') { e.preventDefault(); canEdit() && dupSel(); return; }
  if (mod) return;
  if (e.shiftKey && e.key === '!') { fit(); return; }
  if (k === 'delete' || k === 'backspace') { canEdit() && delSel(); return; }
  if (k === 'escape') { sel = null; msel = []; setTool('select'); return; }
  const tools = { v: 'select', h: 'hl', p: 'pen', e: 'eraser', t: 'text', s: 'sticky' };
  const shapes = { r: 'rect', o: 'ellipse', a: 'arrow', l: 'line' };
  if (!canEdit()) { if (k === 'v') setTool('select'); return; }
  if (tools[k]) setTool(tools[k]);
  else if (shapes[k]) { S.shape = shapes[k]; setTool('shape'); }
});
document.addEventListener('keyup', e => { if (e.code === 'Space') S.space = false; });


/* ---------- سبيس الطالب: نفس واجهة السحابة بس عن طريق RPC بالتوكن (الطالب مش بيسجّل دخول Supabase) ---------- */
function studentApi() {
  const SB = 'https://vkfexceitwjmxncwceqb.supabase.co';
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI';
  const tok = () => ((location.hash || '').match(/vt=([A-Za-z0-9]+)/) || [])[1] || (() => { try { return localStorage.getItem('thabit_trainee_token'); } catch { return null; } })();
  const rpc = async (fn, body) => {
    const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ p_token: tok() }, body)) });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('HTTP ' + r.status));
    return j;
  };
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));
  const dayName = () => { const d = new Date(); return `${MON[d.getMonth()]} ${ord(d.getDate())} space`; };
  const lg = () => { try { return localStorage.getItem('thabit_lang') || 'en'; } catch { return 'en'; } };
  const WELCOME = {
    en: 'Thabit\n\nWelcome to your own space.\nTap the pen button and start drawing your own world.',
    ar: 'ثابت\n\nأهلاً بك في مساحتك الخاصة.\nاضغط على زرار القلم وابدأ ارسم العالم الخاص بك.',
    eg: 'ثابت\n\nأهلاً بيك في مساحتك الخاصة.\nاضغط على زرار القلم وابدأ ارسم العالم الخاص بيك.'
  };
  const res = v => ({ ok: true, json: async () => v });
  return {
    noUpload: true, mainId: 'main', mainName: dayName, firstCreate: true,
    liveKey: id => rpc('trainee_space_live', { p_id: id }),
    me: () => rpc('trainee_space_me', {}),
    seed: () => ({ objs: [{ id: uid(), t: 'n', x: -150, y: -110, w: 300, h: 220, text: WELCOME[lg()] || WELCOME.en, color: '#fff2a8' }], imgs: {} }),
    newName: list => { const base = dayName(); let n = base, i = 2; while (list.some(b => b.name === n)) n = base + ' (' + (i++) + ')'; return n; },
    fetch: async (path, o = {}) => {
      const m = (o.method || 'GET').toUpperCase(), body = o.body ? JSON.parse(o.body) : null;
      const im = path.match(/[?&]id=eq\.([^&]+)/), id = im && decodeURIComponent(im[1]);
      if (m === 'GET' && id) return res(await rpc('trainee_space_get', { p_id: id }));
      if (m === 'GET') return res(await rpc('trainee_space_list', {}));
      if (m === 'POST') return res(await rpc('trainee_space_save', { p_id: body.id, p_name: body.name || '', p_data: body.data || {}, p_cam: body.cam || null }));
      if (m === 'PATCH') return res(await rpc('trainee_space_cam', { p_id: id, p_cam: body.cam }));
      if (m === 'DELETE') return res(await rpc('trainee_space_delete', { p_id: id }));
      return res([]);
    }
  };
}


/* ---------- first open: notice + "Create your first space" + loading skeleton ---------- */
const SPUI = (() => {
  const css = document.createElement('style');
  css.textContent = `
#spLoad{position:fixed;inset:0;z-index:9000;background:var(--bg,#0f172a);display:flex;align-items:center;justify-content:center;transition:opacity .35s}
#spLoad.out{opacity:0;pointer-events:none}
#spLoad img{width:84px;height:84px;border-radius:22px;opacity:.35;animation:spPulse 1.4s ease-in-out infinite;position:relative;z-index:2}
#spLoad svg{position:absolute;inset:0;width:100%;height:100%;opacity:.22}
#spLoad svg path,#spLoad svg rect,#spLoad svg ellipse{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:6 7;animation:spDash 2.4s linear infinite}
@keyframes spPulse{0%,100%{opacity:.25;transform:scale(.96)}50%{opacity:.55;transform:scale(1.03)}}
@keyframes spDash{to{stroke-dashoffset:-52}}
.spCard{position:fixed;inset:0;z-index:9100;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.55);padding:16px}
.spCard>div{max-width:360px;width:100%;background:var(--panel,#1e293b);color:var(--ink,#e2e8f0);border:1px solid rgba(148,163,184,.25);border-radius:20px;padding:22px 20px;text-align:center;font:600 .95rem/1.7 Cairo,Inter,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.4)}
.spCard h3{margin:0 0 8px;font-size:1.1rem}
.spCard button{margin-top:16px;border:0;border-radius:14px;padding:12px 20px;font:800 .95rem Cairo,Inter,sans-serif;background:linear-gradient(135deg,#2dd4bf,#3b82f6);color:#fff;cursor:pointer;width:100%}
.spCur{position:fixed;z-index:50;pointer-events:none;transform:translate(-50%,-50%);transition:left .08s linear,top .08s linear}
.spCur i{display:block;width:12px;height:12px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35)}
.spCur b{position:absolute;left:12px;top:10px;white-space:nowrap;font:700 11px Cairo,Inter,sans-serif;color:#fff;padding:1px 7px;border-radius:8px}`;
  document.head.appendChild(css);
  const ar = (() => { try { return (localStorage.getItem('thabit_lang') || 'en') !== 'en'; } catch { return false; } })();
  let ld = null;
  if (STUDENT) {
    ld = document.createElement('div'); ld.id = 'spLoad';
    ld.innerHTML = '<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice"><rect x="40" y="90" width="150" height="110" rx="14"/><ellipse cx="300" cy="170" rx="62" ry="44"/><path d="M60 330c40-30 90 30 130 0s90 30 140 0"/><rect x="210" y="420" width="140" height="90" rx="12"/><path d="M70 470l60 50 50-70"/><path d="M90 600c60 10 160-10 230 6"/></svg><img src="icons/icon-192.png" alt="">';
    document.body.appendChild(ld);
  }
  let q = Promise.resolve();   /* one card at a time */
  const card = (title, text, btn) => (q = q.then(() => new Promise(res => {
    const c = document.createElement('div'); c.className = 'spCard';
    c.innerHTML = '<div><h3></h3><p style="margin:0"></p><button type="button"></button></div>';
    c.querySelector('h3').textContent = title; c.querySelector('p').textContent = text; c.querySelector('button').textContent = btn;
    c.querySelector('button').onclick = () => { c.remove(); res(); };
    document.body.appendChild(c);
  })));
  return {
    done() { if (ld) { ld.classList.add('out'); const x = ld; ld = null; setTimeout(() => x.remove(), 400); } this.notice(); },
    async notice() {
      if (!STUDENT) return; try { if (localStorage.getItem('thabit_space_notice')) return; localStorage.setItem('thabit_space_notice', '1'); } catch { }
      await card(ar ? 'تنبيه بسيط' : 'A quick note', ar ? 'المساحات ممكن تتراقب أو تتسجّل عشان نحافظ على جودة التدريب.' : 'Spaces may be monitored or recorded for quality purposes.', ar ? 'تمام' : 'OK');
    },
    first() { return card(ar ? 'مساحتك الخاصة' : 'Your own space', ar ? 'هنا تقدر ترسم وتكتب وتحط صور براحتك، وكل حاجة بتتحفظ لوحدها.' : 'Draw, write and drop pictures freely here. Everything saves by itself.', ar ? 'اعمل أول مساحة ليك' : 'Create your first space'); }
  };
})();

/* ---------- live: everyone in the same space sees changes and each other's pointer right away ---------- */
let LIVE_ADM = 0;
const LIVE = (() => {
  const SB = 'vkfexceitwjmxncwceqb.supabase.co';
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI';
  const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
  const me = { id: uid(), name: '', color: COLORS[Math.floor(Math.random() * COLORS.length)] };
  let ws = null, topic = null, ref = 0, hb = 0, boardId = null, pushT = 0, lastPush = 0, ptT = 0, retry = 0;
  const peers = new Map();
  const send = (event, payload) => { if (ws && ws.readyState === 1 && topic) ws.send(JSON.stringify({ topic, event: 'broadcast', payload: { type: 'broadcast', event, payload }, ref: String(++ref) })); };
  function leave() {
    clearInterval(hb); hb = 0; topic = null;
    if (ws) { try { ws.onclose = null; ws.close(); } catch { } ws = null; }
    peers.forEach(p => p.el.remove()); peers.clear();
  }
  function connect(name) {
    leave(); topic = 'realtime:sp-' + name;
    ws = new WebSocket(`wss://${SB}/realtime/v1/websocket?apikey=${KEY}&vsn=1.0.0`);
    ws.onopen = () => {
      retry = 0;
      ws.send(JSON.stringify({ topic, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }, ref: String(++ref) }));
      hb = setInterval(() => { try { ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) })); } catch { } }, 25000);
      send('hello', { from: me.id });
    };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.event === 'broadcast' && m.payload) onMsg(m.payload.event, m.payload.payload || {}); };
    ws.onclose = () => { clearInterval(hb); if (topic && boardId) setTimeout(() => { if (topic === 'realtime:sp-' + name) connect(name); }, Math.min(8000, 500 * 2 ** retry++)); };
  }
  function peerEl(p) {
    let x = peers.get(p.from);
    if (!x) { const el = document.createElement('div'); el.className = 'spCur'; el.innerHTML = '<i></i><b></b>'; document.body.appendChild(el); x = { el, t: 0 }; peers.set(p.from, x); }
    x.el.querySelector('i').style.background = p.color || '#3b82f6'; const b = x.el.querySelector('b'); b.style.background = p.color || '#3b82f6'; b.textContent = p.name || ''; b.hidden = !p.name;
    x.t = Date.now(); return x;
  }
  function placeAll() { peers.forEach(x => { if (x.w) { x.el.style.left = (cam.x + x.w.x * cam.z) + 'px'; x.el.style.top = (cam.y + x.w.y * cam.z) + 'px'; } }); }
  setInterval(() => { const now = Date.now(); peers.forEach((x, k) => { if (now - x.t > 15000) { x.el.remove(); peers.delete(k); } }); }, 5000);
  let needImg = 0;
  function onMsg(ev, p) {
    if (p.from === me.id) return;
    if (ev === 'adm') { LIVE_ADM = Date.now(); return; }   /* the trainer is inside this board: students then get the mic button too */
    if (ev[0] === 'v' && ev !== 'v') { VOICE.on(ev, p); return; }
    if (ev === 'pt') return;   /* no moving dots for anybody: they only distract */
    if (ev === 'sk' && cur && cur.id === boardId) {
      let o = objs.find(x => x.id === p.id);
      if (!o) { o = { id: p.id, t: 's', pts: [], color: (p.meta && p.meta.color) || 'auto', w: (p.meta && p.meta.w) || 4, hl: !!(p.meta && p.meta.hl), _r: 1 }; objs.push(o); }
      if (o._r) { o.pts.length = Math.min(o.pts.length, p.i); o.pts.push(...p.pts); draw(); }
      return;
    }
    if (ev === 'ops' && cur && cur.id === boardId && Array.isArray(p.upd)) {
      const m = new Map(objs.map(o => [o.id, o])), mine = (editing && editing.o.id) || (g && g.o && g.o.id);
      for (const u of p.upd) if (u.id !== mine) m.set(u.id, u);
      for (const id of (p.del || [])) if (id !== mine) m.delete(id);
      const out = []; for (const id of (p.ids || [])) if (m.has(id)) { out.push(m.get(id)); m.delete(id); }
      m.forEach(o => out.push(o));
      Object.assign(imgs, p.imgs || {}); objs = out;
      if ((p.ids || []).some(id => !m.has(id) && !out.some(o => o.id === id))) { send('hello', { from: me.id }); }
      if (sel) sel = objs.find(o => o.id === sel.id) || null;
      if (objs.some(o => o.t === 'i' && !imgs[o.ref])) { clearTimeout(needImg); needImg = setTimeout(() => { if (cur) openBoard(cur.id); }, 1800); }
      draw(); return;
    }
    if (ev === 'view') {
      if (cloud && cloud.admin) return;
      if (!p.on) { FOLLOW.on = false; document.body.classList.remove('bclock'); follPaint(); return; }
      FOLLOW.on = true; FOLLOW.last = p; document.body.classList.add('bclock'); follPaint(); followApply(p); return;
    }
    if (ev === 'hello') { if (cur && cur.id === boardId) { push(true); if (FOLLOW.mine) view(true); } VOICE.hello(); return; }
    if (ev === 'rights' && STUDENT && cloud) { refreshRights(); return; }
    if (ev === 'rights' && LINK) { LK.hello && LK.hello(); return; }
    if (ev === 'bye') { VOICE.gone(p.from); const x = peers.get(p.from); if (x) { x.el.remove(); peers.delete(p.from); } return; }
    if (ev === 'objs' && cur && cur.id === boardId && Array.isArray(p.objs)) {
      if ((g && g.k) || editing) { setTimeout(() => onMsg(ev, p), 250); return; }   /* finish my own stroke first */
      if (p.at && p.at < lastPush) return;
      objs = p.objs; Object.assign(imgs, p.imgs || {});
      if (objs.some(o => o.t === 'i' && !imgs[o.ref])) { clearTimeout(needImg); needImg = setTimeout(() => { if (cur) openBoard(cur.id); }, 1800); }
      if (sel && !objs.some(o => o.id === sel.id)) sel = null; else if (sel) sel = objs.find(o => o.id === sel.id);
      draw();
    }
  }
  async function refreshRights() {
    try {
      const rows = await (await cloud.fetch('space_boards?select=id,name,kind,trainee_id,updated_at')).json();
      const r = (rows || []).find(x => cur && x.id === cur.id); if (!r || !cur) return;
      if (r.kind !== cur.kind) { cur.kind = r.kind; await openBoard(cur.id); toast(r.kind === 'shared-edit' ? 'تقدر تعدّل دلوقتي ✎' : 'التعديل اتقفل، عرض بس'); }
    } catch { }
  }
  /* ---- instant sync: per-object ops + live strokes (the whole board is sent only to newcomers / as a safety net) ---- */
  const lastSig = new Map(); let lastFull = 0, fullDirty = false;
  const sigOf = o => {
    const p = o.pts; return [o.t, o.x, o.y, o.w, o.h, o.x1, o.y1, o.x2, o.y2, o.text, o.color, o.fs, o.fit, o.b, o.i, o.u, o.s, o.lock, o.ref, o.k, o.from && o.from.id, o.to && o.to.id,
      p ? p.length + ':' + p[0][0] + ':' + p[0][1] + ':' + p[p.length - 1][0] + ':' + p[p.length - 1][1] : '', o.t === 'i' ? (imgs[o.ref] || '').slice(0, 5) : ''].join('|');
  };
  const clean = (k, v) => k[0] === '_' ? undefined : v;
  const imgUrls = list => { const u = {}; list.forEach(o => { if (o.t === 'i' && imgs[o.ref]) { const s = imgs[o.ref]; if (/^https?:/.test(s) || s.length < 600000) u[o.ref] = s; } }); return u; };
  function pushFull() {
    if (!topic || RO) return; lastPush = Date.now(); lastFull = lastPush; fullDirty = false;
    lastSig.clear(); objs.forEach(o => lastSig.set(o.id, sigOf(o)));
    send('objs', { from: me.id, at: lastPush, objs: JSON.parse(snap()), imgs: imgUrls(objs) });
  }
  function pushOps() {
    if (!topic || RO) return; lastPush = Date.now();
    const upd = [], seen = new Set(), del = [];
    for (const o of objs) { seen.add(o.id); const s = sigOf(o); if (lastSig.get(o.id) !== s) { lastSig.set(o.id, s); upd.push(o); } }
    lastSig.forEach((_, id) => { if (!seen.has(id)) { del.push(id); lastSig.delete(id); } });
    if (!upd.length && !del.length) return;
    fullDirty = true;
    send('ops', { from: me.id, at: lastPush, upd: JSON.parse(JSON.stringify(upd, clean)), del, ids: objs.map(o => o.id), imgs: imgUrls(upd) });
  }
  function push(now) {
    if (!topic || RO) return;
    if (now === true) { pushFull(); return; }
    clearTimeout(pushT);
    const wait = 40 - (Date.now() - lastPush);
    if (wait <= 0) pushOps(); else pushT = setTimeout(pushOps, wait);
  }
  setInterval(() => { if (topic && fullDirty && Date.now() - lastFull > 10000 && !(g && g.k) && !editing) pushFull(); }, 5000);
  const sk = new Map();
  function stroke(o) {
    if (!topic || RO) return; let s = sk.get(o.id); const t = Date.now();
    if (!s) { s = { n: 0, t: 0 }; sk.set(o.id, s); if (sk.size > 20) sk.delete(sk.keys().next().value); }
    if (t - s.t < 40 && s.n) return; s.t = t;
    const pts = o.pts.slice(s.n); if (!pts.length) return;
    send('sk', { from: me.id, id: o.id, i: s.n, pts, meta: s.n ? undefined : { color: o.color, w: o.w, hl: !!o.hl } }); s.n = o.pts.length;
  }
  function view(on) {
    if (!topic) return; const z = cam.z;
    send('view', { from: me.id, on: !!on, cx: (innerWidth / 2 - cam.x) / z, cy: (innerHeight / 2 - cam.y) / z, z, vw: innerWidth, vh: innerHeight });
  }
  addEventListener('pointermove', e => {
    return;
  }, { passive: true });
  addEventListener('pagehide', () => send('bye', { from: me.id }));
  setInterval(() => { if (topic && cloud && cloud.admin) send('adm', { from: me.id }); }, 4000);
  const loop = () => { placeAll(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  return {
    me,
    async join(b) {
      if (!cloud || !b) return; if (boardId === b.id && topic) return;
      boardId = b.id; leave();
      try {
        if (cloud.me && !me.name) { const m = await cloud.me(); if (m && m.name) me.name = m.name.split(' ')[0]; }
        let k = null;
        if (cloud.liveKey) k = await cloud.liveKey(b.id);
        else { const r = await (await cloud.fetch('space_boards?select=live_key&id=eq.' + encodeURIComponent(b.id))).json(); k = r && r[0] && r[0].live_key; if (!me.name) me.name = 'Admin'; }
        if (k && boardId === b.id) connect(k);
        else if (!k && !b._lr) { b._lr = 1; setTimeout(() => { if (boardId === b.id) { boardId = null; LIVE.join(b); } }, 2500); }   /* a brand-new space: its row is still being saved */
      } catch { }
    },
    send, me, adminHere: () => Date.now() - LIVE_ADM < 12000,
    push: () => push(false), stroke, view,
    poke: () => send('rights', { from: me.id })
  };
})();


/* ---------- share links (?l=TOKEN): preview for everyone, pencil = login, admin can grant edit live ---------- */
const LKSB = 'https://vkfexceitwjmxncwceqb.supabase.co';
const LKKEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI';
async function lkRpc(fn, body, jwt) {
  const r = await fetch(`${LKSB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: LKKEY, Authorization: 'Bearer ' + (jwt || LKKEY), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('HTTP ' + r.status));
  return j;
}
/* native app: the admin session arrives in the URL fragment (#u=&k=&t=[&tid=]) */
const HASH = new URLSearchParams((location.hash || '').replace(/^#/, ''));
const NATIVE = !LINK && !STUDENT && HASH.get('t') && HASH.get('u') && HASH.get('k');
function nativeApi() {
  const u = HASH.get('u'), k = HASH.get('k'), t = HASH.get('t');
  const api = {
    admin: true, names: {}, url: u, key: k, token: () => t, mainName: () => 'Space',
    fetch: (p, o = {}) => fetch(`${u}/rest/v1/${p}`, Object.assign({}, o, { headers: Object.assign({ apikey: k, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, o.headers || {}) }))
  };
  return api;
}
async function nativeBoot() {
  const api = nativeApi();
  try { const r = await (await api.fetch('trainee_credentials?select=trainee_id,who')).json(); (r || []).forEach(x => { if (x.trainee_id) api.names[x.trainee_id] = x.who; }); } catch { }
  const tid = HASH.get('tid');
  if (tid) api.pickTrainee = tid;
  await enterCloud(api);
}
/* a plain board.html opened where the admin is already signed in (same browser): use that session */
async function sessionBoot() {
  const SK = 'thabit_admin_session';
  let tok = '';
  const refresh = async () => {
    const x = JSON.parse(localStorage.getItem(SK) || 'null');
    if (x && x.access_token && x.expires_at && x.expires_at * 1000 - Date.now() > 120000) { tok = x.access_token; return; }
    const r = await fetch(`${LKSB}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: LKKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: x.refresh_token }) });
    const g = await r.json(); if (!r.ok || !g.access_token) throw new Error('session');
    tok = g.access_token;
    localStorage.setItem(SK, JSON.stringify(Object.assign({}, x, { access_token: g.access_token, refresh_token: g.refresh_token || x.refresh_token, expires_at: g.expires_at || Math.floor(Date.now() / 1000) + (g.expires_in || 3600) })));
  };
  try { await refresh(); } catch { toast('جلسة الأدمن خلصت، سجّل دخول من لوحة الأدمن'); return; }
  setInterval(() => refresh().catch(() => { }), 5 * 60 * 1000);
  const api = {
    admin: true, names: {}, url: LKSB, key: LKKEY, token: () => tok, mainName: () => 'Space',
    fetch: (p, o = {}) => fetch(`${LKSB}/rest/v1/${p}`, Object.assign({}, o, { headers: Object.assign({ apikey: LKKEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, o.headers || {}) }))
  };
  try { const r = await (await api.fetch('trainee_credentials?select=trainee_id,who')).json(); (r || []).forEach(x => { if (x.trainee_id) api.names[x.trainee_id] = x.who; }); } catch { }
  await enterCloud(api);
}
function linkApi() {
  const res = v => ({ ok: true, json: async () => v });
  return {
    noUpload: true, get mainId() { return LK.board; }, mainName: () => 'Space',
    liveKey: () => lkRpc('space_link_live', { p_link: LINK }),
    me: async () => ({ name: LK.name || 'ضيف' }),
    fetch: async (path, o = {}) => {
      const m = (o.method || 'GET').toUpperCase(), body = o.body ? JSON.parse(o.body) : null;
      if (m === 'GET' && /[?&]id=eq\./.test(path)) return res(await lkRpc('space_link_get', { p_link: LINK }));
      if (m === 'GET') return res(await lkRpc('space_link_list', { p_link: LINK }));
      if (m === 'POST') { const ok = await lkRpc('space_link_save', { p_link: LINK, p_gid: LK.gid, p_data: body.data || {}, p_cam: body.cam || null, p_name: body.name || '' }); if (!ok) throw new Error('no edit right'); return res([]); }
      return res([]);
    }
  };
}
const lkPen = document.createElement('button');
function adminLoginUI() {
  const o = document.createElement('div'); o.className = 'lkOv';
  o.innerHTML = '<form class="lkCard"><b>فتح كل مساحاتي (أدمن)</b><input id="alE" dir="ltr" placeholder="Email" autocomplete="username" required><input id="alP" type="password" dir="ltr" placeholder="Password" autocomplete="current-password" required><input id="alC" dir="ltr" inputmode="numeric" placeholder="كود التحقق (لو مفعّل)" autocomplete="one-time-code" maxlength="6"><div class="lkErr"></div><div class="lkRow"><button type="button" data-x>إلغاء</button><button type="submit" class="go">دخول</button></div></form>';
  document.body.appendChild(o);
  const err = o.querySelector('.lkErr'); o.querySelector('[data-x]').onclick = () => o.remove();
  o.querySelector('form').onsubmit = async e => {
    e.preventDefault(); err.textContent = '';
    const em = o.querySelector('#alE').value.trim(), pw = o.querySelector('#alP').value, code = o.querySelector('#alC').value.trim();
    const H = { apikey: LKKEY, 'Content-Type': 'application/json' };
    try {
      let r = await fetch(`${LKSB}/auth/v1/token?grant_type=password`, { method: 'POST', headers: H, body: JSON.stringify({ email: em.includes('@') ? em : em + '@thabit.com', password: pw }) });
      let g = await r.json(); if (!r.ok || !g.access_token) { err.textContent = 'بيانات غلط'; return; }
      const u = await (await fetch(`${LKSB}/auth/v1/user`, { headers: Object.assign({}, H, { Authorization: 'Bearer ' + g.access_token }) })).json();
      const f = ((u && u.factors) || []).find(x => x.factor_type === 'totp' && x.status === 'verified');
      if (f) {
        if (!/^\d{6}$/.test(code)) { err.textContent = 'اكتب كود التحقق (6 أرقام)'; return; }
        const h2 = Object.assign({}, H, { Authorization: 'Bearer ' + g.access_token });
        const c = await (await fetch(`${LKSB}/auth/v1/factors/${f.id}/challenge`, { method: 'POST', headers: h2, body: '{}' })).json();
        const v = await fetch(`${LKSB}/auth/v1/factors/${f.id}/verify`, { method: 'POST', headers: h2, body: JSON.stringify({ challenge_id: c.id, code }) });
        g = await v.json(); if (!v.ok || !g.access_token) { err.textContent = 'الكود غلط'; return; }
      }
      localStorage.setItem('thabit_admin_session', JSON.stringify({ access_token: g.access_token, refresh_token: g.refresh_token, expires_at: g.expires_at || Math.floor(Date.now() / 1000) + (g.expires_in || 3600) }));
      location.replace(location.pathname + '?b=' + encodeURIComponent(LK.board || '') + '&admin');
    } catch { err.textContent = 'تعذّر الاتصال'; }
  };
}
function lkPaint() {
  lkPen.hidden = LK.locked && !LK.can;
  if (LK.admin && !$('#lkFull')) { const b = document.createElement('button'); b.id = 'lkFull'; b.type = 'button'; b.className = 'ib'; b.title = 'فتح كل مساحاتي'; b.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>'; b.onclick = adminLoginUI; $('#topLeft').prepend(b); }
  lkPen.classList.toggle('on', LK.can);
  lkPen.title = LK.can ? 'التعديل مفعّل' : 'تعديل';
}
function lkApply(quiet) {
  RO = !LK.can; document.body.classList.toggle('view', RO);
  $('#title').readOnly = true; sel = null; setTool(RO ? 'hand' : 'pen');
  const k = $('#kindTag'); k.hidden = !RO; k.textContent = 'عرض فقط';
  status('saved', RO ? 'عرض فقط' : 'تم الحفظ'); renderProps(); draw();
  if (!quiet) toast(LK.can ? 'تقدر تعدّل دلوقتي ✎' : 'التعديل اتقفل، عرض بس');
}
async function lkHello() {
  try {
    const r = await lkRpc('space_link_hello', { p_link: LINK, p_gid: LK.gid });
    if (r && r.closed) { lkPen.hidden = true; $('#goneTxt').textContent = 'الرابط ده اتقفل أو خلصت مدته'; $('#gone').hidden = false; return; }
    if (!r || !r.ok) return;
    const was = LK.can, wasS = LK.speak; LK.admin = !!r.is_admin; LK.name = r.name; LK.locked = !!r.locked; LK.can = !!r.can_edit; LK.speak = !!r.can_speak;
    if (LK.speak && !wasS) toast('تقدر تتكلم دلوقتي 🎙');
    VOICE.paint();
    lkPaint(); if (was !== LK.can && cur) lkApply();
  } catch { }
}
function lkLoginUI() {
  if (LK.can) { toast('التعديل مفعّل عندك'); return; }
  if (LK.locked) return;
  const o = document.createElement('div'); o.className = 'lkOv';
  o.innerHTML = '<form class="lkCard"><b>تسجيل الدخول للتعديل</b><input id="lkU" dir="ltr" placeholder="Username" autocomplete="username" autocapitalize="off" required><input id="lkP" type="password" dir="ltr" placeholder="Password" autocomplete="current-password" required><div class="lkErr"></div><div class="lkRow"><button type="button" data-x>إلغاء</button><button type="submit" class="go">دخول</button></div></form>';
  document.body.appendChild(o);
  const err = o.querySelector('.lkErr'); o.querySelector('#lkU').focus();
  o.querySelector('[data-x]').onclick = () => o.remove();
  o.onclick = e => { if (e.target === o) o.remove(); };
  o.querySelector('form').onsubmit = async e => {
    e.preventDefault(); err.textContent = '';
    const u = o.querySelector('#lkU').value.trim(), p = o.querySelector('#lkP').value;
    const email = u.includes('@') ? u : u + '@thabit.com';
    let ok = false;
    try {
      const r = await fetch(`${LKSB}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: LKKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: p }) });
      const j = await r.json().catch(() => null);
      if (r.ok && j && j.access_token) ok = (await lkRpc('space_link_claim', { p_link: LINK, p_gid: LK.gid }, j.access_token)) === true;
    } catch { }
    if (ok) { o.remove(); await lkHello(); LIVE.poke(); return; }
    try {
      const f = await lkRpc('space_link_fail', { p_link: LINK });
      if (f && f.locked) { LK.locked = true; o.remove(); lkPaint(); toast('الرابط ده للعرض فقط'); return; }
      err.textContent = 'بيانات غلط (' + (f ? f.fails : '?') + ' من 3)';
    } catch { err.textContent = 'تعذّر الاتصال'; }
  };
}
async function linkBoot() {
  try { LK.gid = localStorage.getItem('thabit_gid') || ''; } catch { }
  if (!LK.gid) { LK.gid = uid() + uid(); try { localStorage.setItem('thabit_gid', LK.gid); } catch { } }
  lkPen.id = 'lkPen'; lkPen.type = 'button'; lkPen.innerHTML = '<svg viewBox="0 0 24 24"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
  lkPen.onclick = lkLoginUI; $('#topRight').appendChild(lkPen);
  let info = null; try { info = await lkRpc('space_link_info', { p_link: LINK }); } catch { }
  if (!info || !info.board || info.closed) { lkPen.hidden = true; $('#goneTxt').textContent = info && info.closed ? 'الرابط ده اتقفل أو خلصت مدته' : 'الرابط ده مش شغّال'; $('#gone').hidden = false; return; }
  LK.board = info.board; LK.locked = !!info.locked; lkPaint();
  /* the trainer's own link (…#k=key): full editing from any device without logging in */
  try {
    const sk = 'thabit_ok_' + LINK; let key = ((location.hash || '').match(/k=([a-f0-9]+)/) || [])[1] || localStorage.getItem(sk);
    if (key) { const ok = await lkRpc('space_link_owner_claim', { p_link: LINK, p_gid: LK.gid, p_key: key }); if (ok === true) { localStorage.setItem(sk, key); history.replaceState(null, '', location.pathname + location.search); } else localStorage.removeItem(sk); }
  } catch { }
  await lkHello();
  await enterCloud(linkApi());
  lkApply(true); setInterval(lkHello, 5000);
}
/* admin side: create the link, send it, and see who is inside (pencil per person) */
async function makeLink() {
  try {
    saveNow(); await flush();
    const r = await (await cloud.fetch('rpc/admin_space_board_share', { method: 'POST', body: JSON.stringify({ p_board: cur.id }) })).json();
    if (!r || typeof r.view !== 'string') throw new Error((r && r.message) || 'failed');
    $('#shLink').value = location.origin + location.pathname + '?l=' + r.view; $('#lkOut').hidden = false;
    $('#shOwn').value = $('#shLink').value + '#k=' + r.owner;
  } catch (e) { toast('تعذّر إنشاء الرابط: ' + e.message); }
}
function renderLinkShare() {
  shareP.innerHTML = '<b>مشاركة</b><small>رابط <b>عرض فقط</b> (ثابت): للطالب أو أي حد، والتعديل بالقلم وlogin أو بإذنك من تحت.</small><div id="lkOut" hidden><input id="shLink" readonly dir="ltr"><div class="lkRow"><button class="pill dark" id="lkCopy">نسخ</button><button class="pill" id="lkWa">واتساب</button></div><small><b>تعديل كامل</b>: رابطك الشخصي، من أي جهاز من غير login. ما تبعتوش لحد:</small><input id="shOwn" readonly dir="ltr"><div class="lkRow"><button class="pill dark" id="lkCopyO">نسخ رابط التعديل</button></div></div><hr><button class="pill" id="shPng">حفظ كصورة</button><button class="pill" id="shExp">تصدير ملف</button><button class="pill" id="shImp">استيراد ملف</button>';
}
const lkWho = document.createElement('div'); lkWho.id = 'lkWho'; lkWho.hidden = true; document.body.appendChild(lkWho);
/* ---------- voice: WebRTC mesh, signalling over the board's live channel ---------- */
const VOICE = (() => {
  const STUN = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
  /* TURN relay (Metered) so voice also works across mobile networks / strict wifi; the key stays on the server (edge function turn-creds) */
  let iceP = null;
  const iceServers = () => iceP || (iceP = (async () => {
    try {
      let st = null; try { st = ((location.hash || '').match(/vt=([A-Za-z0-9]+)/) || [])[1] || localStorage.getItem('thabit_trainee_token'); } catch { }
      const jwt = (cloud && cloud.admin && cloud.token) ? cloud.token() : null;
      const r = await fetch(LKSB + '/functions/v1/turn-creds', { method: 'POST', headers: { apikey: LKKEY, Authorization: 'Bearer ' + (jwt || LKKEY), 'Content-Type': 'application/json' }, body: JSON.stringify({ link: LINK || undefined, st: st || undefined }) });
      const j = r.ok ? await r.json() : null;
      if (j && Array.isArray(j.iceServers) && j.iceServers.length) return j.iceServers.concat(STUN.slice(0, 1));
    } catch { }
    return STUN;
  })());
  let stream = null; const lis = new Map(), out = new Map();
  const host = document.createElement('div'); host.style.display = 'none'; document.body.appendChild(host);
  const btn = document.createElement('button'); btn.id = 'vcBtn'; btn.type = 'button'; btn.hidden = true; btn.title = 'مايك';
  btn.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const canSpeak = () => !!((cloud && cloud.admin) || (LINK && LK.speak) || (STUDENT && LIVE.adminHere()));
  const mid = () => LIVE.me.id;
  const send = (ev, p) => LIVE.send(ev, Object.assign({ from: mid() }, p));
  function wake() { host.querySelectorAll('audio').forEach(a => a.play().catch(() => { })); }
  addEventListener('pointerdown', wake, { passive: true });
  function closeL(id) { const x = lis.get(id); if (!x) return; try { x.pc.close(); } catch { } x.a && x.a.remove(); lis.delete(id); }
  function closeS(id) { const x = out.get(id); if (!x) return; try { x.pc.close(); } catch { } out.delete(id); }
  async function flush(x) { while (x.q.length) { try { await x.pc.addIceCandidate(x.q.shift()); } catch { } } }
  async function listen(sp) {
    closeL(sp);
    const pc = new RTCPeerConnection({ iceServers: await iceServers() }), a = document.createElement('audio'); a.autoplay = true; a.playsInline = true; host.appendChild(a);
    const x = { pc, a, q: [], rd: false }; lis.set(sp, x);
    pc.addTransceiver('audio', { direction: 'recvonly' });
    pc.ontrack = e => { a.srcObject = e.streams[0]; a.play().catch(() => toast('اضغط في أي مكان عشان تسمع الصوت')); };
    pc.onicecandidate = e => { if (e.candidate) send('vice', { to: sp, role: 'l', cand: e.candidate }); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') closeL(sp); };
    await pc.setLocalDescription(await pc.createOffer());
    send('voffer', { to: sp, sdp: pc.localDescription });
  }
  async function serve(lid, sdp) {
    if (!stream) return; closeS(lid);
    const pc = new RTCPeerConnection({ iceServers: await iceServers() }), x = { pc, q: [] }; out.set(lid, x);
    pc.onicecandidate = e => { if (e.candidate) send('vice', { to: lid, role: 's', cand: e.candidate }); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') closeS(lid); };
    await pc.setRemoteDescription(sdp); await flush(x);
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    pc.getSenders().forEach(sn => { try { const pr = sn.getParameters(); if (pr.encodings && pr.encodings[0]) { pr.encodings[0].maxBitrate = 96000; sn.setParameters(pr).catch(() => { }); } } catch { } });
    await pc.setLocalDescription(await pc.createAnswer());
    send('vanswer', { to: lid, sdp: pc.localDescription });
  }
  async function mic(on) {
    if (on) {
      if (stream) return;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, sampleRate: 48000 } }); }
      catch (e) { toast(!navigator.mediaDevices ? 'المايك مش متاح هنا (محتاج اتصال آمن)' : (e && e.name === 'NotAllowedError' ? 'المايك مقفول: اسمح بإذن المايك للتطبيق/المتصفح' : 'مش قادر أفتح المايك: ' + ((e && e.name) || ''))); return; }
      send('vspeak', { on: true });
    } else {
      if (!stream) return; stream.getTracks().forEach(t => t.stop()); stream = null;
      out.forEach((_, k) => closeS(k)); send('vspeak', { on: false });
    }
    paint();
  }
  function paint() { btn.hidden = !canSpeak(); btn.classList.toggle('on', !!stream); btn.title = stream ? 'اقفل المايك' : 'افتح المايك'; if (!btn.parentNode) { const t = $('#topRight'); if (t) t.appendChild(btn); } if (!canSpeak() && stream) mic(false); }
  btn.onclick = () => mic(!stream);
  setInterval(paint, 2000);
  return {
    paint, mic, active: () => !!stream,
    hello() { if (stream) setTimeout(() => send('vspeak', { on: true }), 400); },
    gone(id) { closeL(id); closeS(id); },
    async on(ev, p) {
      try {
        if (ev === 'vspeak') { if (p.on) await listen(p.from); else closeL(p.from); return; }
        if (p.to && p.to !== mid()) return;
        if (ev === 'voffer') await serve(p.from, p.sdp);
        else if (ev === 'vanswer') { const x = lis.get(p.from); if (x) { await x.pc.setRemoteDescription(p.sdp); x.rd = true; await flush(x); } }
        else if (ev === 'vice') { const x = p.role === 's' ? lis.get(p.from) : out.get(p.from); if (!x) return; if (x.pc.remoteDescription) { try { await x.pc.addIceCandidate(p.cand); } catch { } } else x.q.push(p.cand); }
      } catch { }
    }
  };
})();
let lkBusy = false;
let whoOpen = false;
async function lkWhoPoll() {
  if (!cloud || !cloud.admin || !cur || document.hidden || lkBusy) return;
  lkBusy = true;
  try {
    const l = await (await cloud.fetch('rpc/admin_space_link_guests', { method: 'POST', body: JSON.stringify({ p_board: cur.id }) })).json();
    const g2 = Array.isArray(l) ? l.filter(g => !g.is_admin) : [];
    if (!g2.length) { lkWho.hidden = true; whoOpen = false; return; }
    lkWho.hidden = false;
    const ico = { e: '<svg viewBox="0 0 24 24"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>', m: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>', k: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' };
    lkWho.innerHTML = `<button class="whoBtn" data-who="1"><i></i>${g2.length} متصل</button>` + (whoOpen ? '<div class="whoList">' + g2.map(g => `<div class="whoRow"><span>${esc(g.name)}</span>`
      + `<button class="${g.can_edit ? 'on' : ''}" data-t="${g.token}" data-g="${g.gid}" data-on="${g.can_edit ? 0 : 1}" title="تعديل">${ico.e}</button>`
      + `<button class="${g.can_speak ? 'on' : ''}" data-v="1" data-t="${g.token}" data-g="${g.gid}" data-on="${g.can_speak ? 0 : 1}" title="مايك">${ico.m}</button>`
      + `<button class="kick" data-kick="1" data-t="${g.token}" data-g="${g.gid}" title="طرد">${ico.k}</button></div>`).join('') + '</div>' : '');
  } catch { } finally { lkBusy = false; }
}
lkWho.addEventListener('click', async e => {
  if (e.target.closest('[data-who]')) { whoOpen = !whoOpen; lkWhoPoll(); return; }
  const b = e.target.closest('button[data-g]'); if (!b) return;
  try {
    if (b.dataset.kick) { if (!confirm('تطرد الشخص ده؟')) return; await cloud.fetch('rpc/admin_space_link_kick', { method: 'POST', body: JSON.stringify({ p_token: b.dataset.t, p_gid: b.dataset.g }) }); }
    else await cloud.fetch(b.dataset.v ? 'rpc/admin_space_link_voice' : 'rpc/admin_space_link_grant', { method: 'POST', body: JSON.stringify({ p_token: b.dataset.t, p_gid: b.dataset.g, p_on: b.dataset.on === '1' }) });
    LIVE.poke(); lkWhoPoll();
  } catch (er) { toast('فشل: ' + er.message); }
});
setInterval(lkWhoPoll, 4000);


/* ---------- grid / eye / zoom buttons / presence ---------- */
$('#btnGrid').onclick = () => { const p = $('#gridPop'); const show = p.hidden; document.querySelectorAll('.pop').forEach(x => x.hidden = true); p.hidden = !show; if (!show) return;
  p.querySelectorAll('.gdot').forEach(b => b.classList.toggle('on', b.dataset.g === S.grid));
  { const r = $('#btnGrid').getBoundingClientRect(); p.style.left = r.right + 10 + 'px'; p.style.top = r.top + r.height / 2 + 'px'; p.style.transform = 'translateY(-50%)'; } };
$('#gridPop').addEventListener('click', e => { const b = e.target.closest('.gdot'); if (!b) return; S.grid = b.dataset.g; try { localStorage.setItem('thabit_grid', S.grid); } catch { } $('#gridPop').hidden = true; draw(); });
{ let prev = 'pen';
  $('#btnView').onclick = () => {
    EYE = !EYE; body.classList.toggle('eye', EYE); $('#btnView').classList.toggle('on', EYE);
    document.querySelectorAll('.pop,.sheet').forEach(x => x.hidden = true);
    if (EYE) { prev = S.tool; sel = null; setTool('hand'); } else { setTool(RO ? 'hand' : (prev === 'hand' ? 'pen' : prev || 'pen')); }
    draw();
  }; }
$('#zmMinus').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, cam.z / 1.25);
$('#zmPlus').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, cam.z * 1.25);


/* ---------- text options: under the text (select) and above the keyboard (typing) ---------- */
let RECENT = (() => { try { return JSON.parse(localStorage.getItem('thabit_rc') || '[]'); } catch { return []; } })();
const SVG = {
  pen: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  del: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  ok: '<path d="M5 12l5 5L20 7"/>'
};
const ico = (k, extra = '') => `<svg viewBox="0 0 24 24" ${extra}>${SVG[k]}</svg>`;
const RAINBOW = '<i class="rb"></i>';
const mkBar = id => { const d = document.createElement('div'); d.id = id; d.className = 'panel'; d.hidden = true; document.body.appendChild(d); return d; };
const txBar = mkBar('txBar'), txCol = mkBar('txCol'), kbBar = mkBar('kbBar');
const tgt = () => (editing && editing.o) || sel;
const isTx = o => o && (o.t === 't' || o.t === 'n');
function useColor(c) { RECENT = [c, ...RECENT.filter(x => x !== c)].slice(0, 6); try { localStorage.setItem('thabit_rc', JSON.stringify(RECENT)); } catch { } }
function applyColor(c, final) { const o = tgt(); if (!o) return; o.color = c; if (final) useColor(c); dirty(); draw(); if (editing) editing.restyle(); paintTx(); }
function paintTx() { renderTx(); if (!txCol.hidden) paintCol(); }
function paintCol() {
  const o = tgt(); if (!o) { txCol.hidden = true; return; }
  const list = o.t === 'n' ? STICKY : COLORS;
  txCol.innerHTML = (RECENT.length ? '<div class="crow">' + RECENT.map(c => `<button class="cdot" data-c="${c}"><i style="background:${c}"></i></button>`).join('') + '</div>' : '')
    + (o.t === 'n' ? '' : '<div class="spec" title="اسحب على الألوان"></div>')
    + '<div class="crow">' + list.map(c => `<button class="cdot ${c === o.color ? 'on' : ''}" data-c="${c}"><i style="background:${c === 'auto' ? ink() : c}"></i></button>`).join('') + '</div>';
  const spec = txCol.querySelector('.spec');
  if (spec) {
    const pick = (e, fin) => { const r = spec.getBoundingClientRect(), t = clamp((e.clientX - r.left) / r.width, 0, 1); applyColor(t > .96 ? '#111111' : t < .04 ? '#ffffff' : `hsl(${Math.round((t - .04) / .92 * 360)},85%,50%)`, fin); };
    spec.addEventListener('pointerdown', e => { e.preventDefault(); spec.setPointerCapture(e.pointerId); checkpoint(); pick(e, false); spec.onpointermove = ev => pick(ev, false); spec.onpointerup = ev => { pick(ev, true); spec.onpointermove = null; }; });
  }
}
txCol.addEventListener('pointerdown', e => e.preventDefault());
txCol.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; checkpoint(); applyColor(b.dataset.c, true); });
function placeCol(anchor, above) {
  paintCol(); txCol.hidden = false;
  const r = anchor.getBoundingClientRect(), w = txCol.offsetWidth, h = txCol.offsetHeight;
  txCol.style.left = clamp(r.left + r.width / 2 - w / 2, 6, innerWidth - w - 6) + 'px';
  txCol.style.top = (above ? Math.max(6, r.top - h - 8) : Math.min(innerHeight - h - 6, r.bottom + 8)) + 'px';
}
function renderTx() {
  const o = sel;
  const show = o && isTx(o) && canEdit() && S.tool === 'select' && !editing && !(g && (g.k === 'move' || g.k === 'hresize' || g.k === 'pan'));
  if (!show) { txBar.hidden = true; if (!editing) txCol.hidden = true; return; }
  txBar.innerHTML = `<button class="ib" data-a="edit" title="تعديل">${ico('pen')}</button><button class="ib" data-a="col" title="لون">${RAINBOW}</button><button class="ib" data-a="copy" title="نسخ">${ico('copy')}</button><button class="ib" data-a="close" title="إغلاق">${ico('x')}</button><button class="ib" data-a="del" title="حذف">${ico('del')}</button>`;
  txBar.hidden = false;
  const b = bounds(o), k = clamp(cam.z, .8, 1.05);
  let x = cam.x + (b.x + b.w / 2) * cam.z, y = cam.y + (b.y + b.h) * cam.z + 12;
  txBar.style.transformOrigin = 'top center';
  if (y + 60 > innerHeight) y = Math.max(70, cam.y + b.y * cam.z - 60);
  txBar.style.left = clamp(x, 120, innerWidth - 120) + 'px'; txBar.style.top = y + 'px'; txBar.style.transform = `translateX(-50%) scale(${k})`;
}
txBar.addEventListener('pointerdown', e => e.preventDefault());
txBar.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || !sel) return; const a = b.dataset.a;
  if (a === 'edit') { checkpoint(); txCol.hidden = true; edit(sel); }
  else if (a === 'col') { txCol.hidden ? placeCol(b, false) : (txCol.hidden = true); }
  else if (a === 'copy') dupSel();
  else if (a === 'close') { sel = null; txCol.hidden = true; draw(); renderProps(); }
  else if (a === 'del') { txCol.hidden = true; delSel(); }
});
/* camera helpers */
let camAnim = 0;
function camTo(z, cx, cy, fy) {   /* put world point (cx,cy) at screen (centre, fy*height) with zoom z */
  const x1 = innerWidth / 2 - cx * z, y1 = innerHeight * fy - cy * z, x0 = cam.x, y0 = cam.y, z0 = cam.z, t0 = performance.now();
  cancelAnimationFrame(camAnim);
  const step = t => { const k = Math.min(1, (t - t0) / 220), e = 1 - Math.pow(1 - k, 3); cam.x = x0 + (x1 - x0) * e; cam.y = y0 + (y1 - y0) * e; cam.z = z0 + (z - z0) * e; draw(); if (k < 1) camAnim = requestAnimationFrame(step); else dirty(true); };
  camAnim = requestAnimationFrame(step);
}
function focusText(o) { const b = bounds(o); camTo(Math.max(cam.z, .8), b.x + b.w / 2, b.y + b.h / 2, .4); }
/* typing mode */
const vv = window.visualViewport;
const kbHeight = () => vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0;
function areaH() { return (vv ? vv.height : innerHeight) - (kbBar.hidden ? 0 : kbBar.offsetHeight + 12); }
function centerTyping() {
  if (!editing) return; const o = editing.o, z = cam.z, H = areaH(), top = vv ? vv.offsetTop : 0;
  cam.x = innerWidth / 2 - (o.x + o.w / 2) * z;
  const under = kbBar.classList.contains('under');
  cam.y = o.h * z < H * .7 ? top + H * (under ? .38 : .5) - (o.y + o.h / 2) * z : top + H * (under ? .62 : .92) - (o.y + o.h) * z;
  editing.place(); draw();
  if (under) { const b = bounds(o); kbBar.style.top = Math.min((vv ? vv.height : innerHeight) - kbBar.offsetHeight - 6, cam.y + (b.y + b.h) * z + 12) + 'px'; }
}
function paintKb() {
  const o = tgt(); if (!o) return;
  const f = (k, t, txt, cls) => `<button class="ib ${cls || ''}" data-k="${k}" title="${t}">${txt}</button>`;
  kbBar.innerHTML = f('undo', 'رجوع', ico('undo')) + f('redo', 'تقدّم', ico('redo')) + '<i class="sep"></i>'
    + f('col', 'لون', RAINBOW)
    + (o.t === 't' ? f('minus', 'أصغر', ico('minus')) + f('plus', 'أكبر', ico('plus')) : '')
    + f('b', 'Bold', '<b>B</b>', o.b ? 'on' : '') + f('i', 'Italic', '<i style="font-family:serif">I</i>', o.i ? 'on' : '')
    + f('u', 'خط تحت', '<u>U</u>', o.u ? 'on' : '') + f('s', 'خط في النص', '<s>S</s>', o.s ? 'on' : '')
    + '<i class="sep"></i>' + f('copy', 'نسخ', ico('copy')) + f('del', 'حذف', ico('del')) + f('ok', 'تم', ico('ok'), 'okb');
}
function layoutKb() {
  if (kbBar.classList.contains('under') && editing) { const b = bounds(editing.o); kbBar.style.bottom = 'auto'; kbBar.style.top = Math.min((vv ? vv.height : innerHeight) - kbBar.offsetHeight - 6, cam.y + (b.y + b.h) * cam.z + 12) + 'px'; }
  else { kbBar.style.top = 'auto'; kbBar.style.bottom = kbHeight() + 'px'; } if (!txCol.hidden && editing) placeCol(kbBar.querySelector('[data-k="col"]'), true); centerTyping(); }
function typeMode(on, o) {
  document.body.classList.toggle('typing', on); kbBar.hidden = !on; txBar.hidden = true;
  if (!on) { txCol.hidden = true; return; }
  kbBar.classList.toggle('under', !!(o && !o._new)); paintKb(); cam.z = Math.max(cam.z, .8); layoutKb(); setTimeout(layoutKb, 250); setTimeout(layoutKb, 600);
}
if (vv) { vv.addEventListener('resize', () => { if (editing) layoutKb(); }); vv.addEventListener('scroll', () => { if (editing) layoutKb(); }); }
kbBar.addEventListener('pointerdown', e => { if (!e.target.closest('[data-k="col"]')) e.preventDefault(); });
kbBar.addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b || !editing) return; const k = b.dataset.k, o = editing.o;
  if (k === 'undo') { doUndo(); return; } if (k === 'redo') { doRedo(); return; }
  if (k === 'col') { txCol.hidden ? placeCol(b, true) : (txCol.hidden = true); return; }
  if (k === 'ok') { closeEditor(); return; }
  if (k === 'del') { const x = o; closeEditor(); sel = x; delSel(); return; }
  if (k === 'copy') { const x = o; closeEditor(); sel = x; dupSel(); return; }
  checkpoint();
  if (k === 'plus' || k === 'minus') { const f = k === 'plus' ? 1.12 : 1 / 1.12; if (o.fit) { o.fs = fitSize(o); o.fit = false; } o.fs = clamp(o.fs * f, 6, 400); o.auto = o.auto && !/\n/.test(o.text || ''); growText(o); }
  else o[k] = !o[k];
  dirty(); editing.restyle(); paintKb(); centerTyping();
});

/* ---------- follow mode ("اتبعني"): the admin broadcasts his view, everybody else sees the same area ---------- */
const FOLLOW = { on: false, free: false, mine: false, last: null };
function followApply(p) {
  const wp = p.vw / p.z, hp = p.vh / p.z;   /* world rect the presenter sees */
  const z = clamp(Math.min(innerWidth / wp, innerHeight / hp), CFG.minZoom, CFG.maxZoom);
  cam.z = z; cam.x = innerWidth / 2 - p.cx * z; cam.y = innerHeight / 2 - p.cy * z; draw();
}
let follT = 0;
function follPaint() {
  let pill = $('#follPill');
  if (!pill) { pill = document.createElement('div'); pill.id = 'follPill'; pill.className = 'panel'; document.body.appendChild(pill); pill.onclick = () => { FOLLOW.free = !FOLLOW.free; if (!FOLLOW.free && FOLLOW.last) followApply(FOLLOW.last); follPaint(); }; }
  const show = FOLLOW.on && !(cloud && cloud.admin);
  pill.hidden = !show; if (!show) return;
  pill.innerHTML = FOLLOW.free ? '<i class="dot off"></i> متابعة الأدمن متوقفة · <b>تابعه</b>' : '<i class="dot"></i> بتتابع الأدمن · <b>حر</b>';
}
{ const fb = $('#btnFollow');
  fb.onclick = () => { FOLLOW.mine = !FOLLOW.mine; fb.classList.toggle('grn', FOLLOW.mine); LIVE.view(FOLLOW.mine); toast(FOLLOW.mine ? 'الكل بيتابعك دلوقتي' : 'وقفت البث'); };
  setInterval(() => { fb.hidden = !((cloud && cloud.admin && cur) || (LINK && LK.admin && LK.can && cur)); }, 1500);
  const _render = render; render = function () { _render(); if (FOLLOW.mine) { clearTimeout(follT); follT = setTimeout(() => LIVE.view(true), 70); } };
}

/* ---------- init ---------- */
addEventListener('resize', resize);
addEventListener('beforeunload', e => {
  if (cloud) { if (unsaved || jobs.size || pumping) { saveNow(); if (!STUDENT && !LINK) { e.preventDefault(); e.returnValue = ''; } } return; }
  saveNow();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && cloud && unsaved) saveNow(); });
addEventListener('pagehide', () => { if (cloud && unsaved) saveNow(); });
addEventListener('online', () => status('saved', 'متصل'));
addEventListener('offline', () => status('offline', 'بدون إنترنت'));

if (!LINK) setTheme(NATIVE_LIGHT() ? 'light' : LS.get('thabit_theme', 'light'));
if (!boards.length && !STUDENT) newBoard();
resize();
const want = params.get('b');
if (LINK) { setTool('pen'); linkBoot(); } else if (NATIVE) { setTool('pen'); nativeBoot(); } else if (STUDENT) { setTool('pen'); enterCloud(studentApi()); } else if (hasAdminSession()) { setTool('pen'); sessionBoot(); } else {
if (want && !boards.some(b => b.id === want) && !params.has('admin') && !hasAdminSession()) {
  if (viewMode) { $('#goneTxt').textContent = 'اللوحة غير موجودة على هذا الجهاز'; $('#gone').hidden = false; }
  else boards.unshift({ id: want, name: 'لوحة بدون اسم', updated: Date.now() });
}
openBoard(boards.some(b => b.id === want) ? want : boards[0].id);
setTool('pen');
}
})();
