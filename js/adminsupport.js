/* =====================================================================
   ADMIN · Support
   Articles and FAQs for the student's Support button.
   Tables: support_articles (section, title, body, sort, published) and
           support_faqs (question, article_id, anchor, sort).
   adminpanel.html calls ThabitSupportAdmin.mount(el, {sb, esc}) when the
   Support page opens, and ThabitSupportAdmin.go('list'|'faq'|'new') from
   the sub-sidebar.

   How an article is written (same rules on the student side):
     ## heading        sub-heading
     (empty line)      new paragraph
     - item            bullet
     1. item           numbered item
     **text**          bold
   ===================================================================== */
(function () {
  const TPL = 'جملة افتتاحية قصيرة تلخّص المقال كله في سطر.\n\n## عنوان فرعي\n\nالفقرة الأولى.\n\nالفقرة التانية.\n\n## عنوان فرعي تاني\n\n- نقطة\n- نقطة';
  const S = { el: null, sb: null, esc: null, view: 'list', arts: [], faqs: [], edit: null, fedit: null, q: '', msg: '', busy: false, err: '' };

  const CSS = `
  .sp{max-width:820px;margin:0 auto}
  .sp-top{display:flex;gap:10px;align-items:center;margin:0 0 18px}
  .sp-top .in{flex:1;margin:0}
  .sp-add{height:42px;padding:0 18px;border-radius:21px;border:1px solid var(--ac);background:transparent;color:var(--ac);font-weight:700;cursor:pointer;white-space:nowrap}
  .sp-tabs{display:flex;gap:6px;margin:0 0 18px}
  .sp-tabs button{height:36px;padding:0 16px;border-radius:18px;border:1px solid var(--gbd);background:var(--gbg);font:700 13px Cairo,Inter,sans-serif;cursor:pointer}
  .sp-tabs button.on{background:var(--ink);color:var(--bg);border-color:transparent}
  .sp-sec{margin:26px 4px 10px;font:700 11px Inter,Cairo,sans-serif;letter-spacing:.08em;color:var(--ink2)}
  .sp-row{display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:10px 16px;margin:0 0 8px;border:1px solid var(--gbd);border-radius:16px;background:var(--gbg);text-align:start;cursor:pointer;font:600 15px Cairo,Inter,sans-serif}
  .sp-row:hover{border-color:var(--ac)}
  .sp-row span{flex:1;min-width:0}
  .sp-row small{display:block;margin-top:2px;font-weight:500;font-size:12px;color:var(--ink2)}
  .sp-off{padding:2px 9px;border-radius:999px;border:1px solid var(--gbd);font:700 11px Inter,Cairo,sans-serif;color:var(--ink2)}
  .sp-f label{display:block;margin:18px 4px 6px;font:700 12px Cairo,Inter,sans-serif;color:var(--ink2)}
  .sp-f .in{margin:0}
  .sp-f textarea.in{min-height:340px;line-height:1.9}
  .sp-guide{margin:10px 4px 0;padding:12px 14px;border-radius:14px;border:1px dashed var(--gbd);font-size:12px;line-height:2;color:var(--ink2)}
  .sp-guide code{padding:1px 6px;border-radius:6px;background:var(--gbg);font:600 12px ui-monospace,monospace;color:var(--ink)}
  .sp-acts{display:flex;gap:10px;flex-wrap:wrap;margin:22px 0 0}
  .sp-acts .btn{flex:1}
  .sp-del{background:transparent!important;color:#ef4444!important;border-color:#ef4444!important;flex:0 0 auto!important}
  .sp-msg{min-height:20px;margin:12px 4px 0;font-size:13px;color:var(--ink2)}
  .sp-pv{margin:26px 0 0;padding:26px 24px;border-radius:22px;border:1px solid var(--gbd);background:var(--gbg)}
  .sp-pvh{margin:0 0 4px;font:700 11px Inter,Cairo,sans-serif;letter-spacing:.08em;color:var(--ink2)}
  .sp-chk{display:flex;align-items:center;gap:8px;margin:18px 4px 0;font-weight:600;cursor:pointer}
  /* article look: same as the student's screen */
  .spa{line-height:2.05;font-size:15px}
  .spa h2{margin:0 0 20px;font:800 22px/1.5 Cairo,Inter,sans-serif}
  .spa h3{margin:34px 0 12px;font:800 17px/1.6 Cairo,Inter,sans-serif}
  .spa p{margin:0 0 16px}
  .spa .lead{font-size:16px;color:var(--ink2);margin-bottom:26px}
  .spa ul,.spa ol{margin:0 0 18px;padding-inline-start:22px}
  .spa li{margin:0 0 10px}
  `;

  /* ---------- article renderer (shared rules) ---------- */
  function fmt(body, title) {
    const e = S.esc, inl = t => e(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const blocks = String(body || '').replace(/\r/g, '').split(/\n\s*\n/);
    let h = title ? '<h2>' + e(title) + '</h2>' : '', first = true;
    blocks.forEach(b => {
      b = b.trim(); if (!b) return;
      const lines = b.split('\n');
      if (/^##\s+/.test(b)) { h += '<h3>' + inl(b.replace(/^##\s+/, '').split('\n')[0]) + '</h3>'; const rest = lines.slice(1).join('\n').trim(); if (rest) h += '<p>' + inl(rest) + '</p>'; first = false; return; }
      if (lines.every(l => /^\s*-\s+/.test(l))) { h += '<ul>' + lines.map(l => '<li>' + inl(l.replace(/^\s*-\s+/, '')) + '</li>').join('') + '</ul>'; first = false; return; }
      if (lines.every(l => /^\s*\d+[.)]\s+/.test(l))) { h += '<ol>' + lines.map(l => '<li>' + inl(l.replace(/^\s*\d+[.)]\s+/, '')) + '</li>').join('') + '</ol>'; first = false; return; }
      h += '<p' + (first ? ' class="lead"' : '') + '>' + inl(lines.join(' ')) + '</p>'; first = false;
    });
    return '<div class="spa" dir="auto">' + h + '</div>';
  }

  /* ---------- data ---------- */
  async function load() {
    S.err = '';
    try {
      S.arts = await (await S.sb('support_articles?select=*&order=sort.asc,created_at.asc')).json();
      S.faqs = await (await S.sb('support_faqs?select=*&order=sort.asc,created_at.asc')).json();
    } catch (e) { S.err = e.message; }
    paint();
  }
  const sections = () => [...new Set(S.arts.map(a => a.section))];
  const artTitle = id => (S.arts.find(a => a.id === id) || {}).title || '—';

  /* ---------- views ---------- */
  function listView() {
    const e = S.esc, q = S.q.trim();
    const hit = a => !q || (a.title + ' ' + a.section + ' ' + a.body).includes(q);
    let h = '';
    sections().forEach(sec => {
      const rows = S.arts.filter(a => a.section === sec && hit(a)); if (!rows.length) return;
      h += '<div class="sp-sec">' + e(sec) + '</div>' + rows.map(a => '<button type="button" class="sp-row" data-spe="' + a.id + '"><span dir="auto">' + e(a.title) + '<small>' + e(String(a.body).split('\n')[0].slice(0, 90)) + '</small></span>' + (a.published ? '' : '<i class="sp-off">مخفي</i>') + '</button>').join('');
    });
    return h || '<div class="pcard">مفيش مقالات' + (q ? ' بالكلمة دي' : '') + '.</div>';
  }
  function faqView() {
    const e = S.esc;
    return '<button type="button" class="sp-add" data-spfnew="1" style="margin:0 0 16px">+ سؤال شائع</button>' +
      (S.faqs.length ? S.faqs.map(f => '<button type="button" class="sp-row" data-spf="' + f.id + '"><span dir="auto">' + e(f.question) + '<small>' + e(artTitle(f.article_id)) + (f.anchor ? ' · ينزل على: ' + e(f.anchor) : '') + '</small></span></button>').join('') : '<div class="pcard">مفيش أسئلة لسه.</div>');
  }
  function editView() {
    const e = S.esc, a = S.edit;
    return '<div class="sp-f">' +
      '<label>القسم</label><input class="in" id="sp_sec" dir="auto" list="sp_secs" value="' + e(a.section) + '" placeholder="مثلاً: الاشتراكات والفلوس"><datalist id="sp_secs">' + sections().map(s => '<option value="' + e(s) + '">').join('') + '</datalist>' +
      '<label>العنوان (Subject)</label><input class="in" id="sp_ti" dir="auto" maxlength="120" value="' + e(a.title) + '" placeholder="عنوان قصير وواضح">' +
      '<label>المقال</label><textarea class="in" id="sp_bo" dir="auto">' + e(a.body) + '</textarea>' +
      '<div class="sp-guide">' +
      '<code>## عنوان</code> عنوان فرعي &nbsp;·&nbsp; <b>سطر فاضي</b> = فقرة جديدة &nbsp;·&nbsp; <code>- نقطة</code> &nbsp;·&nbsp; <code>1. ترقيم</code> &nbsp;·&nbsp; <code>**كلمة**</code> عريض<br>' +
      'أول فقرة بتظهر كملخّص للمقال. خلّي كل فقرة فكرة واحدة، وكل عنوان فرعي جزء لوحده.</div>' +
      '<label>الترتيب</label><input class="in" id="sp_so" type="number" value="' + (+a.sort || 0) + '" style="max-width:140px">' +
      '<label class="sp-chk"><input type="checkbox" id="sp_pub"' + (a.published !== false ? ' checked' : '') + '> ظاهر للطلبة</label>' +
      '<div class="sp-acts"><button type="button" class="btn ac" data-spsave="1">' + (a.id ? 'احفظ' : 'أضف المقال') + '</button><button type="button" class="btn ghost" data-spback="1">رجوع</button>' + (a.id ? '<button type="button" class="btn sp-del" data-spdel="1">احذف</button>' : '') + '</div>' +
      '<p class="sp-msg" id="sp_msg">' + e(S.msg) + '</p>' +
      '<div class="sp-pv"><p class="sp-pvh">شكله عند الطالب</p><div id="sp_pv">' + fmt(a.body, a.title) + '</div></div></div>';
  }
  function faqEdit() {
    const e = S.esc, f = S.fedit;
    return '<div class="sp-f">' +
      '<label>السؤال (زي ما الطالب بيسأله)</label><input class="in" id="spf_q" dir="auto" maxlength="80" value="' + e(f.question) + '" placeholder="مثلاً: أقدر أسترد فلوسي؟">' +
      '<label>يفتح أنهي مقال</label><select class="in" id="spf_a">' + S.arts.map(a => '<option value="' + a.id + '"' + (a.id === f.article_id ? ' selected' : '') + '>' + e(a.section + ' · ' + a.title) + '</option>').join('') + '</select>' +
      '<label>ينزل على أنهي حتة</label><input class="in" id="spf_an" dir="auto" value="' + e(f.anchor || '') + '" placeholder="كلمة أو جملة مكتوبة في المقال بالظبط">' +
      '<div class="sp-guide">الطالب لما يدوس على السؤال، المقال بيتفتح وينزل على أول فقرة فيها الكلام ده ويعلّم عليها.</div>' +
      '<label>الترتيب</label><input class="in" id="spf_so" type="number" value="' + (+f.sort || 0) + '" style="max-width:140px">' +
      '<div class="sp-acts"><button type="button" class="btn ac" data-spfsave="1">احفظ</button><button type="button" class="btn ghost" data-spback="1">رجوع</button>' + (f.id ? '<button type="button" class="btn sp-del" data-spfdel="1">احذف</button>' : '') + '</div>' +
      '<p class="sp-msg" id="sp_msg">' + e(S.msg) + '</p></div>';
  }
  function paint() {
    if (!S.el) return;
    if (S.err) { S.el.innerHTML = '<div class="sp"><div class="pcard">❌ ' + S.esc(S.err) + '<br><button type="button" class="tksm" data-spretry="1">جرّب تاني</button></div></div>'; return; }
    const tabs = '<div class="sp-tabs"><button type="button" data-spt="list" class="' + (S.view === 'list' ? 'on' : '') + '">المقالات · ' + S.arts.length + '</button><button type="button" data-spt="faq" class="' + (S.view === 'faq' ? 'on' : '') + '">الأسئلة الشائعة · ' + S.faqs.length + '</button></div>';
    let h = '';
    if (S.view === 'edit') h = editView();
    else if (S.view === 'fedit') h = faqEdit();
    else if (S.view === 'faq') h = tabs + faqView();
    else h = '<div class="sp-top"><input class="in" id="sp_q" dir="auto" placeholder="دوّر في المقالات" value="' + S.esc(S.q) + '"><button type="button" class="sp-add" data-spnew="1">+ Add an article</button></div>' + tabs + listView();
    S.el.innerHTML = '<div class="sp" dir="rtl">' + h + '</div>';
    if (S.view === 'list' && document.activeElement !== S.el.querySelector('#sp_q') && S._focusQ) { const i = S.el.querySelector('#sp_q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  const say = m => { S.msg = m; const n = S.el && S.el.querySelector('#sp_msg'); if (n) n.textContent = m; };

  function go(v) {
    S.msg = '';
    if (v === 'new') { S.edit = { id: null, section: sections()[0] || '', title: '', body: TPL, sort: S.arts.length + 1, published: true }; S.view = 'edit'; }
    else if (v === 'fnew') { S.fedit = { id: null, question: '', article_id: (S.arts[0] || {}).id, anchor: '', sort: S.faqs.length + 1 }; S.view = 'fedit'; }
    else S.view = v;
    paint(); const sc = S.el && S.el.closest('#lbody'); if (sc) sc.scrollTop = 0;
  }

  async function saveArt() {
    if (S.busy) return; const g = id => S.el.querySelector(id);
    const row = { section: g('#sp_sec').value.trim() || 'عام', title: g('#sp_ti').value.trim(), body: g('#sp_bo').value.replace(/\r/g, '').trim(), sort: +g('#sp_so').value || 0, published: g('#sp_pub').checked, updated_at: new Date().toISOString() };
    if (!row.title) return say('اكتب العنوان.'); if (!row.body) return say('اكتب المقال.');
    S.busy = true; say('بيتحفظ…');
    try {
      if (S.edit.id) await S.sb('support_articles?id=eq.' + S.edit.id, { method: 'PATCH', body: JSON.stringify(row), headers: { Prefer: 'return=minimal' } });
      else await S.sb('support_articles', { method: 'POST', body: JSON.stringify(row), headers: { Prefer: 'return=minimal' } });
      S.busy = false; S.view = 'list'; await load();
    } catch (e) { S.busy = false; say('❌ ' + e.message); }
  }
  async function delArt() {
    if (S.busy || !confirm('تحذف المقال ده؟ الأسئلة اللي بتفتحه هتتمسح معاه.')) return;
    S.busy = true; try { await S.sb('support_articles?id=eq.' + S.edit.id, { method: 'DELETE' }); S.busy = false; S.view = 'list'; await load(); } catch (e) { S.busy = false; say('❌ ' + e.message); }
  }
  async function saveFaq() {
    if (S.busy) return; const g = id => S.el.querySelector(id);
    const row = { question: g('#spf_q').value.trim(), article_id: g('#spf_a').value || null, anchor: g('#spf_an').value.trim() || null, sort: +g('#spf_so').value || 0 };
    if (!row.question) return say('اكتب السؤال.');
    const a = S.arts.find(x => x.id === row.article_id);
    if (row.anchor && a && !a.body.includes(row.anchor)) return say('الكلام ده مش موجود في المقال بالظبط. انسخه من المقال.');
    S.busy = true; say('بيتحفظ…');
    try {
      if (S.fedit.id) await S.sb('support_faqs?id=eq.' + S.fedit.id, { method: 'PATCH', body: JSON.stringify(row), headers: { Prefer: 'return=minimal' } });
      else await S.sb('support_faqs', { method: 'POST', body: JSON.stringify(row), headers: { Prefer: 'return=minimal' } });
      S.busy = false; S.view = 'faq'; await load();
    } catch (e) { S.busy = false; say('❌ ' + e.message); }
  }
  async function delFaq() {
    if (S.busy || !confirm('تحذف السؤال ده؟')) return;
    S.busy = true; try { await S.sb('support_faqs?id=eq.' + S.fedit.id, { method: 'DELETE' }); S.busy = false; S.view = 'faq'; await load(); } catch (e) { S.busy = false; say('❌ ' + e.message); }
  }

  function onClick(e) {
    const t = e.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (d.spt) return go(d.spt);
    if (d.spnew) return go('new');
    if (d.spfnew) return go('fnew');
    if (d.spretry) return load();
    if (d.spback) return go(S.view === 'fedit' ? 'faq' : 'list');
    if (d.spe) { S.edit = Object.assign({}, S.arts.find(a => a.id === d.spe)); S.msg = ''; S.view = 'edit'; return paint(); }
    if (d.spf) { S.fedit = Object.assign({}, S.faqs.find(f => f.id === d.spf)); S.msg = ''; S.view = 'fedit'; return paint(); }
    if (d.spsave) return saveArt();
    if (d.spdel) return delArt();
    if (d.spfsave) return saveFaq();
    if (d.spfdel) return delFaq();
  }
  function onInput(e) {
    if (e.target.id === 'sp_q') { S.q = e.target.value; S._focusQ = true; paint(); S._focusQ = false; return; }
    if (S.view === 'edit' && (e.target.id === 'sp_bo' || e.target.id === 'sp_ti')) {
      S.edit.body = S.el.querySelector('#sp_bo').value; S.edit.title = S.el.querySelector('#sp_ti').value;
      const pv = S.el.querySelector('#sp_pv'); if (pv) pv.innerHTML = fmt(S.edit.body, S.edit.title);
    }
  }

  window.ThabitSupportAdmin = {
    mount(el, o) {
      if (!document.getElementById('spAdmCss')) { const s = document.createElement('style'); s.id = 'spAdmCss'; s.textContent = CSS; document.head.appendChild(s); }
      S.el = el; S.sb = o.sb; S.esc = o.esc; S.view = o.view || 'list'; S.msg = '';
      el.addEventListener('click', onClick); el.addEventListener('input', onInput);
      el.innerHTML = '<div class="pcard">جاري التحميل…</div>';
      load().then(() => { if (o.view && o.view !== 'list') go(o.view); });
    },
    go(v) { if (S.el && S.el.isConnected) go(v); },
    get view() { return S.view; },
    back() { if (S.view === 'edit') { go('list'); return true; } if (S.view === 'fedit') { go('faq'); return true; } return false; }
  };
})();
