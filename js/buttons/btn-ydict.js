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
    const L = window.ThabitLists, S = L ? L.screen(ctx, ['qol']) : null;
    function render(b) {
      if (S) S.render(b); else ctx.ucPage(b, 'ydictMsg');
      /* دندنة: جمل اليوم (جزء منفصل عن الكلمات والـQOL) */
      try {
        const A = (typeof thDetectLang === 'function' ? thDetectLang() : 'ar') === 'ar', c = document.createElement('button');
        c.type = 'button'; c.textContent = A ? '🎵 دندنة · جمل اليوم' : "🎵 Dandana · today's sentences";
        c.style.cssText = 'display:block;width:calc(100% - 24px);margin:10px 12px;padding:12px;border:0;border-radius:14px;background:rgba(52,211,153,.18);color:inherit;font:700 14px Cairo,Inter,sans-serif;cursor:pointer';
        c.onclick = () => { if (window.thDandanaOpen) window.thDandanaOpen(); };
        c.style.flex = 'none';
        b.style.display = 'flex'; b.style.flexDirection = 'column';
        const w = b.querySelector('.vsw'); if (w) { w.style.flex = '1 1 0'; w.style.minHeight = '0'; w.style.height = 'auto'; }
        b.insertBefore(c, b.firstChild);
      } catch (e) { }
    }

    return { id: 'ydict', render: render, stop: S ? S.stop : undefined, full: function () { return !!S; } };
  };
})();
