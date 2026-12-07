/* Pull-to-refresh for the admin panel's open page (like Facebook): pull down from the top of the page you are on;
   it refreshes THAT page only (never goes back to the main page). Does nothing while the sidebar is open. */
(function () {
  var css = document.createElement('style');
  css.textContent = '#ptr{position:absolute;left:50%;top:0;z-index:70;width:38px;height:38px;margin-left:-19px;border-radius:50%;background:#1b1f2b;border:1px solid rgba(255,255,255,.18);box-shadow:0 6px 18px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;transform:translateY(-50px);opacity:0;pointer-events:none;color:#34d399}' +
    '#ptr svg{width:20px;height:20px;transition:transform .15s}#ptr.spin svg{animation:ptrs .8s linear infinite}@keyframes ptrs{to{transform:rotate(360deg)}}' +
    '#ptrsk{position:absolute;inset:0;z-index:65;background:var(--bg,#111);padding:16px 14px;display:flex;flex-direction:column;gap:14px;overflow:hidden}' +
    '#ptrsk i{display:block;height:64px;border-radius:16px;background:linear-gradient(90deg,rgba(255,255,255,.06) 25%,rgba(255,255,255,.14) 50%,rgba(255,255,255,.06) 75%);background-size:200% 100%;animation:ptrk 1.1s linear infinite}#ptrsk i:nth-child(odd){height:96px}@keyframes ptrk{to{background-position:-200% 0}}';
  document.head.appendChild(css);

  function reload(p) {
    var T = function (n) { return typeof window[n] === 'function' ? window[n] : null; };
    try {
      if (p === 'cal' && T('acLoad')) return acLoad();
      if (p === 'dash') return Promise.all([T('statInit') && statInit(), T('dwInit') && dwInit()]);
      if ((p === 'task') && T('tkLoad')) return tkLoad();
      if (p === 'ds') { if (T('dsBusy') && dsBusy()) return 'busy'; return T('tkLoad') && tkLoad(); }
      if (p === 'lib' && T('lbLoad')) return lbLoad();
      if (p === 'wavs' && T('wsInit')) return wsInit();
      if (p === 'tt' && T('ttInit')) return ttInit();
      if (p === 'phr' && T('phLoad')) return phLoad(true);
      if (p === 'mo' && T('moLoad')) return moLoad();
      if (p === 'dlog' && window.ThabitDevLog) return ThabitDevLog.mount();
      if (p === 'msg') return null;
      if (T('openPage')) { openPage(p); return true; }
    } catch (e) { }
    return null;
  }

  function init() {
    var L = document.getElementById('layer'), B = document.getElementById('lbody'); if (!L || !B) return;
    var ind = document.createElement('div'); ind.id = 'ptr'; ind.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v10M7 11l5 5 5-5"/></svg>'; L.appendChild(ind);
    var y0 = null, dy = 0, busy = false, TH = 78;
    function ok(t) { return !(t.closest && t.closest('input,textarea,select,audio,[contenteditable],#thMfaGate')) && !document.querySelector('.ov.on,#swrv'); }
    B.addEventListener('touchstart', function (e) {
      if (busy || !L.classList.contains('on') || L.classList.contains('mg') || e.touches.length !== 1) { y0 = null; return; }
      var s = document.getElementById('side'); if (s && s.classList.contains('on')) { y0 = null; return; }
      y0 = B.scrollTop <= 0 && ok(e.target) ? e.touches[0].clientY : null; dy = 0;
    }, { passive: true });
    B.addEventListener('touchmove', function (e) {
      if (y0 == null || busy) return; dy = e.touches[0].clientY - y0;
      if (dy <= 0 || B.scrollTop > 0) { ind.style.opacity = 0; return; }
      if (e.cancelable) e.preventDefault();
      var m = Math.min(dy * .5, 110); ind.style.transition = 'none'; ind.style.opacity = Math.min(1, dy / 50); ind.style.transform = 'translateY(' + (m - 6) + 'px)';
      ind.firstChild.style.transform = 'rotate(' + (dy > TH * 2 ? 180 : 0) + 'deg)';
    }, { passive: false });
    function end() {
      if (y0 == null) return; var go = dy * .5 >= TH * .5 && !busy; y0 = null;
      ind.style.transition = 'transform .2s,opacity .2s';
      if (!go) { ind.style.opacity = 0; ind.style.transform = 'translateY(-50px)'; return; }
      busy = true; ind.classList.add('spin'); ind.style.transform = 'translateY(56px)'; ind.style.opacity = 1;
      var p = (typeof page !== "undefined" ? page : null), sk = document.createElement('div'); sk.id = 'ptrsk'; sk.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
      var top = B.offsetTop; sk.style.top = top + 'px'; L.appendChild(sk);
      var t0 = Date.now(), r = reload(p);
      Promise.resolve(r).catch(function () { }).then(function (x) {
        var wait = Math.max(0, 700 - (Date.now() - t0));
        setTimeout(function () { sk.remove(); ind.classList.remove('spin'); ind.style.opacity = 0; ind.style.transform = 'translateY(-50px)'; busy = false; }, x === 'busy' || x == null ? 150 : wait);
      });
    }
    B.addEventListener('touchend', end, { passive: true }); B.addEventListener('touchcancel', end, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
