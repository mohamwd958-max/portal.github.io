/* devlink.js — device report + admin→student commands (popup / voice / question / logout / force-stop).
   Reports the phone type & place to Supabase (report_device), then polls trainee_cmds_pull every few seconds. */
(function () {
  if (window.__thDev || window.__thViewMode || window.top !== window.self) return; window.__thDev = 1;
  var SB = 'https://vkfexceitwjmxncwceqb.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI';
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function tok() { return ls('thabit_trainee_token'); }
  function devId() { var d = ls('thDeviceId'); if (!d) { d = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2, 10); try { localStorage.setItem('thDeviceId', d); } catch (e) { } } return d; }
  function rpc(n, b) { return fetch(SB + '/rest/v1/rpc/' + n, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(function (r) { return r.json().catch(function () { return null; }); }); }
  function info() {
    var ua = navigator.userAgent || '', model = '', os = '', br = '';
    var m = /;\s*([^;()]+?)\s+Build\//.exec(ua) || /Android[^;]*;\s*([^;)]+)\)/.exec(ua); if (m) model = m[1]; if (model && (model.length < 3 || /^(K|Mobile|Android)$/i.test(model))) model = '';
    if (/iPhone/.test(ua)) { model = 'iPhone'; } else if (/iPad/.test(ua)) { model = 'iPad'; } else if (!model && /Macintosh/.test(ua)) model = 'Mac';
    else if (!model && /Windows/.test(ua)) model = 'Windows PC';
    var a = /Android\s([\d.]+)/.exec(ua), i = /OS\s([\d_]+)\slike Mac/.exec(ua);
    os = a ? 'Android ' + a[1] : i ? 'iOS ' + i[1].replace(/_/g, '.') : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
    br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '';
    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone; if (standalone) br += ' (PWA)';
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { }
    return { model: model, os: os, browser: br, tz: tz, screen: screen.width + 'x' + screen.height, ua: ua };
  }
  function report() {
    var base = info(), t = tok(); if (!t) return;
    var go = function (inf) { rpc('report_device', { p_token: t, p_device: devId(), p_info: inf }).then(function (r) { if (r === 'invalid') kicked(); }); };
    try { if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) { navigator.userAgentData.getHighEntropyValues(['model']).then(function (h) { if (h && h.model) base.model = h.model; go(base); }, function () { go(base); }); return; } } catch (e) { }
    go(base);
  }
  function kicked() {
    ['thabit_trainee_token', 'currentTrainee', 'thLastPage', 'thMember'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } });
    location.replace('index.html');
  }
  /* ---------- UI ---------- */
  var box;
  function overlay(inner) {
    if (box) { try { box.close && box.close(); } catch (e) { } box.remove(); }
    /* a <dialog> lives in the browser's top layer, so nothing on the page can ever hide it */
    box = document.createElement('dialog');
    box.style.cssText = 'border:0;margin:0;padding:24px;max-width:100vw;max-height:100vh;width:100vw;height:100vh;box-sizing:border-box;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font-family:inherit;color:inherit;overflow:auto';
    var c = document.createElement('div');
    c.style.cssText = 'max-width:380px;width:100%;background:#1b1b1f;color:#ece8df;border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:22px 20px;text-align:center;direction:rtl;box-shadow:0 20px 60px rgba(0,0,0,.5)';
    c.appendChild(inner); box.appendChild(c); document.body.appendChild(box);
    try { if (box.showModal) box.showModal(); else box.setAttribute('open', ''); } catch (e) { box.setAttribute('open', ''); box.style.position = 'fixed'; box.style.zIndex = 2147483647; }
    return c;
  }
  function btn(t, f) { var b = document.createElement('button'); b.textContent = t; b.style.cssText = 'margin-top:14px;padding:10px 26px;border:0;border-radius:14px;background:#34d399;color:#000;font-weight:800;font-size:15px;cursor:pointer'; b.onclick = f; return b; }
  function txt(t) { var p = document.createElement('div'); p.textContent = t; p.style.cssText = 'font-size:17px;line-height:1.7;white-space:pre-wrap'; return p; }
  function close() { if (box) { try { box.close && box.close(); } catch (e) { } box.remove(); box = null; } }
  function show(c) {
    var w = document.createElement('div');
    if (c.kind === 'popup') { w.appendChild(txt(c.body || '')); w.appendChild(btn('تمام', close)); overlay(w); }
    else if (c.kind === 'ask') {
      w.appendChild(txt(c.body || '')); var ta = document.createElement('textarea'); ta.rows = 3; ta.placeholder = 'اكتب ردك…';
      ta.style.cssText = 'width:100%;margin-top:12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#111;color:#fff;padding:10px;font-size:15px;box-sizing:border-box'; w.appendChild(ta);
      w.appendChild(btn('إرسال', function () { var v = ta.value.trim(); if (!v) return; rpc('trainee_cmd_reply', { p_token: tok(), p_id: c.id, p_reply: v }); close(); })); overlay(w);
    } else if (c.kind === 'voice') {
      var a = new Audio(SB + '/storage/v1/object/public/messenger/' + c.media_path);
      var manual = function () { var x = document.createElement('div'); x.appendChild(txt('🎙️ رسالة صوتية من المدرب')); x.appendChild(btn('▶ شغّل', function () { a.play(); close(); })); overlay(x); };
      var p = a.play(); if (p && p.catch) p.catch(manual);
      if (c.body) { var y = document.createElement('div'); y.appendChild(txt(c.body)); y.appendChild(btn('تمام', close)); overlay(y); }
    } else if (c.kind === 'logout') { kicked(); }
  }
  var busy = false;
  function poll() {
    if (busy || !tok() || document.hidden) return; busy = true;
    rpc('trainee_cmds_pull', { p_token: tok() }).then(function (r) {
      busy = false; if (!r) return; if (r.invalid) return kicked();
      (r.cmds || []).forEach(function (c, i) { setTimeout(function () { show(c); }, i * 400); });
    }, function () { busy = false; });
  }
  function start() { if (!tok()) return; report(); poll(); setInterval(poll, 6000); setInterval(report, 600000); document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
