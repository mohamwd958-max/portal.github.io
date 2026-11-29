/* =====================================================================
   SIDEBAR BUTTON: support  (الدعم / Support)
   الملف ده هو الزرار كله: الأيقونة + الاسم (EN/AR) + الشاشة بتاعته.

   الشاشة:
   - عنوان + search bar صغير. الأسئلة الشائعة بتتكتب جوّه كأنها بتتكتب قدّامه، ولو داس عليها بتفتح المقال
     وتنزل على الحتة اللي فيها الإجابة وتعلّم عليها.
   - تحتها الأسئلة الشائعة، وبعدها المقالات متقسّمة أقسام.
   - البيانات من Supabase: support_articles و support_faqs (الأدمن بيعدّلها من صفحة Support في الأدمن بانل).
   - البحث دلوقتي بالكلمات؛ بعدين هيتوصّل بالـ AI.

   طريقة كتابة المقال (نفس قواعد الأدمن):
     ## عنوان  -> عنوان فرعي   |  سطر فاضي -> فقرة جديدة  |  - نقطة  |  1. ترقيم  |  **عريض**
   ===================================================================== */
(function () {
  window.ThabitBtn = window.ThabitBtn || {};
  window.ThabitBtn.support = function (ctx) {
    /* ---- identity: icon + names ---- */
    const ICON = '<path d="M4 14v-2.5a8 8 0 0 1 16 0V14"/><rect x="2.8" y="13" width="3.6" height="5.6" rx="1.4"/><rect x="17.6" y="13" width="3.6" height="5.6" rx="1.4"/><path d="M19.4 18.6c0 1.9-1.7 3-4.2 3H13"/>';
    ctx.IC.support = ICON;
    ctx.STR.en.i_support = 'Support'; ctx.STR.ar.i_support = 'الدعم';
    const button = '<button type="button" class="sdi st sup lbl" data-k="support"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON + '</svg><span data-t="i_support"></span></button>';

    /* ---- data ---- */
    const SB = 'https://vkfexceitwjmxncwceqb.supabase.co';
    const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI';
    const get = p => fetch(SB + '/rest/v1/' + p, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    let DATA = null;   /* {arts, faqs}; loaded once per app session */
    const load = () => DATA ? Promise.resolve(DATA) : Promise.all([
      get('support_articles?select=id,section,title,body,sort&published=eq.true&order=sort.asc,created_at.asc'),
      get('support_faqs?select=id,question,article_id,anchor,sort&order=sort.asc,created_at.asc')
    ]).then(([arts, faqs]) => (DATA = { arts, faqs }));

    const TX = {
      ar: { h: 'إزاي نقدر نساعدك؟', sub: 'كل السياسات والإجابات اللي محتاجها عن البرنامج، في مكان واحد.', ph: 'اكتب سؤالك…', faq: 'الأسئلة الشائعة', all: 'كل المقالات', back: 'رجوع', none: 'ملقيناش حاجة بالكلام ده. جرّب كلمة تانية.', res: 'النتايج', load: 'جاري التحميل…', fail: 'مقدرناش نحمّل الدعم دلوقتي. ', retry: 'جرّب تاني', n: n => n + (n > 10 ? ' مقال' : n > 2 ? ' مقالات' : n === 2 ? ' مقالين' : ' مقال') },
      en: { h: 'How can we help?', sub: 'All the policies and answers you need about the program, in one place.', ph: 'Type your question…', faq: 'Frequently asked', all: 'All articles', back: 'Back', none: 'Nothing matched. Try another word.', res: 'Results', load: 'Loading…', fail: 'Could not load support right now. ', retry: 'Try again', n: n => n + (n === 1 ? ' article' : ' articles') }
    };
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const norm = t => String(t || '').toLowerCase().replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

    const CSS = `
    .sp-w{max-width:720px;margin:0 auto;padding:28px 18px 80px;box-sizing:border-box;font-family:Cairo,Inter,system-ui,sans-serif}
    .sp-hd{text-align:center;margin:10px 0 26px}
    .sp-hd h2{margin:0 0 10px;font:800 26px/1.4 Cairo,Inter,sans-serif}
    .sp-hd p{margin:0;opacity:.68;line-height:1.9;font-size:14px}
    .sp-sb{position:relative;display:flex;align-items:center;gap:10px;height:52px;padding:0 18px;margin:0 auto 34px;max-width:560px;border-radius:26px;border:1px solid var(--line,rgba(127,127,127,.25));background:var(--glass,rgba(127,127,127,.08))}
    .sp-sb svg{width:18px;height:18px;flex:none;opacity:.55;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round}
    .sp-sb input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:inherit;font:600 15px Cairo,Inter,sans-serif}
    .sp-phq{position:absolute;inset:0 18px 0 46px;display:flex;align-items:center;font:600 15px Cairo,Inter,sans-serif;opacity:.5;cursor:pointer;white-space:nowrap;overflow:hidden}
    .sp-sb[dir="rtl"] .sp-phq{inset:0 46px 0 18px}
    .sp-phq::after{content:"";width:2px;height:18px;margin-inline-start:2px;background:currentColor;animation:spBl 1s steps(1) infinite}
    @keyframes spBl{50%{opacity:0}}
    .sp-x[hidden]{display:none}.sp-x{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;opacity:.6}
    .sp-t{margin:0 4px 14px;font:800 12px Inter,Cairo,sans-serif;letter-spacing:.06em;opacity:.55}
    .sp-fq{display:flex;flex-direction:column;gap:10px;margin:0 0 40px}
    .sp-fq button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:52px;padding:12px 18px;border-radius:16px;border:1px solid var(--line,rgba(127,127,127,.22));background:transparent;color:inherit;font:600 15px/1.6 Cairo,Inter,sans-serif;text-align:start;cursor:pointer}
    .sp-fq button:hover,.sp-ar:hover{border-color:#22c55e}
    .sp-fq i{font-style:normal;opacity:.4}
    .sp-sec{margin:0 0 34px}
    .sp-sec h3{display:flex;justify-content:space-between;align-items:baseline;margin:0 4px 12px;font:800 16px Cairo,Inter,sans-serif}
    .sp-sec h3 small{font:600 12px Cairo,Inter,sans-serif;opacity:.5}
    .sp-ar{display:block;width:100%;padding:16px 18px;margin:0 0 10px;border-radius:18px;border:1px solid var(--line,rgba(127,127,127,.22));background:var(--glass,rgba(127,127,127,.06));color:inherit;text-align:start;cursor:pointer}
    .sp-ar b{display:block;font:700 15px/1.6 Cairo,Inter,sans-serif}
    .sp-ar span{display:block;margin-top:6px;font-size:13px;line-height:1.8;opacity:.62}
    .sp-msg{text-align:center;padding:40px 10px;opacity:.65;line-height:2}
    .sp-msg button{margin-top:10px;height:38px;padding:0 18px;border-radius:19px;border:1px solid currentColor;background:transparent;color:inherit;font:700 13px Cairo,Inter,sans-serif;cursor:pointer}
    .sp-bk{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px;margin:0 0 26px;border-radius:19px;border:1px solid var(--line,rgba(127,127,127,.25));background:transparent;color:inherit;font:700 13px Cairo,Inter,sans-serif;cursor:pointer}
    .sp-bk svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    [dir="rtl"] .sp-bk svg{transform:scaleX(-1)}
    .sp-cat{margin:0 0 8px;font:700 12px Cairo,Inter,sans-serif;color:#22c55e}
    .spa{line-height:2.05;font-size:15.5px}
    .spa h2{margin:0 0 22px;font:800 25px/1.5 Cairo,Inter,sans-serif}
    .spa h3{margin:40px 0 14px;font:800 18px/1.6 Cairo,Inter,sans-serif}
    .spa p{margin:0 0 18px}
    .spa .lead{font-size:16.5px;opacity:.75;margin-bottom:30px;padding-bottom:26px;border-bottom:1px solid var(--line,rgba(127,127,127,.2))}
    .spa ul,.spa ol{margin:0 0 20px;padding-inline-start:24px}
    .spa li{margin:0 0 12px}
    .spa .sp-hit{border-radius:10px;animation:spHit 3.2s ease-out}
    @keyframes spHit{0%,35%{background:rgba(34,197,94,.22);box-shadow:0 0 0 8px rgba(34,197,94,.22)}100%{background:transparent;box-shadow:0 0 0 8px transparent}}
    .sp-more{margin:46px 0 0;padding-top:26px;border-top:1px solid var(--line,rgba(127,127,127,.2))}
    `;
    const SV = {
      s: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
      x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
      b: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
    };

    /* ---- article body -> html; every block gets data-b so a FAQ can scroll to it ---- */
    function fmt(a) {
      const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      let h = '<h2>' + esc(a.title) + '</h2>', first = true;
      String(a.body || '').replace(/\r/g, '').split(/\n\s*\n/).forEach(b => {
        b = b.trim(); if (!b) return; const lines = b.split('\n');
        if (/^##\s+/.test(b)) { h += '<h3 data-b>' + inl(lines[0].replace(/^##\s+/, '')) + '</h3>'; const r = lines.slice(1).join(' ').trim(); if (r) h += '<p data-b>' + inl(r) + '</p>'; first = false; return; }
        if (lines.every(l => /^\s*-\s+/.test(l))) { h += '<ul>' + lines.map(l => '<li data-b>' + inl(l.replace(/^\s*-\s+/, '')) + '</li>').join('') + '</ul>'; first = false; return; }
        if (lines.every(l => /^\s*\d+[.)]\s+/.test(l))) { h += '<ol>' + lines.map(l => '<li data-b>' + inl(l.replace(/^\s*\d+[.)]\s+/, '')) + '</li>').join('') + '</ol>'; first = false; return; }
        h += '<p data-b' + (first ? ' class="lead"' : '') + '>' + inl(lines.join(' ')) + '</p>'; first = false;
      });
      return '<div class="spa" dir="auto">' + h + '</div>';
    }
    const lead = a => String(a.body || '').split(/\n\s*\n/)[0].replace(/\*\*/g, '').trim();

    /* ---- the screen ---- */
    function render(b) {
      const L = ctx.lang(), T = TX[L] || TX.ar, ar = L !== 'en', dir = ar ? 'rtl' : 'ltr';
      if (!ctx.R.getElementById('thSupCss')) { const st = document.createElement('style'); st.id = 'thSupCss'; st.textContent = CSS; ctx.R.appendChild(st); }
      b.classList.remove('full');
      let q = '', typer = null, phKey = null;
      const alive = () => b.isConnected && ctx.lang() === L;
      const top = () => { try { b.scrollTop = 0; (b.closest('[class*="scroll"]') || b).scrollTop = 0; window.scrollTo(0, 0); } catch (e) { } };
      const stopType = () => { clearTimeout(typer); typer = null; };

      function home(keep) {
        stopType();
        const D = DATA, secs = [...new Set(D.arts.map(a => a.section))];
        b.innerHTML = '<div class="sp-w" dir="' + dir + '">' +
          '<div class="sp-hd"><h2>' + T.h + '</h2><p>' + T.sub + '</p></div>' +
          '<label class="sp-sb" dir="' + dir + '">' + SV.s + '<input id="spQ" type="search" autocomplete="off" dir="auto" value="' + esc(q) + '" aria-label="' + T.ph + '"><span class="sp-phq" id="spPh"></span><button type="button" class="sp-x" id="spX" hidden aria-label="clear">' + SV.x + '</button></label>' +
          '<div id="spBody"></div></div>';
        const inp = b.querySelector('#spQ');
        inp.addEventListener('input', () => { q = inp.value; body(); });
        b.querySelector('#spX').onclick = () => { q = ''; inp.value = ''; body(); inp.focus(); };
        b.querySelector('#spPh').onclick = () => { const f = D.faqs.find(x => x.id === phKey); if (f) openFaq(f); else inp.focus(); };
        body(); if (keep) { inp.focus(); }
      }

      /* placeholder: FAQs typed fast, held two seconds, erased */
      function typeLoop() {
        stopType(); const ph = b.querySelector('#spPh'); if (!ph || !DATA.faqs.length) return;
        let i = 0;
        const next = () => {
          if (!alive() || !b.querySelector('#spPh')) return stopType();
          const f = DATA.faqs[i++ % DATA.faqs.length], s = f.question; phKey = f.id; let n = 0;
          const add = () => { if (!alive()) return; ph.textContent = s.slice(0, ++n); typer = setTimeout(n < s.length ? add : () => { typer = setTimeout(del, 2000); }, 38); };
          const del = () => { if (!alive()) return; ph.textContent = s.slice(0, --n); typer = setTimeout(n > 0 ? del : next, 14); };
          add();
        };
        next();
      }

      function body() {
        const D = DATA, box = b.querySelector('#spBody'), ph = b.querySelector('#spPh'), x = b.querySelector('#spX');
        x.hidden = !q; ph.style.display = q ? 'none' : '';
        if (!q) {
          const secs = [...new Set(D.arts.map(a => a.section))];
          box.innerHTML = (D.faqs.length ? '<p class="sp-t">' + T.faq + '</p><div class="sp-fq">' + D.faqs.slice(0, 6).map(f => '<button type="button" data-f="' + f.id + '" dir="auto"><span>' + esc(f.question) + '</span><i>' + (ar ? '‹' : '›') + '</i></button>').join('') + '</div>' : '') +
            secs.map(s => { const l = D.arts.filter(a => a.section === s); return '<div class="sp-sec"><h3><span>' + esc(s) + '</span><small>' + T.n(l.length) + '</small></h3>' + l.map(a => '<button type="button" class="sp-ar" data-a="' + a.id + '" dir="auto"><b>' + esc(a.title) + '</b><span>' + esc(lead(a)) + '</span></button>').join('') + '</div>'; }).join('');
          if (!typer) typeLoop();
          return;
        }
        stopType();
        const words = norm(q).split(/\s+/).filter(w => w.length > 1);
        const score = t => { const n = norm(t); return words.reduce((s, w) => s + (n.includes(w) ? 1 : 0), 0); };
        const fq = D.faqs.map(f => [f, score(f.question) * 2]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
        const ar2 = D.arts.map(a => [a, score(a.title) * 3 + score(a.section) + score(a.body)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
        box.innerHTML = (!fq.length && !ar2.length) ? '<div class="sp-msg">' + T.none + '</div>' :
          (fq.length ? '<p class="sp-t">' + T.faq + '</p><div class="sp-fq">' + fq.map(x => '<button type="button" data-f="' + x[0].id + '" dir="auto"><span>' + esc(x[0].question) + '</span><i>' + (ar ? '‹' : '›') + '</i></button>').join('') + '</div>' : '') +
          (ar2.length ? '<p class="sp-t">' + T.res + '</p>' + ar2.map(x => '<button type="button" class="sp-ar" data-a="' + x[0].id + '" dir="auto"><b>' + esc(x[0].title) + '</b><span>' + esc(lead(x[0])) + '</span></button>').join('') : '');
      }

      function article(id, anchor) {
        stopType();
        const a = DATA.arts.find(x => x.id === id); if (!a) return home();
        const more = DATA.arts.filter(x => x.section === a.section && x.id !== a.id);
        b.innerHTML = '<div class="sp-w" dir="' + dir + '"><button type="button" class="sp-bk" id="spBk">' + SV.b + T.back + '</button>' +
          '<p class="sp-cat">' + esc(a.section) + '</p>' + fmt(a) +
          (more.length ? '<div class="sp-more"><p class="sp-t">' + esc(a.section) + '</p>' + more.map(m => '<button type="button" class="sp-ar" data-a="' + m.id + '" dir="auto"><b>' + esc(m.title) + '</b><span>' + esc(lead(m)) + '</span></button>').join('') + '</div>' : '') + '</div>';
        b.querySelector('#spBk').onclick = () => home();
        top();
        if (anchor) {
          const n = norm(anchor), el = [...b.querySelectorAll('[data-b]')].find(e => norm(e.textContent).includes(n));
          if (el) setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('sp-hit'); }, 260);
        }
      }
      const openFaq = f => article(f.article_id, f.anchor);

      b.onclick = e => {
        const f = e.target.closest('[data-f]'); if (f) { const x = DATA.faqs.find(z => z.id === f.dataset.f); if (x) openFaq(x); return; }
        const a = e.target.closest('[data-a]'); if (a) { article(a.dataset.a); return; }
        if (e.target.closest('[data-retry]')) start();
      };
      function start() {
        b.innerHTML = '<div class="sp-w" dir="' + dir + '"><div class="sp-msg">' + T.load + '</div></div>';
        load().then(() => { if (alive()) home(); }).catch(e => { if (alive()) b.innerHTML = '<div class="sp-w" dir="' + dir + '"><div class="sp-msg">' + T.fail + esc(e.message) + '<br><button type="button" data-retry="1">' + T.retry + '</button></div></div>'; });
      }
      start();
    }

    return { id: 'support', button: button, render: render };
  };
})();
