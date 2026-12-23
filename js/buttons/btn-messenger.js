/* =====================================================================
   SIDEBAR BUTTON: messenger   (الملف ده فيه كل حاجة بتاعة المرسال، ومفيش messenger.html ولا js/messenger.js)
   1) الزرار: الأيقونة + الاسم (EN/AR) + الـbadge.
   2) الشاشة: الشات كله (قايمة المحادثات + المحادثة + الاتصال بالـdatabase) متخزن هنا جوه runMessengerPage().
      index.html بيعمل iframe من srcdoc() وبيشغّل الشات جواه (معزول عن باقي البوابة).
   لو عايز تعدّل في المرسال ابعت الملف ده بس.
   بيتحمّل من index.html:  <script src="js/buttons/btn-messenger.js"></script>
   ===================================================================== */
(function () {
  window.ThabitBtn = window.ThabitBtn || {};

  /* ================= (1) THE BUTTON ================= */
  window.ThabitBtn.messenger = function (ctx) {
    /* ---- identity: icon + names ---- */
    const ICON = '<path d="M21.4 3.3 2.9 10.4c-.9.3-.9 1.5 0 1.8l4.6 1.6 1.8 5.5c.3.9 1.4 1 1.9.3l2.4-2.6 4.6 3.4c.7.5 1.6.1 1.8-.7L22.9 4.8c.2-1-.7-1.9-1.5-1.5z"/><path d="M7.6 13.8 17.4 7"/>';
    ctx.IC.messenger = ICON;
    ctx.STR.en.i_messenger = 'Messenger'; ctx.STR.ar.i_messenger = 'المرسال';
    const button = '<button type="button" class="sdi st" data-k="messenger" data-title="i_messenger"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON + '</svg><i class="bdg" id="msgBdg"></i></button>';

    /* ---- the screen ---- */
    function render(b) { /* الصفحة بتتفتح كـ iframe دائم من index.html (srcdoc) */ }

    /* the page that used to be messenger.html: built here and handed to index.html as an iframe srcdoc.
       opts.badge = hidden helper copy that only reports the unread number; opts.hash = the portal's #vt=... (trainer view) */
    function srcdoc(opts) {
      opts = opts || {};
      const flags = 'window.__thBadge=' + (opts.badge ? 'true' : 'false') + ';window.__thHash=' + JSON.stringify(String(opts.hash || '')) + ';' + (opts.admin ? 'window.__thAdmin=window.parent.thAdmMsg;' : '');
      const code = '(' + runMessengerPage.toString().replace(/<\/script/gi, '<\\/script') + ')();';
      return '<!DOCTYPE html><html lang="en" dir="ltr" id="htmlRoot"><head><meta charset="UTF-8">' +
        '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"><title>Thabit - Messenger</title>' +
        '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">' +
        '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">' +
        '<style>.ittoast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483600;padding:8px 16px;border-radius:999px;background:#0f172a;color:#fff;font:700 .8rem Cairo,Inter,sans-serif}</style>' +
        '</head><body id="bodyRoot"><script>' + flags + '<\/script><script>' + code + '<\/script></body></html>';
    }

    /* page: just a marker that this button opens a persistent page (iframe); srcdoc builds its content */
    return { id: 'messenger', button: button, page: 'inline', srcdoc: srcdoc, render: render };
  };

  /* ================= (2) THE MESSENGER SCREEN =================
     The old js/messenger.js, moved here unchanged (only the two lines that read ?badge and #vt now also accept
     window.__thBadge / window.__thHash, because an srcdoc iframe has no URL of its own).
     It is a plain function so index.html can copy its code into the iframe. Do NOT use variables from outside it. */
  function runMessengerPage() {
const SB = "https://vkfexceitwjmxncwceqb.supabase.co";
const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI";
const TOKEN_KEY = 'thabit_trainee_token';
const BADGE_ONLY = !!window.__thBadge || new URLSearchParams(location.search).has('badge');   /* hidden helper copy used by the portal only to show the unread number */
let lang = 'en'; try { lang = localStorage.getItem('thabit_lang') || 'en'; } catch (e) { }
const $ = id => document.getElementById(id);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Trainer view: the admin panel opens dashboard.html#vt=<temporary token>. Read-only, never touches the trainee's real login. */
const VT = ((window.__thHash || location.hash || '').match(/vt=([A-Za-z0-9]+)/) || [])[1] || null, VIEW = !!VT;
if (VIEW) document.documentElement.classList.add('viewmode');
const VIEW_BLOCK = ['trainee_check_item', 'trainee_set_item_time', 'trainee_set_task', 'trainee_raise_hand', 'trainee_send_request', 'trainee_day_request', 'trainee_msg_mark', 'trainee_submit_report', 'trainee_notifications_read', 'trainee_mark_notifs_read', 'trainee_msg_send', 'trainee_msg_mark_read', 'trainee_logout'];
/* trainer panel: this same messenger with the two sides swapped. window.parent.thAdmMsg answers instead of the student functions; null for students. */
const A = window.__thAdmin || null;
const tok = () => A ? A.token() : VIEW ? VT : (() => { try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; } })();
const rpc = (fn, body) => A ? A.rpc(fn, body) : (VIEW && VIEW_BLOCK.includes(fn)) ? Promise.resolve(null) : fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json());
function itToast(m) { const e = document.createElement('div'); e.className = 'ittoast'; e.textContent = m; document.body.appendChild(e); setTimeout(() => e.remove(), 2400); }
let D = { profile: null };   /* only the profile is needed here (country / time zone) */
const TZ_CAIRO = 'Africa/Cairo';
const TZ_LIST = [
  { rx: /مصر|egypt|cairo|القاهر|الاسكندر|اسكندر|alexandria|giza|الجيز/, tz: TZ_CAIRO, n: { en: 'Cairo time', ar: 'بتوقيت القاهرة', eg: 'بتوقيت القاهرة' } },
  { rx: /سعود|saudi|\bksa\b|riyadh|رياض|jeddah|جده|mecca|makkah|مكه|medina|madinah|المدينه المنوره|dammam|دمام|khobar|الخبر|tabuk|تبوك|abha|ابها/, tz: 'Asia/Riyadh', n: { en: 'Mecca time', ar: 'بتوقيت مكة المكرمة', eg: 'بتوقيت مكة المكرمة' } },
  { rx: /امارات|emirates|\buae\b|dubai|دبي|abu ?dhabi|ابو ?ظبي|sharjah|شارقه|ajman|عجمان/, tz: 'Asia/Dubai', n: { en: 'UAE time', ar: 'بتوقيت الإمارات', eg: 'بتوقيت الإمارات' } },
  { rx: /كويت|kuwait/, tz: 'Asia/Kuwait', n: { en: 'Kuwait time', ar: 'بتوقيت الكويت', eg: 'بتوقيت الكويت' } },
  { rx: /قطر|qatar|doha|الدوحه/, tz: 'Asia/Qatar', n: { en: 'Qatar time', ar: 'بتوقيت قطر', eg: 'بتوقيت قطر' } },
  { rx: /بحرين|bahrain|manama|المنامه/, tz: 'Asia/Bahrain', n: { en: 'Bahrain time', ar: 'بتوقيت البحرين', eg: 'بتوقيت البحرين' } },
  { rx: /\boman\b|muscat|مسقط|سلطنه عمان/, tz: 'Asia/Muscat', n: { en: 'Oman time', ar: 'بتوقيت عُمان', eg: 'بتوقيت عُمان' } },
  { rx: /اردن|jordan|amman/, tz: 'Asia/Amman', n: { en: 'Jordan time', ar: 'بتوقيت الأردن', eg: 'بتوقيت الأردن' } },
  { rx: /عراق|iraq|baghdad|بغداد/, tz: 'Asia/Baghdad', n: { en: 'Iraq time', ar: 'بتوقيت العراق', eg: 'بتوقيت العراق' } },
  { rx: /ليبيا|libya|tripoli|طرابلس/, tz: 'Africa/Tripoli', n: { en: 'Libya time', ar: 'بتوقيت ليبيا', eg: 'بتوقيت ليبيا' } },
  { rx: /تركيا|turkey|turkiye|istanbul|اسطنبول/, tz: 'Europe/Istanbul', n: { en: 'Turkey time', ar: 'بتوقيت تركيا', eg: 'بتوقيت تركيا' } },
  { rx: /بريطانيا|انجلترا|\buk\b|united kingdom|england|britain|london|لندن/, tz: 'Europe/London', n: { en: 'UK time', ar: 'بتوقيت بريطانيا', eg: 'بتوقيت بريطانيا' } },
  { rx: /المانيا|germany|berlin|برلين/, tz: 'Europe/Berlin', n: { en: 'Germany time', ar: 'بتوقيت ألمانيا', eg: 'بتوقيت ألمانيا' } }
];
const TZ_DST = { en: ['summer time', 'winter time'], ar: ['توقيت صيفي', 'توقيت شتوي'], eg: ['توقيت صيفي', 'توقيت شتوي'] };
const tzNorm = v => String(v == null ? '' : v).toLowerCase().replace(/[ً-ٟـ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
function traineeZone() {
  const p = (D && D.profile) || {}, x = tzNorm(p.location);
  return (x && TZ_LIST.find(z => z.rx.test(x))) || TZ_LIST[0];
}
/* page plumbing */
const toParent = m => { try { if (window.parent && window.parent !== window) { window.parent.postMessage(m, '*'); return true; } } catch (e) { } return false; };
function applyTheme(light) { document.body.classList.toggle('light-theme', !!light); document.body.classList.toggle('dark-theme', !light); }
try { applyTheme(localStorage.getItem('thabit_theme') === 'light'); } catch (e) { }
if (!BADGE_ONLY) { document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl'; }

if (BADGE_ONLY) {
  const post = n => toParent({ type: 'thabit-messenger-badge', count: n });
  const poll = async () => {
    if (document.hidden || !tok()) return;
    const r = await rpc('trainee_msg_list', { p_token: tok(), p_after: 0 }).catch(() => null);
    if (r && r.ok && Array.isArray(r.messages)) post(new Set(r.messages.filter(x => x.sender === 'trainer' && !x.read_at).map(x => x.sender_id || 'trainer')).size);
  };
  setTimeout(poll, 800); setInterval(poll, 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  window.addEventListener('message', e => { if (e.data && e.data.type === 'thabit-badge-refresh') poll(); });
}
(function () {
  if (window.__thMsgr || BADGE_ONLY) return; window.__thMsgr = 1;

  const L = {
    en: { reply: 'Reply', copy: 'Copy', share: 'Share', copied: 'Copied ✓', msgr: 'Messenger', ph: 'Message', rto: 'Replying to', photo: 'Photo', link: 'Link', shot: 'Screenshot', video: 'Video', min: 'Minimize', close: 'Close' },
    ar: { reply: 'رد', copy: 'نسخ', share: 'مشاركة', copied: 'تم النسخ ✓', msgr: 'ميسنجر', ph: 'اكتب رسالة', rto: 'رد على', photo: 'صورة', link: 'رابط', shot: 'لقطة شاشة', video: 'فيديو', min: 'تصغير', close: 'إغلاق' },
    eg: { reply: 'ريبلاي', copy: 'كوبي', share: 'شير', copied: 'اتنسخ ✓', msgr: 'ميسنجر', ph: 'اكتب رسالة', rto: 'رد على', photo: 'صورة', link: 'لينك', shot: 'سكرين شوت', video: 'فيديو', min: 'تصغير', close: 'قفل' }
  };
  const T = () => L[(typeof lang === 'string' && lang) || 'en'] || L.en;
  const css = document.createElement('style'); css.id = 'mgrCss';
  css.textContent = `
.mgr-pop{position:fixed;inset:0;z-index:2147483001;width:100%;height:100vh;height:100dvh;display:none;flex-direction:column;color:inherit;overflow:hidden;direction:ltr}
.mgr-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:rgba(148,163,184,.14)}
.mgr-av{width:34px;height:34px;border-radius:50%;background:rgba(31,182,255,.2);color:rgb(31,182,255);display:flex;align-items:center;justify-content:center;font-size:16px}
.mgr-h b{flex:1;font-size:15px}
.mgr-hb{width:30px;height:30px;border-radius:50%;border:0;background:transparent;color:#aebac1;font-size:13px;cursor:pointer}
.mgr-hb:hover{background:rgba(255,255,255,.08)}
.mgr-list{flex:1;overflow:auto;padding:12px 10px;display:flex;flex-direction:column;gap:4px}
.mgr-day{align-self:center;margin:8px 0;padding:3px 10px;border-radius:8px;background:rgba(148,163,184,.14);color:inherit;opacity:.75;font-size:11px}
.mgr-b{align-self:flex-end;max-width:82%;padding:6px 8px 4px;border-radius:10px 10px 2px 10px;background:#005c4b;color:#e9edef}
.mgr-t{font-size:14px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.mgr-m{display:flex;align-items:center;justify-content:flex-end;gap:4px;margin-top:2px;font-size:10px;color:rgba(233,237,239,.6)}
.mgr-tk{font-size:11px;color:#8696a0}.mgr-b.seen .mgr-tk{color:#53bdeb}
.mgr-q{border-inline-start:3px solid rgb(31,182,255);background:rgba(0,0,0,.22);border-radius:6px;padding:4px 8px;margin-bottom:4px;font-size:12px;color:#c5d0d6;max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere}
.mgr-quote{display:flex;align-items:flex-start;gap:8px;padding:6px 12px;background:rgba(148,163,184,.14);color:inherit;font-size:12px}
.mgr-quote span{flex:1;min-width:0;max-height:34vh;overflow-y:auto;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.45}
.mgr-att{display:flex;justify-content:space-around;padding:10px 8px;background:rgba(148,163,184,.14);border-top:1px solid rgba(255,255,255,.06)}
.mgr-ab{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;color:inherit;font-size:10px;cursor:pointer}
.mgr-ab i{width:42px;height:42px;border-radius:50%;background:#2a3942;display:flex;align-items:center;justify-content:center;font-size:17px;color:rgb(31,182,255)}
.mgr-comp{display:flex;align-items:center;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:rgba(148,163,184,.14)}
.mgr-ic{width:40px;height:40px;flex:none;border-radius:50%;border:0;background:rgba(148,163,184,.14);color:inherit;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.mgr-ic:active{transform:scale(.92)}
.mgr-rec{flex:1;display:flex;align-items:center;gap:10px;height:40px;padding:0 6px;font:600 15px Inter,sans-serif}.mgr-rec[hidden],.mgr-ic[hidden]{display:none}
.mgr-rec i{color:#ef4444;font-size:10px;animation:mgrBlink 1s infinite}@keyframes mgrBlink{50%{opacity:.2}}
.mgr-comp.rec .mgr-in,.mgr-comp.rec [data-clip],.mgr-comp.rec [data-send]{display:none}.mgr-comp.rec [data-mic]{background:#ef4444;color:#fff}
.mgr-file{display:flex;align-items:center;gap:10px;padding:6px 2px;color:inherit;text-decoration:none;font-weight:600}.mgr-file i{font-size:26px;color:#ef4444}
.mgr-iv{position:fixed;inset:0;z-index:2147483200;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.45);touch-action:none}.mgr-iv.on{display:flex}.mgr-ivc{display:flex;align-items:center;justify-content:center;max-width:88vw;border-radius:14px;box-shadow:0 12px 44px rgba(0,0,0,.55);background:#000}.mgr-ivc .im{overflow:hidden;border-radius:10px;touch-action:none}.mgr-ivb{display:flex;align-items:center;gap:10px}.mgr-ivz{width:38px;height:38px;border:0;border-radius:50%;background:#2a3942;color:#e9edef;font:700 22px/1 inherit;cursor:pointer}.mgr-ivr{display:flex;align-items:center;gap:8px;padding:9px 26px;border:0;border-radius:999px;background:#005c4b;color:#e9edef;font:600 14px inherit;cursor:pointer}
.mgr-iv img{display:block;max-width:80vw;max-height:66vh;object-fit:contain;border-radius:10px;transform-origin:center;touch-action:none;user-select:none;-webkit-user-drag:none}
.mgr-img{display:block;max-width:min(240px,60vw);max-height:300px;border-radius:12px;object-fit:cover}
.mgr-in{flex:1;min-width:0;height:40px;box-sizing:border-box;line-height:20px;resize:none;border-radius:20px;border:0;outline:0;padding:10px 14px;background:rgba(148,163,184,.22);color:inherit;font:inherit;font-size:14px}
.mgr-in::placeholder{color:#8696a0}
.mgr-paste{align-self:center;margin:0 0 4px;border:0;border-radius:999px;padding:6px 16px;background:#2dd4bf;color:#06283d;font:800 12px Cairo,Inter,sans-serif;cursor:pointer}
.mgr-lv{flex:1;display:flex;align-items:center;gap:2px;height:28px;overflow:hidden}.mgr-lv u{text-decoration:none;display:block;flex:none;width:3px;min-height:3px;border-radius:2px;background:#ef4444;transition:height .08s}
.mgr-ab.x{display:none}
.mgr-send{background:rgb(31,182,255);color:#06283d}
.mgr-tab{position:fixed;right:0;top:40%;z-index:2147483000;display:none;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;background:#202c33;border:1px solid rgba(255,255,255,.14);border-right:0;border-radius:14px 0 0 14px;box-shadow:0 6px 18px rgba(0,0,0,.45)}
.mgr-tab button{width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:rgb(31,182,255);font-size:17px;cursor:pointer}
.mgr-tab button.x{height:24px;font-size:11px;color:#8696a0}`;
  document.head.appendChild(css);

  /* ---------- Messenger ---------- */
  const M = { mode: 'closed', built: false, quote: '', lastDay: '', nested: false, msgs: [], sig: '', loaded: false, busy: false, sending: false, timer: null };   /* nested = opened from inside something (Reply): only then it may park as a tab */
  const el = {};
  function build() {
    if (M.built) return; M.built = true; const t = T();
    el.pop = document.createElement('div'); el.pop.className = 'mgr-pop'; el.pop.dataset.view = 'list';
    el.pop.innerHTML = `<div class="mgr-h"><b data-title dir="auto"></b>
        <button type="button" class="mgr-hb" data-x aria-label="${t.close}" title="${t.close}"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="mgr-body">
      <div class="mgr-cells" data-cells></div>
      <div class="mgr-chat">
      <div class="mgr-empty" data-empty dir="auto"></div>
      <div class="mgr-conv">
      <div class="mgr-ch"><button type="button" class="mgr-hb mgr-back" data-back aria-label="back"><i class="fa-solid fa-arrow-left"></i></button><span class="mgr-hav mgr-logo"></span><b data-cname dir="auto"></b></div>
      <div class="mgr-lw"><div class="mgr-list" data-list></div><button type="button" class="mgr-new" data-new hidden dir="auto"></button></div>
      <div class="mgr-quote" data-quote hidden><i class="fa-solid fa-reply"></i><span dir="auto"></span><button type="button" class="mgr-hb" data-qx aria-label="${t.close}"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="mgr-att" data-att hidden>
        <button type="button" class="mgr-ab"><i class="fa-solid fa-image"></i>${t.photo}</button>
        <button type="button" class="mgr-ab"><i class="fa-solid fa-camera"></i>${t.shot}</button>
        <button type="button" class="mgr-ab"><i class="fa-solid fa-video"></i>${t.video}</button></div>
      <input type="file" accept="image/*,application/pdf,.pdf" data-file hidden multiple>
      <div class="mgr-comp"><button type="button" class="mgr-ic" data-mic aria-label="record"><i class="fa-solid fa-microphone"></i></button>
        <span class="mgr-rec" data-rec hidden><i class="fa-solid fa-circle"></i><b>0:00</b><span class="mgr-lv" data-lv></span></span><button type="button" class="mgr-ic" data-rx hidden aria-label="cancel"><i class="fa-solid fa-trash"></i></button>
        <textarea class="mgr-in" data-in rows="1" dir="auto" placeholder="${t.ph}" enterkeyhint="enter" autocomplete="off" autocapitalize="sentences"></textarea>
        <button type="button" class="mgr-ic mgr-send" data-send hidden aria-label="send"><i class="fa-solid fa-paper-plane"></i></button>
        <button type="button" class="mgr-ic" data-clip aria-label="attach"><i class="fa-solid fa-paperclip"></i></button></div>
      </div></div></div>`;
    document.body.append(el.pop);
    const q = s => el.pop.querySelector(s);
    el.list = q('[data-list]'); el.in = q('[data-in]'); el.send = q('[data-send]'); el.att = q('[data-att]'); el.quote = q('[data-quote]');
    el.list.addEventListener('click', e => { if (!e.target.closest('.mgr-b,.mgr-eri')) mkClose(); });   /* tap anywhere else = the emoji bar goes and the spacing is back */
    el.title = q('[data-title]'); el.cname = q('[data-cname]'); el.empty = q('[data-empty]'); el.pill = q('[data-new]'); el.cells = q('[data-cells]');
    el.list.addEventListener('scroll', mSeen, { passive: true });   /* reaching the bottom = you saw the newest message = only then it counts as read */
    el.pill.onclick = () => { el.list.scrollTo({ top: el.list.scrollHeight, behavior: 'smooth' }); };
    q('[data-x]').onclick = () => askClose();
    q('[data-back]').onclick = () => { M.nested = false; setView('list'); subPop(); };   /* phone: chat -> the list */
    q('[data-clip]').onclick = () => { el.att.hidden = !el.att.hidden; };
    el.comp = q('.mgr-comp'); el.mic = q('[data-mic]'); el.rec = q('[data-rec]'); el.rx = q('[data-rx]'); el.file = q('[data-file]');
    { const ab = el.att.querySelectorAll('.mgr-ab');   /* photo, link, screenshot, video */
      ab[0].onclick = ab[1].onclick = () => { el.att.hidden = true; if (!VIEW) el.file.click(); };
      ab[2].hidden = true; ab[1].style.display = 'none'; ab[2].style.display = 'none'; }                                                                      /* video: not supported by the server yet */
    el.file.onchange = () => { const fs = [...el.file.files]; el.file.value = ''; fs.forEach(f => (/^image\//.test(f.type) ? mPhoto(f) : mFile(f))); };
    el.mic.onclick = () => { if (RC.rec && RC.rec.state !== 'inactive') recStop(false); else recStart(); };   /* tap = start, tap again = send */
    el.rx.onclick = () => recStop(true);
    q('[data-qx]').onclick = () => setQuote('');
    el.in.addEventListener('input', () => { el.send.hidden = !el.in.value.trim(); mDraftSet(el.in.value); fitIn(); });
    el.in.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); sendMsg(); } });   /* phone keyboard: Enter = a new line (hold = more lines), the send button sends. Computer: Enter sends, Shift+Enter = new line */
    el.send.onclick = sendMsg;
    try { xMenuInit(); } catch (e) { }
    el.in.addEventListener('paste', mOnPaste);
    /* auto-grow */
    window.fitIn = () => { const mx = Math.round(((window.visualViewport && visualViewport.height) || innerHeight) * 0.4); el.in.style.height = 'auto'; el.in.style.height = Math.min(Math.max(el.in.scrollHeight, 40), mx) + 'px'; el.in.style.overflowY = el.in.scrollHeight > mx ? 'auto' : 'hidden'; };
    /* placeholder types itself once, then stays */
    { const full = 'Type something', st0 = el.in.placeholder; let i = 0; el.in.placeholder = '';
      const tk = setInterval(() => { if (el.in.value || i > full.length) { clearInterval(tk); if (!el.in.placeholder) el.in.placeholder = st0; return; } el.in.placeholder = full.slice(0, ++i); if (i >= full.length) clearInterval(tk); }, 90); }
    /* something copied (picture / PDF)? offer to paste it */
    { const chip = document.createElement('button'); chip.type = 'button'; chip.hidden = true; chip.className = 'mgr-paste'; chip.textContent = '📋 Paste'; el.comp.parentNode.insertBefore(chip, el.comp); el.chip = chip;
      const look = async () => { chip.hidden = true; if (VIEW || !navigator.clipboard || !navigator.clipboard.read) return; try { const its = await navigator.clipboard.read(); if (its.some(it => it.types.some(t => /^image\//.test(t) || t === 'application/pdf'))) chip.hidden = false; } catch (e) { } };
      el.in.addEventListener('focus', look); el.comp.addEventListener('pointerdown', () => { if (chip.hidden) look(); }, { once: false });
      chip.onclick = async () => { chip.hidden = true; try { const its = await navigator.clipboard.read(), fs = []; for (const it of its) for (const t of it.types) if (/^image\//.test(t) || t === 'application/pdf') { const b = await it.getType(t); fs.push(new File([b], t === 'application/pdf' ? 'clipboard.pdf' : 'clipboard.' + (t.split('/')[1] || 'png'), { type: t })); break; } if (fs.length) mPreview(fs); } catch (e) { } }; }
    /* restore the draft (like WhatsApp) */
    { const dv = mDraft(); if (dv) { el.in.value = dv; el.send.hidden = false; fitIn(); } }
    /* phone keyboard: only when you tap the field; the field rides on top of the keyboard, the newest message stays right above it */
    { const vv = window.visualViewport;
      const fitVV = () => { if (!mgrPhone() || !vv || el.pop.style.display === 'none') return; el.pop.style.height = vv.height + 'px'; el.pop.style.top = vv.offsetTop + 'px'; if (document.activeElement === el.in) el.list.scrollTop = el.list.scrollHeight; };
      if (vv) { vv.addEventListener('resize', fitVV); vv.addEventListener('scroll', () => { window.scrollTo(0, 0); fitVV(); }); }
      el.in.addEventListener('focus', () => setTimeout(() => { fitVV(); el.list.scrollTop = el.list.scrollHeight; }, 250));
      el.in.addEventListener('blur', () => setTimeout(fitVV, 250));
      let ty = 0; el.list.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
      el.list.addEventListener('touchmove', e => { if (document.activeElement === el.in && e.touches[0].clientY - ty > 14) el.in.blur(); }, { passive: true }); }   /* pull the messages down to read older ones = the keyboard goes away */
  }
  const DK = () => 'thabit_mdraft:' + String(tok() || 'x').slice(0, 16);
  const mDraft = () => { try { return (typeof VIEW !== 'undefined' && VIEW) ? '' : (localStorage.getItem(DK()) || ''); } catch (e) { return ''; } };
  const mDraftSet = v => { try { if (typeof VIEW !== 'undefined' && VIEW) return; v && v.trim() ? localStorage.setItem(DK(), v) : localStorage.removeItem(DK()); } catch (e) { } };
  const DLB = () => ({ en: 'Draft', ar: 'مسودة', eg: 'مسودة' }[(typeof lang === 'string' && lang) || 'en'] || 'Draft');
  const hasDraft = () => !!(el.in && el.in.value.trim());   /* only what the student typed counts as a change */
  /* tap outside / minimize: a tab only for a nested Messenger; one opened from the bar button is simply hidden (nothing is cleared) */
  function leave() { if (M.nested) askClose(); else setMode('closed'); }   /* no tabs anywhere: nested = same as X (asks only if something was typed); from the bar = just hides, the draft stays */
  function discard() { el.in.value = ''; el.send.hidden = true; mDraftSet(''); fitIn(); setQuote(''); }
  const CF = { en: ['Are you sure? Some things are not saved.', 'Discard', 'Stay'], ar: ['هل أنت متأكد؟ هناك أشياء لم تُحفظ.', 'تجاهل', 'ابقَ'], eg: ['متأكد؟ فيه حاجات لسه ما اتحفظتش.', 'امسح وقفل', 'استنى'] };
  function askClose() {
    if (true) { M.nested = false; M.view = 'list'; setQuote(''); setMode('closed'); return; }
    setMode('open');
    const c = CF[(typeof lang === 'string' && lang) || 'en'] || CF.en;
    const o = document.createElement('div');
    o.style.cssText = 'position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.7);padding:20px';
    o.innerHTML = '<div style="background:#202c33;border-radius:16px;padding:18px;max-width:300px;text-align:center"><div dir="auto" style="font-weight:700;margin-bottom:14px"></div><div style="display:flex;gap:8px;justify-content:center"><button type="button" data-y class="mgr-ic" style="width:auto;padding:0 16px;font-size:13px;background:#b42318;color:#fff"></button><button type="button" data-n class="mgr-ic" style="width:auto;padding:0 16px;font-size:13px"></button></div></div>';
    o.querySelector('div>div').textContent = c[0]; o.querySelector('[data-y]').textContent = c[1]; o.querySelector('[data-n]').textContent = c[2];
    o.querySelector('[data-n]').onclick = () => o.remove();
    o.querySelector('[data-y]').onclick = () => { o.remove(); discard(); M.nested = false; M.view = 'list'; setMode('closed'); };
    el.pop.appendChild(o);
  }
  /* ---------- Messages are stored in Supabase (trainee_messages), shown WhatsApp-style, in the trainee's own country time ---------- */
  const MX = {
    en: { today: 'Today', yest: 'Yesterday', fail: 'Could not send, try again', voice: 'Voice message', photo: 'Photo' },
    ar: { today: 'اليوم', yest: 'أمس', fail: 'تعذر الإرسال، حاول مرة أخرى', voice: 'رسالة صوتية', photo: 'صورة' },
    eg: { today: 'النهاردة', yest: 'امبارح', fail: 'معرفناش نبعت، جرب تاني', voice: 'رسالة صوتية', photo: 'صورة' }
  };
  const MXT = () => MX[(typeof lang === 'string' && lang) || 'en'] || MX.en;
  const mTz = () => { try { return traineeZone().tz; } catch (e) { return 'Africa/Cairo'; } };
  const mLoc = () => (typeof lang === 'string' && lang === 'en') ? 'en-GB' : 'ar-EG';
  const mDayKey = iso => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: mTz() }).format(new Date(iso)); } catch (e) { return String(iso).slice(0, 10); } };
  function mDayLabel(iso) {
    const k = mDayKey(iso), now = Date.now(), t = MXT();
    if (k === mDayKey(new Date(now).toISOString())) return t.today;
    if (k === mDayKey(new Date(now - 864e5).toISOString())) return t.yest;
    try { return new Date(iso).toLocaleDateString(mLoc(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: mTz() }); } catch (e) { return k; }
  }
  const mTime = iso => { try { return new Date(iso).toLocaleTimeString(mLoc(), { hour: '2-digit', minute: '2-digit', timeZone: mTz() }); } catch (e) { return ''; } };
  (function () { const s = document.createElement('style'); s.textContent = '.emj{width:1.2em;height:1.2em;vertical-align:-.22em;display:inline-block;margin:0 .02em;-webkit-user-drag:none;user-select:none}.mgr-pk .emj{width:26px;height:26px;vertical-align:middle}.mgr-eri .emj{width:28px;height:28px}.mgr-b.in{align-self:flex-start;background:#202c33;border-radius:10px 10px 10px 2px}.mgr-b a{color:#53bdeb;text-decoration:underline;overflow-wrap:anywhere}.mgr-send:disabled{opacity:.5}'; document.head.appendChild(s); })();
  (function () {
    const s = document.createElement('style'); s.id = 'mgrCss2'; s.textContent = `
.mgr-pop [hidden]{display:none}
.mgr-ca.mgr-logo,.mgr-hav.mgr-logo{background:#fff url(data:image/png;base64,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) center/contain no-repeat;border:0}
.mgr-hav{width:32px;height:32px;border-radius:50%;flex:none}
.mgr-body{flex:1;min-height:0;display:flex}
.mgr-cells{flex:1 1 0;min-width:112px;overflow-y:auto;padding:6px 0;border-right:1px solid rgba(255,255,255,.08)}
.mgr-chat{flex:3 1 0;min-width:0;min-height:0;display:flex;flex-direction:column}
.mgr-conv{flex:1;min-height:0;display:flex;flex-direction:column}
.mgr-ch{display:flex;align-items:center;gap:10px;padding:8px 12px;background:rgba(148,163,184,.14)}
.mgr-ch b{font-size:14px}
.mgr-list{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260' fill='none' stroke='%23ffffff' stroke-opacity='.075' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><g transform='rotate(-25 40 40)'><path d='M20 52 L56 28 L62 36 L26 60 Z'/><path d='M20 52 L18 64 L26 60'/></g><path d='M150 30 h34 a6 6 0 0 1 6 6 v30 h-40 z M150 30 v36 M150 66 h40'/><path d='M210 120 l24 -10 l24 10 l-24 10 z M222 126 v14 q12 8 24 0 v-14'/><circle cx='60' cy='140' r='13'/><path d='M54 156 h12 M56 161 h8 M60 127 v-8 M44 132 l-6 -5 M76 132 l6 -5'/><text x='96' y='112' font-size='26' font-family='Cairo,Arial' fill='%23ffffff' fill-opacity='.075' stroke='none' font-weight='700'>ثابت</text><text x='20' y='230' font-size='15' font-family='Inter,Arial' fill='%23ffffff' fill-opacity='.07' stroke='none' font-weight='700'>THABIT</text><text x='150' y='214' font-size='20' font-family='Inter,Arial' fill='%23ffffff' fill-opacity='.07' stroke='none' font-weight='700'>A B C</text><path d='M118 160 l4 9 l10 1 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 -1 z'/><path d='M205 210 q8 -10 16 0 t16 0'/></svg>");background-size:260px 260px}
.mgr-lw{position:relative;flex:1;min-height:0;display:flex;flex-direction:column}
.mgr-empty{flex:1;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#8696a0;font-size:14px}
.mgr-pop[data-view=list] .mgr-conv{display:none}
.mgr-pop[data-view=chat] .mgr-empty{display:none}
.mgr-new{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);padding:7px 14px;border:0;border-radius:999px;background:#2dd4bf;color:#06283d;font:800 12px Inter,Cairo,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)}
.mgr-cell.sel{background:rgba(255,255,255,.08)}
.mgr-cell .mgr-dots,.mgr-cell .mgr-c1 em{display:none}
.mgr-vn{display:flex;align-items:center;gap:8px;min-width:210px;direction:ltr}
.mgr-vp{flex:none;width:36px;height:36px;border:0;border-radius:50%;background:rgb(31,182,255);color:#06283d;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.mgr-vm{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.mgr-vw{display:flex;align-items:center;gap:2px;height:26px;cursor:pointer;touch-action:none}
.mgr-vw i{flex:1;min-width:2px;border-radius:2px;background:rgba(233,237,239,.35);transition:background .1s}
.mgr-vw i.on{background:#53bdeb}
.mgr-vt{font-size:10px;color:rgba(233,237,239,.65)}
.mgr-vs{flex:none;min-width:36px;height:24px;padding:0 6px;border:0;border-radius:12px;background:rgba(255,255,255,.14);color:#e9edef;font:700 11px Inter,sans-serif;cursor:pointer}
.mgr-cell{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:10px 8px;border:0;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mgr-cell:active{background:rgba(255,255,255,.06)}
.mgr-cell.soon{cursor:default;opacity:.7;border-top:1px solid rgba(255,255,255,.06)}
.mgr-cell.soon:active{background:transparent}
.mgr-ca{width:38px;height:38px;flex:none;border-radius:50%;background:#2a3942;color:#8696a0;display:flex;align-items:center;justify-content:center;font-size:19px}
.mgr-cell.soon .mgr-ca{background:transparent;border:1.5px dashed #54656f}
.mgr-cb{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.mgr-c1,.mgr-c2{display:flex;align-items:center;gap:6px;min-width:0}
.mgr-c1 b{flex:1;min-width:0;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mgr-c1 em{font-style:normal;font-size:11px;color:#8696a0;flex:none}
.mgr-cp{flex:1;min-width:0;font-size:12px;color:#8696a0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mgr-cp.wrap{white-space:normal;line-height:1.45}
.mgr-cell.unr .mgr-c1 b,.mgr-cell.unr .mgr-cp{font-weight:800;color:#fff}
.mgr-cell.unr .mgr-c1 em{font-weight:800;color:#2dd4bf}
.mgr-cn{flex:none;min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;background:#2dd4bf;color:#06283d;font:800 11px/20px Inter,Cairo,sans-serif;text-align:center}
.mgr-dots{display:inline-flex;align-items:center;gap:2px;flex:none}
.mgr-dots i{display:block;width:4.5px;height:4.5px;border-radius:50%;background:#8696a0}
.mgr-dots.green i{background:#22c55e}
.mgr-dots.red i{background:#ef4444}
.mgr-m .mgr-dots{margin-inline-start:2px}
#mgrNum{display:none;position:absolute;top:9px;left:calc(50% + 12px);z-index:5;min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;border-radius:999px;background:#ef4444;color:#fff;-webkit-text-fill-color:#fff;font:800 9px/16px Inter,Cairo,sans-serif;text-align:center;box-shadow:0 0 0 2px #181c20,0 2px 6px rgba(239,68,68,.55);pointer-events:none}
#mgrNum.on{display:block}
#mgrNum.l2{font-size:8px}
#mgrNum.bump{animation:mgrBump .4s cubic-bezier(.3,1.7,.5,1)}
@keyframes mgrBump{0%{transform:scale(.4)}100%{transform:scale(1)}}
body.light-theme #mgrNum{box-shadow:0 0 0 2px #f4f6f9,0 2px 6px rgba(239,68,68,.55)} body.light-theme .mgr-cell.unr .mgr-c1 b,body.light-theme .mgr-cell.unr .mgr-cp{color:#0f172a} textarea.mgr-in{resize:none}
/* v2: readable text in the dark theme (was falling back to black) */
body:not(.light-theme){color:#ece8df}body:not(.light-theme) .mgr-pop,body:not(.light-theme) .mgr-cell,body:not(.light-theme) .mgr-ch,body:not(.light-theme) .mgr-lw{color:#ece8df}
body:not(.light-theme) .mgr-lw [class*=msg],body:not(.light-theme) .mgr-lw [class*=bub]{color:#f1efe9}`;
    document.head.appendChild(s);
  })();
  /* ---------- phone layout: no side-by-side panes. The list fills the whole show room; tapping a cell opens the chat full screen ---------- */
  (function () {
    const s = document.createElement('style'); s.id = 'mgrCss3'; s.textContent = `
.mgr-back{display:none}
.mgr-ca.mgr-logo,.mgr-hav.mgr-logo{background-size:60%}
@media (max-width:820px) and (pointer:coarse),(max-width:560px){
.mgr-pop[data-view=list] .mgr-chat{display:none}
.mgr-pop[data-view=chat] .mgr-cells{display:none}
.mgr-cells{flex:1 1 auto;width:100%;min-width:0;border-right:0;padding:0}
.mgr-chat{flex:1 1 auto;width:100%}
.mgr-back{display:flex;align-items:center;justify-content:center;flex:none}
.mgr-cell{position:relative;direction:ltr;gap:12px;padding:9px 14px;min-height:58px;border-bottom:1px solid rgba(255,255,255,.06)}
.mgr-ca{width:40px;height:40px}
.mgr-cb,.mgr-c1,.mgr-c2{display:contents}
.mgr-c1 b{flex:0 1 auto;max-width:42%;font-size:14px}
.mgr-cell .mgr-c1 em{display:block;position:absolute;top:7px;right:14px;font-size:11px}
.mgr-cp{flex:1 1 0;min-width:0;font-size:13px;text-align:left}
.mgr-cell .mgr-cn{position:absolute;right:14px;bottom:8px}
.mgr-cell.unr .mgr-cp{margin-right:32px}
}`;
    document.head.appendChild(s);
  })();

  /* texts of the new list view */
  const MY = {
    en: { title: 'Thabit Messenger', req: 'Requests', reqSub: 'Send a request or a report', asst: 'Assistant', asstSub: 'Your words and practice', more: 'You can add more members', soon: 'You can chat with other trainees from here later. Soon, God willing.', pick: 'Tap a name to open the conversation', nw: n => n > 1 ? n + ' new messages' : 'New message' },
    ar: { title: 'ثابت ميسنجر', req: 'الطلبات', reqSub: 'ابعت طلب أو تقرير', asst: 'المساعد', asstSub: 'كلماتك وتدريبك', more: 'تقدر تضيف أعضاء آخرين', soon: 'تقدر تتواصل مع متدربين آخرين من هنا لاحقًا. قريبًا إن شاء الله', pick: 'اضغط على اسم الشخص عشان تظهر المحادثة', nw: n => n > 1 ? n + ' رسائل جديدة' : 'رسالة جديدة' },
    eg: { title: 'ثابت ميسنجر', req: 'الطلبات', reqSub: 'ابعت طلب أو تقرير', asst: 'المساعد', asstSub: 'كلماتك وتدريبك', more: 'تقدر تضيف ناس تانية', soon: 'هتقدر تكلم متدربين تانيين من هنا بعدين. قريب إن شاء الله', pick: 'دوس على اسم الشخص عشان تظهر المحادثة', nw: n => n > 1 ? n + ' رسائل جديدة' : 'رسالة جديدة' }
  };
  const MYT = () => MY[(typeof lang === 'string' && lang) || 'en'] || MY.en;
  /* the name shown for the trainer (set window.TH_TRAINER_NAME to change it) */
  const TN = () => (A && A.cur && A.cur.name) || window.TH_TRAINER_NAME || ({ en: 'Fadawy', ar: 'فداوي', eg: 'فداوي' }[(typeof lang === 'string' && lang) || 'en'] || 'Trainer');
  const mIsUnread = x => x.sender === 'trainer' && !x.read_at;
  const mUnreadList = () => M.msgs.filter(mIsUnread);

  /* read marks: two grey dots = reached the database, two green dots = the trainer read it, one red dot = did not reach us */
  function mDots(m) {
    let st, n = 2;
    if (m._st === 'fail') { st = 'red'; n = 1; }
    else if (m._st === 'pending') { const old = !m._up && Date.now() - new Date(m.created_at).getTime() > 1500; st = old ? 'red' : 'gray'; n = 1; }
    else if (m.read_at) st = 'green';
    else { st = 'gray'; if (!(m.delivered_at || M.peerOnline)) n = 1; }   /* saved, but the other side has not opened the app: one dot */
    return '<span class="mgr-dots ' + st + '">' + (n === 1 ? '<i></i>' : '<i></i><i></i>') + '</span>';
  }
  /* ---------- message actions: tap = reactions + Reply / Delete, swipe right = Reply, Delete for me / for everyone ---------- */
  const AXT = {
    en: { edited: 'edited', del: 'This message was deleted', reply: 'Reply', delete: 'Delete', ttl: 'Delete message?', forMe: 'Delete for me', forAll: 'Delete for everyone', cancel: 'Cancel' },
    ar: { edited: 'معدّلة', del: 'تم حذف هذه الرسالة', reply: 'رد', delete: 'حذف', ttl: 'حذف الرسالة؟', forMe: 'حذف لدي', forAll: 'حذف للجميع', cancel: 'إلغاء' },
    eg: { edited: 'معدّلة', del: 'الرسالة دي اتمسحت', reply: 'رد', delete: 'مسح', ttl: 'تمسح الرسالة؟', forMe: 'مسح عندي', forAll: 'مسح للكل', cancel: 'إلغاء' }
  };
  const AX = () => AXT[(typeof lang === 'string' && lang) || 'en'] || AXT.en;
  const MKK = () => 'thabit_mmk:' + String(tok() || 'x').slice(0, 16);
  const mkAll = () => { if (!M.mk) { try { M.mk = JSON.parse(localStorage.getItem(MKK()) || '{}') || {}; } catch (e) { M.mk = {}; } } return M.mk; };
  const mkOf = id => mkAll()[String(id)] || {};
  const mkSave = () => { try { localStorage.setItem(MKK(), JSON.stringify(M.mk)); } catch (e) { } };
  const mkSet = (id, patch) => { const a = mkAll(); a[String(id)] = Object.assign({}, a[String(id)] || {}, patch); mkSave(); };
  const mkSend = (kind, id, emoji, text) => { if (VIEW) return; const a = { p_token: tok(), p_message_id: String(id), p_kind: kind, p_emoji: emoji || null }; if (kind === 'edit') a.p_text = String(text || '').slice(0, 4000); rpc('trainee_msg_mark', a).catch(() => null); };
  /* the database is the master copy: deletions and the trainer's reactions come from there; nothing is ever erased from it */
  async function mkPull() {
    if (!tok() || Date.now() < (M.mkOff || 0) || Date.now() - (M.mkAt || 0) < 2900) return; M.mkAt = Date.now();
    const who = tok(), r = await rpc('trainee_msg_marks_list', { p_token: who }).catch(() => null);
    if (tok() !== who) return;
    if (!(r && r.ok && Array.isArray(r.marks))) { M.mkOff = Date.now() + 60000; return; }
    const lr0 = JSON.stringify(M.lr || null); M.lr = null; r.marks.forEach(x => { if (x.kind === 'react' && x.emoji && (!M.lr || String(x.at) > String(M.lr.at))) M.lr = { at: x.at, mine: x.side !== 'trainer', emoji: x.emoji, id: String(x.message_id) }; });
    const srv = {}; r.marks.forEach(x => { const id = String(x.message_id), o = srv[id] = srv[id] || {};
      if (x.kind === 'del_all') o.all = 1; else if (x.kind === 'del_me' && x.side !== 'trainer') o.me = 1; else if (x.kind === 'react') { if (x.side === 'trainer') o.rr = x.emoji; else o.rt = x.emoji; } else if (x.kind === 'edit') o.ed = x.body; });
    const all = mkAll(); let ch = false;
    new Set([...Object.keys(all), ...Object.keys(srv)]).forEach(id => {
      const l = all[id] || {}, v = srv[id] || {}, n = Object.assign({}, l);
      n.all = l.all || v.all || 0; n.me = l.me || v.me || 0; n.rr = v.rr || ''; n.ed = (l.edAt && Date.now() - l.edAt < 10000) ? l.ed : (v.ed || l.ed || '');
      if (!(l.rtAt && Date.now() - l.rtAt < 10000)) n.rt = v.rt || '';
      if (JSON.stringify(n) !== JSON.stringify(l)) { all[id] = n; ch = true; }
    });
    if (ch) { mkSave(); mRender(); lRender(); } else if (JSON.stringify(M.lr || null) !== lr0) lRender();
  }
  const EMO = '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😎 🤩 🥳 😏 😒 😔 😢 😭 😤 😡 🤯 😱 😮 😴 🤔 🙄 😬 🤗 🤝 👍 👎 👏 🙌 🙏 💪 👌 ✌️ 🤞 👀 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 💯 🔥 ✨ ⭐ 🎉 ✅ ❌ ❓ ❗ 💡 📌 📚 📝 ⏰ 🎯 🚀 ☕ 🌹'.split(' ');
  /* WhatsApp-style (Apple artwork) emoji pictures instead of the phone's own set; if a picture cannot load, the normal emoji character is shown */
  const EMRX = /(?:\p{Regional_Indicator}{2}|[#*0-9]️?⃣|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*)/gu;
  const EMU = ch => Array.from(ch).map(c => c.codePointAt(0).toString(16)).join('-');
  function emImg(ch) {
    const im = document.createElement('img'); im.className = 'emj'; im.alt = ch; im.draggable = false; let tried = 0;
    const base = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.0.1/img/apple/64/';
    const u = EMU(ch); const alt = u.replace(/-fe0f/g, '');
    im.src = base + u + '.png';
    im.onerror = () => { if (!tried++ && alt !== u) im.src = base + alt + '.png'; else im.replaceWith(document.createTextNode(ch)); };
    return im;
  }
  function emojify(root) {
    if (!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; let n;
    while ((n = w.nextNode())) { if (n.nodeValue && /[^\x00- ]/.test(n.nodeValue) && !(n.parentNode && n.parentNode.closest && n.parentNode.closest('textarea,script,style'))) list.push(n); }
    list.forEach(t => { const txt = t.nodeValue; EMRX.lastIndex = 0; if (!EMRX.test(txt)) return; EMRX.lastIndex = 0;
      const f = document.createDocumentFragment(); let i = 0, m; while ((m = EMRX.exec(txt))) { if (/^[#*0-9]/.test(m[0]) && !/⃣/.test(m[0])) continue; if (m.index > i) f.appendChild(document.createTextNode(txt.slice(i, m.index))); f.appendChild(emImg(m[0])); i = m.index + m[0].length; }
      if (i < txt.length) f.appendChild(document.createTextNode(txt.slice(i))); t.replaceWith(f); });
  }
  function closeOv() { const o = el.pop && el.pop.querySelector('.mgr-ov'); if (o) o.remove(); }
  function ovNew() { closeOv(); const ov = document.createElement('div'); ov.className = 'mgr-ov'; ov.addEventListener('pointerdown', e => { if (e.target === ov) closeOv(); }); el.pop.appendChild(ov); return ov; }
  function mkClose() { closeOv(); const tb = el.pop && el.pop.querySelector('.mgr-tb'); if (tb) tb.remove(); document.body.classList.remove('thb-act'); const had = M.erId != null || M.selId != null; M.erId = null; M.selId = null; if (had) mRender(); }
  function closeAct() { mkClose(); }
  function mkReact(m, e) { const cur = mkOf(m.id).rt; if (cur === e) { mkSet(m.id, { rt: '', rtAt: Date.now() }); mkSend('unreact', m.id); } else { mkSet(m.id, { rt: e, rtAt: Date.now() }); mkSend('react', m.id, e); } closeAct(); mRender(); }
  function mkReply(m) { closeAct(); const q = (m.kind === 'audio' ? MXT().voice : m.kind === 'image' ? MXT().photo : (mkOf(m.id).ed || m.body || '')); setQuote(q); try { el.in.focus({ preventScroll: true }); } catch (e) { } }
  function mkDelete(m) {
    const a = AX(), mine = m.sender !== 'trainer', ov = ovNew();
    const sh = document.createElement('div'); sh.className = 'mgr-ds';
    const h = document.createElement('div'); h.className = 'mgr-dt'; h.textContent = a.ttl; sh.appendChild(h);
    const add = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls || ''; b.textContent = label; b.onclick = fn; sh.appendChild(b); };
    add(a.forMe, 'd', () => { mkSet(m.id, { me: 1 }); mkSend('del_me', m.id); closeAct(); mRender(); lRender(); });
    if (mine) add(a.forAll, 'd', () => { mkSet(m.id, { all: 1 }); mkSend('del_all', m.id); closeAct(); mRender(); lRender(); });   /* only YOUR messages can be deleted for everyone */
    add(a.cancel, '', closeAct);
    ov.appendChild(sh);
  }
  function mkPicker(m) {
    const ov = ovNew();
    const pk = document.createElement('div'); pk.className = 'mgr-pk';
    EMO.forEach(e => { const b = document.createElement('button'); b.type = 'button'; b.textContent = e; b.onclick = () => mkReact(m, e); pk.appendChild(b); });
    emojify(pk); ov.appendChild(pk);
  }
  /* tap = the reactions bar right under that message (no blur, the messages below simply move down) */
  function mkBar(m) {
    const mine = m.sender !== 'trainer', mk = mkOf(m.id), bar = document.createElement('div'); bar.className = 'mgr-eri'; bar.style.alignSelf = mine ? 'flex-end' : 'flex-start';
    ['👍', '❤️', '😂', '😮', '😢', '🙏'].forEach(e => { const x = document.createElement('button'); x.type = 'button'; x.textContent = e; if (mk.rt === e) x.className = 'on'; x.onclick = ev => { ev.stopPropagation(); mkReact(m, e); }; bar.appendChild(x); });
    const pl = document.createElement('button'); pl.type = 'button'; pl.className = 'pl'; pl.innerHTML = '<i class="fa-solid fa-plus"></i>'; pl.onclick = ev => { ev.stopPropagation(); mkPicker(m); }; bar.appendChild(pl);
    emojify(bar); return bar;
  }
  /* long press = the top bar: a pencil (edit, only your own messages) and a bin */
  function mkTop(m) {
    mkClose(); M.selId = m.id; M.erId = m.id; const mine = m.sender !== 'trainer';
    const tb = document.createElement('div'); tb.className = 'mgr-tb';
    const bt = (icon, fn, cls) => { const x = document.createElement('button'); x.type = 'button'; x.className = cls || ''; x.innerHTML = '<i class="fa-solid ' + icon + '"></i>'; x.onclick = fn; return x; };
    const L = document.createElement('div'); L.appendChild(bt('fa-xmark', mkClose));
    const R = document.createElement('div');
    if (mine && (!m.kind || m.kind === 'text')) R.appendChild(bt('fa-pen', () => mkEdit(m)));
    if (!mkOf(m.id).all) R.appendChild(bt('fa-reply', () => mkReply(m)));
    R.appendChild(bt('fa-trash', () => mkDelete(m), 'rd'));
    tb.append(L, R); el.pop.appendChild(tb); document.body.classList.add('thb-act'); mRender(); const br = el.list.querySelector('.mgr-eri'); if (br && br.scrollIntoView) br.scrollIntoView({ block: 'nearest' });
  }
  function mkEdit(m) {
    const cur = mkOf(m.id).ed || m.body || ''; mkClose();
    if (M.prevDraft == null) M.prevDraft = el.in.value;
    M.editId = m.id; el.in.value = cur; el.send.hidden = !cur.trim(); fitIn();
    el.quote.hidden = false; el.quote.querySelector('span').textContent = '✎ ' + cur;
    try { el.in.focus({ preventScroll: true }); } catch (e) { }
  }
  function mkApplyEdit() {
    const v = el.in.value.trim(); if (!v) return; const id = M.editId;
    mkSet(id, { ed: v, edAt: Date.now() }); mkSend('edit', id, null, v);
    el.in.value = M.prevDraft || ''; M.prevDraft = null; M.editId = null; el.send.hidden = !el.in.value.trim(); fitIn(); setQuote(''); mRender(); lRender();
  }
  function mAttach(b, m, mk) {
    if (String(M.selId) === String(m.id)) b.classList.add('sel');
    if (mk.rt || mk.rr) { const rx = document.createElement('div'); rx.className = 'mgr-rx'; rx.textContent = (mk.rr || '') + (mk.rt || ''); b.appendChild(rx); b.classList.add('hasrx'); }
    if (m._st || VIEW) return;
    let sx = 0, sy = 0, dx = 0, on = false, mv = false, lt = null;
    const lp = () => { b.dataset.lp = '1'; setTimeout(() => { delete b.dataset.lp; }, 600); mkTop(m); };
    b.addEventListener('touchstart', e => { if (e.touches.length !== 1 || (e.target.closest && e.target.closest('.mgr-vn'))) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; on = true; mv = false; b.style.transition = 'none'; clearTimeout(lt); lt = setTimeout(lp, 480); }, { passive: true });
    b.addEventListener('touchmove', e => { if (!on) return; const x = e.touches[0].clientX - sx, y = e.touches[0].clientY - sy; if (Math.abs(x) > 8 || Math.abs(y) > 8) clearTimeout(lt); if (!mv && Math.abs(y) > Math.abs(x)) { on = false; return; } if (x <= 0) { dx = 0; if (mv) b.style.transform = ''; return; } if (x > 8) mv = true; dx = Math.min(x, 90); if (mv) b.style.transform = 'translateX(' + dx + 'px)'; }, { passive: true });
    b.addEventListener('touchend', () => { clearTimeout(lt); if (!on && !mv) return; on = false; b.style.transition = 'transform .2s'; b.style.transform = ''; if (mv) { b.dataset.sw = '1'; setTimeout(() => { delete b.dataset.sw; }, 450); } if (dx >= 60 && !mkOf(m.id).all) mkReply(m); dx = 0; mv = false; }, { passive: true });
    b.addEventListener('touchcancel', () => { clearTimeout(lt); on = false; }, { passive: true });
    { let mx = 0, mm = false;   /* computer: drag the message to the right = reply */
      const mv2 = e => { const x = e.clientX - mx; if (x > 8) mm = true; dx = Math.max(0, Math.min(x, 90)); if (mm) b.style.transform = 'translateX(' + dx + 'px)'; };
      const up = () => { window.removeEventListener('mousemove', mv2); window.removeEventListener('mouseup', up); b.style.transition = 'transform .2s'; b.style.transform = ''; if (mm) { b.dataset.sw = '1'; setTimeout(() => { delete b.dataset.sw; }, 450); } if (dx >= 60 && !mkOf(m.id).all) mkReply(m); dx = 0; mm = false; };
      b.addEventListener('mousedown', e => { if (e.button !== 0 || (e.target.closest && e.target.closest('.mgr-vn,a,button,input'))) return; mm = false; dx = 0; mx = e.clientX; b.style.transition = 'none'; window.addEventListener('mousemove', mv2); window.addEventListener('mouseup', up); }); }
    b.addEventListener('contextmenu', e => { e.preventDefault(); if (!b.dataset.lp) lp(); });
    b.addEventListener('click', e => {
      if (b.dataset.sw || b.dataset.lp) return; if (e.target.closest && e.target.closest('a,.mgr-vn')) return;
      const now = Date.now();
      if (M.lastTap && String(M.lastTap.id) === String(m.id) && now - M.lastTap.t < 320) { M.lastTap = null; if (mkOf(m.id).rt !== '👌') mkReact(m, '👌'); else mkClose(); return; }   /* double tap = OK 👌 */
      M.lastTap = { id: m.id, t: now };   /* a single tap does nothing */
      if (M.erId != null || M.selId != null) mkClose();
    });
  }
  /* ---------- voice notes, WhatsApp style: play / pause, tap or drag the wave to move, 1x / 1.5x / 2x. The audio lives outside the bubble so a refresh never cuts it. ---------- */
  const AU = {};
  const auFmt = s => { s = Math.max(0, Math.round(isFinite(s) ? s : 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const auBars = id => { let h = 0; String(id).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return Array.from({ length: 30 }, () => { h = (h * 1664525 + 1013904223) >>> 0; return 22 + (h >>> 8) % 78; }); };
  function auOf(m) {
    let o = AU[m.id]; if (o && o.url === m.url) return o;
    const a = new Audio(); a.preload = 'metadata'; a.src = m.url; try { a.preservesPitch = true; } catch (e) { }
    o = AU[m.id] = { a, url: m.url, rate: 1, ui: null, dur: +(m.duration_s || m.dur || m.duration || 0) || 0 };
    a.addEventListener('loadedmetadata', () => { if (a.duration === Infinity) { const f = () => { a.removeEventListener('timeupdate', f); a.currentTime = 0; if (o.ui) o.ui.sync(); }; a.addEventListener('timeupdate', f); try { a.currentTime = 1e7; } catch (e) { } } });
    ['timeupdate', 'loadedmetadata', 'durationchange', 'play', 'pause', 'ended'].forEach(ev => a.addEventListener(ev, () => { if (ev === 'ended') a.currentTime = 0; if (o.ui) o.ui.sync(); }));
    return o;
  }
  function auPlayer(m) {
    const o = auOf(m), a = o.a, w = document.createElement('div'); w.className = 'mgr-vn';
    w.innerHTML = '<button type="button" class="mgr-vp" aria-label="play"><i class="fa-solid fa-play"></i></button><div class="mgr-vm"><div class="mgr-vw"></div><span class="mgr-vt">0:00</span></div><button type="button" class="mgr-vs">1x</button>';
    const btn = w.querySelector('.mgr-vp'), ic = btn.firstChild, wave = w.querySelector('.mgr-vw'), tm = w.querySelector('.mgr-vt'), sp = w.querySelector('.mgr-vs');
    const bars = auBars(m.id).map(h => { const i = document.createElement('i'); i.style.height = h + '%'; wave.appendChild(i); return i; });
    const sync = () => {
      const d = (isFinite(a.duration) && a.duration > 0) ? a.duration : o.dur, k = d ? Math.round(a.currentTime / d * bars.length) : 0;
      bars.forEach((b, i) => b.classList.toggle('on', i < k));
      ic.className = 'fa-solid ' + (a.paused ? 'fa-play' : 'fa-pause');
      tm.textContent = auFmt(a.paused && a.currentTime === 0 ? d : a.currentTime);
      sp.textContent = o.rate + 'x';
    };
    o.ui = { sync }; a.playbackRate = o.rate; sync();
    btn.onclick = e => { e.stopPropagation(); if (a.paused) { Object.keys(AU).forEach(k => { if (AU[k] !== o) AU[k].a.pause(); }); a.playbackRate = o.rate; a.play().catch(() => { }); } else a.pause(); };
    sp.onclick = e => { e.stopPropagation(); o.rate = o.rate === 1 ? 1.5 : o.rate === 1.5 ? 2 : 1; a.playbackRate = o.rate; sync(); };
    const seek = e => { const r = wave.getBoundingClientRect(), d = (isFinite(a.duration) && a.duration > 0) ? a.duration : o.dur; if (!d) return; a.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * d; sync(); };
    let drag = false;
    wave.addEventListener('pointerdown', e => { drag = true; try { wave.setPointerCapture(e.pointerId); } catch (x) { } seek(e); });
    wave.addEventListener('pointermove', e => { if (drag) seek(e); });
    ['pointerup', 'pointercancel'].forEach(ev => wave.addEventListener(ev, () => { drag = false; }));
    return w;
  }
  function mBubble(m) {
    const b = document.createElement('div'), mine = m.sender !== 'trainer', t = MXT(), mk0 = mkOf(m.id);
    if ((mk0.all || mk0.me) && !VIEW) {
      b.className = 'mgr-b del' + (mine ? '' : ' in'); b.dataset.id = m.id;
      const tx0 = document.createElement('div'); tx0.className = 'mgr-t'; tx0.dir = 'auto'; tx0.innerHTML = '<i class="fa-solid fa-ban"></i> <span></span>'; tx0.lastChild.textContent = AX().del; b.appendChild(tx0);
      const mm0 = document.createElement('div'); mm0.className = 'mgr-m'; mm0.innerHTML = '<span></span>'; mm0.firstChild.textContent = mTime(m.created_at); b.appendChild(mm0);
      return b;
    }
    b.className = 'mgr-b' + (mine ? '' : ' in') + (mine && m.read_at ? ' seen' : ''); b.dataset.id = m.id;
    if (m.quote) { const qq = document.createElement('div'); qq.className = 'mgr-q'; qq.dir = 'auto'; qq.textContent = m.quote; b.appendChild(qq); }
    const tx = document.createElement('div'); tx.className = 'mgr-t'; tx.dir = 'auto';
    if (m.kind === 'audio' && /^(https?|blob):/i.test(m.url || '')) tx.appendChild(auPlayer(m));
    else if (m.kind === 'file' && /^(https?|blob):/i.test(m.url || '')) { const a = document.createElement('a'); a.className = 'mgr-file'; a.href = m.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.innerHTML = '<i class="fa-solid fa-file-pdf"></i><span dir="auto"></span>'; a.lastChild.textContent = m.body || 'PDF'; tx.appendChild(a); }
    else if (m.kind === 'image' && /^(https?|blob):/i.test(m.url || '')) { const a = document.createElement('a'); a.href = m.url; a.onclick = e => { e.preventDefault(); e.stopPropagation(); ivOpen(m.url, m); }; const im = document.createElement('img'); im.className = 'mgr-img'; im.loading = 'lazy'; im.alt = t.photo; im.src = m.url; a.appendChild(im); tx.appendChild(a); }
    else if (m.kind === 'link' || m.kind === 'audio' || m.kind === 'image') {
      const u = m.kind === 'link' ? m.body : m.url;
      if (/^https?:\/\//i.test(u || '')) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = m.kind === 'link' ? u : (m.kind === 'audio' ? t.voice : t.photo); tx.appendChild(a); }
      else tx.textContent = m.body || '';
    } else if (!(mk0.ed && (!m.kind || m.kind === 'text'))) mLinkify(tx, m.body);
    if (mk0.ed && (!m.kind || m.kind === 'text')) mLinkify(tx, mk0.ed);
    b.appendChild(tx);
    const mm = document.createElement('div'); mm.className = 'mgr-m';
    mm.innerHTML = '<span></span>' + (mine ? mDots(m) : '');
    mm.firstChild.textContent = mTime(m.created_at) + (mk0.ed ? ' · ' + AX().edited : ''); b.appendChild(mm);
    if (VIEW && (mk0.all || mk0.me)) { b.style.opacity = '.7'; b.style.outline = '1.5px dashed #ef4444'; const dx = document.createElement('div'); dx.style.cssText = 'font:700 11px Cairo,Inter,sans-serif;color:#ef4444;margin-top:3px'; dx.textContent = mk0.all ? '🗑 محذوفة (عند الجميع)' : '🗑 محذوفة (عند الطالب)'; b.appendChild(dx); }
    mAttach(b, m, mk0);
    if (m._st === 'fail') { b.style.cursor = 'pointer'; b.onclick = () => { m._st = 'pending'; m.created_at = new Date().toISOString(); mRender(); mPost(m); }; }   /* tap a red message = try again */
    return b;
  }
  function mRender() {
    if (!el.list) return;
    const l = el.list, atEnd = l.scrollHeight - l.scrollTop - l.clientHeight < 80 || !M.loaded; let day = '';
    l.innerHTML = '';
    M.msgs.forEach(m => {
      const k = mDayKey(m.created_at);
      if (k !== day) { day = k; const d = document.createElement('div'); d.className = 'mgr-day'; d.textContent = mDayLabel(m.created_at); l.appendChild(d); }
      l.appendChild(mBubble(m));
      if (String(M.erId) === String(m.id)) l.appendChild(mkBar(m));
    });
    emojify(l); M.loaded = true; if (atEnd) l.scrollTop = l.scrollHeight; updatePill();
  }
  /* the number on the Messenger button = how many PEOPLE sent something not read yet (not how many messages) */
  function mBadge() {
    toParent({ type: 'thabit-messenger-badge', count: new Set(mUnreadList().map(x => x.sender_id || 'trainer')).size });
    const b = document.getElementById('mgrNum'); if (!b) return;
    const n = new Set(mUnreadList().map(x => x.sender_id || 'trainer')).size;
    const txt = n > 99 ? '99+' : (n ? String(n) : '');
    if (b.textContent !== txt) { b.textContent = txt; b.classList.remove('bump'); void b.offsetWidth; if (n) b.classList.add('bump'); }
    b.classList.toggle('on', n > 0); b.classList.toggle('l2', txt.length > 1);
  }
  /* WhatsApp style: when the newest thing in the chat is a reaction, the list line says who reacted to what */
  function reactPrev(last, name) {
    const q = M.lr; if (!q || !last || !(String(q.at) > String(last.created_at))) return '';
    const m = (M.msgs || []).find(x => String(x.id) === q.id), t = m ? (m.kind === 'audio' ? MXT().voice : m.kind === 'image' ? MXT().photo : String(m.body || '')) : '', sn = t.length > 28 ? t.slice(0, 28) + '…' : t, en = !(typeof lang === 'string' && lang !== 'en');
    return (q.mine ? (en ? 'You' : 'أنت') : name) + (en ? ' reacted ' : ' تفاعل ') + q.emoji + (en ? ' to “' : ' على «') + sn + (en ? '”' : '»');
  }
  function mCellTime(iso) {
    const k = mDayKey(iso), now = Date.now();
    if (k === mDayKey(new Date(now).toISOString())) return mTime(iso);
    if (k === mDayKey(new Date(now - 864e5).toISOString())) return MXT().yest;
    try { return new Date(iso).toLocaleDateString(mLoc(), { day: 'numeric', month: 'numeric', year: '2-digit', timeZone: mTz() }); } catch (e) { return k; }
  }
  /* the list: the trainer first (bold when something is unread), then a "soon" cell */
  function lRender() {
    if (!el.cells) return; const t = MYT(), last = M.msgs[M.msgs.length - 1], un = mUnreadList().length; el.empty.textContent = t.pick;
    if (A) return aCells();
    let prev = '', tm = '';
    if (last) { prev = last.kind === 'audio' ? MXT().voice : last.kind === 'image' ? MXT().photo : (last.body || ''); tm = mCellTime(last.created_at); }
    if (last && !VIEW && (mkOf(last.id).all || mkOf(last.id).me)) prev = AX().del;
    { const rp = reactPrev(last, TN()); if (rp) prev = rp; }
    const dr = mDraft(); if (dr) { prev = dr.replace(/\s+/g, ' '); tm = ''; }
    el.cells.dir = (typeof lang === 'string' && lang === 'en') ? 'ltr' : 'rtl';
    el.cells.innerHTML = `<button type="button" class="mgr-cell${un ? ' unr' : ''}${M.view === 'chat' ? ' sel' : ''}" data-open>
        <span class="mgr-ca mgr-logo"></span>
        <span class="mgr-cb"><span class="mgr-c1"><b dir="auto">${esc(TN())}</b><em>${esc(tm)}</em></span>
          <span class="mgr-c2">${!dr && last && last.sender !== 'trainer' ? mDots(last) : ''}<span class="mgr-cp" dir="auto">${dr ? `<i class="mgr-dr">${DLB()}: </i>` : ''}${esc(prev)}</span>${un ? `<span class="mgr-cn">${un}</span>` : ''}</span></span></button>`;
    el.cells.querySelector('[data-open]').onclick = () => setView('chat');
  }
  /* ---------- trainer panel only: the students list and switching between conversations ---------- */
  const aInitial = n => String(n || '').trim().charAt(0).toUpperCase();
  function aCells() {
    el.cells.dir = lang === 'en' ? 'ltr' : 'rtl';
    const list = A.list(), keep = el.cells.scrollTop;
    el.cells.innerHTML = list.map((c, i) => {
      const last = c.last; let prev = '', tm = '', dr = '';
      if (last) { prev = last.kind === 'audio' ? MXT().voice : last.kind === 'image' ? MXT().photo : (last.body || ''); tm = mCellTime(last.created_at); }
      try { dr = localStorage.getItem('thabit_mdraft:' + String(c.id).slice(0, 16)) || ''; } catch (e) { }
      if (A.cur && A.cur.id === c.id) { const rp = reactPrev(last, c.name); if (rp) prev = rp; }
      if (dr) { prev = dr.replace(/\s+/g, ' '); tm = ''; }
      return `<button type="button" class="mgr-cell${c.un ? ' unr' : ''}${A.cur && A.cur.id === c.id ? ' sel' : ''}" data-i="${i}"><span class="mgr-ca">${esc(aInitial(c.name))}</span>
        <span class="mgr-cb"><span class="mgr-c1"><b dir="auto">${esc(c.name)}</b><em>${esc(tm)}</em></span>
        <span class="mgr-c2">${!dr && last && last.sender === 'trainer' ? mDots(last) : ''}<span class="mgr-cp" dir="auto">${dr ? `<i class="mgr-dr">${DLB()}: </i>` : ''}${esc(prev)}</span>${c.un ? `<span class="mgr-cn">${c.un}</span>` : ''}</span></span></button>`;
    }).join('');
    el.cells.scrollTop = keep;
    el.cells.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => aOpen(list[+b.dataset.i]); });
  }
  function aReset() {
    recStop(true); mkClose(); setQuote(''); el.att.hidden = true;
    Object.keys(AU).forEach(k => { AU[k].a.pause(); });
    if (A.cur) A.stash[A.cur.id] = M.msgs.filter(x => x._st);   /* messages still on their way stay with their own conversation */
    Object.assign(M, { msgs: [], sig: '', fetched: false, loaded: false, mk: null, mkAt: 0, mkOff: 0, editId: null, prevDraft: null, peerOnline: false, busy: false, lastPoll: 0 });
    FOLDER = null; A.cur = null; el.list.innerHTML = ''; el.pill.hidden = true;
  }
  function aOpen(c) {
    if (A.cur && A.cur.id === c.id) return setView('chat');
    aReset(); A.cur = { id: c.id, name: c.name }; M.msgs = (A.stash[c.id] || []).slice();
    el.in.value = mDraft(); el.send.hidden = !el.in.value.trim(); fitIn();
    setView('chat'); mLoad(); ping();
  }
  const mgrPhone = () => matchMedia('(max-width:820px) and (pointer:coarse)').matches;
  const mRenderAll = () => { mBadge(); lRender(); mRender(); };
  const mSig = a => a.filter(x => !x._st).map(x => x.id + ':' + (x.read_at ? 1 : 0) + (x.delivered_at ? 1 : 0)).join(',') + '|' + (M.peerOnline ? 1 : 0);
  const nearEnd = () => !el.list || el.list.scrollHeight - el.list.scrollTop - el.list.clientHeight < 80;
  function updatePill() {
    if (!el.pill) return; const n = mUnreadList().length;
    const on = n > 0 && M.view === 'chat' && !nearEnd();
    el.pill.hidden = !on; if (on) el.pill.textContent = MYT().nw(n);
  }
  function mSeen() { mMarkRead(); updatePill(); }
  /* the trainer's messages count as read only while his conversation is open AND you reached the newest message */
  function mMarkRead() {
    if (VIEW || !tok() || M.mode !== 'open' || M.view !== 'chat') return;
    if (document.hidden || !nearEnd()) { updatePill(); return; }   /* open but not scrolled down to it: NOT read, the "New message" button shows instead */
    const un = mUnreadList(); if (!un.length) return;
    rpc('trainee_msg_mark_read', { p_token: tok() }).then(r => {
      if (r && r.ok === false) return;
      const now = new Date().toISOString(); un.forEach(x => { x.read_at = now; }); M.sig = mSig(M.msgs); mRenderAll();
    }).catch(() => null);
  }
  async function mLoad() {
    if (M.busy || !tok()) return; M.busy = true; const who = tok();
    try {
      if (A && !A.cur) { await A.loadAll().catch(() => null); if (!A.cur) lRender(); return; }
      const r = await rpc('trainee_msg_list', { p_token: who, p_after: 0 }).catch(() => null);
      if (tok() !== who) return;
      if (r && r.ok && Array.isArray(r.messages)) {
        const sig = mSig(r.messages);
        if (sig !== M.sig || !M.fetched) { M.msgs = r.messages.concat(M.msgs.filter(x => x._st)); M.sig = sig; M.fetched = true; mRenderAll(); }
        mMarkRead(); mkPull();
      }
    } finally { M.busy = false; }
  }
  function setView(v) {
    if (A && v === 'chat' && !A.cur) v = 'list';
    if (A && v === 'list' && A.cur) { aReset(); M.view = v; mLoad(); }
    M.view = v; if (!el.pop) return; el.pop.dataset.view = v;
    el.title.textContent = MYT().title; el.cname.textContent = TN();
    if (A && A.cur) { const h = el.pop.querySelector('.mgr-hav'); h.classList.remove('mgr-logo'); h.classList.add('mgr-ca'); h.textContent = aInitial(A.cur.name); }
    lRender();
    if (v === 'chat' && mgrPhone() && M.view0 !== 'chat') subPush();
    M.view0 = v;
    if (v === 'chat') { mRender(); el.list.scrollTop = el.list.scrollHeight; if (!mgrPhone()) setTimeout(() => { try { el.in.focus({ preventScroll: true }); } catch (e) { } }, 60); mMarkRead(); }
    updatePill();
  }
  function setMode(m) {
    if (m !== 'open') { toParent({ type: 'thabit-close-page', page: 'messenger' }); m = 'open'; M.view = M.nested ? M.view : 'list'; }
    build(); const was = M.mode; M.mode = m; M.susp = false;
    el.pop.style.display = m === 'open' ? 'flex' : 'none';
    if (m !== 'open') { el.att.hidden = true; clearInterval(M.timer); M.timer = null; }
    if (m === 'open') {
      setView(M.view || 'list');
      if (was !== 'open') { mLoad(); clearInterval(M.timer); M.timer = setInterval(() => { if (document.hidden) return; const gap = M.view === 'chat' ? 1500 : 5000; if (Date.now() - (M.lastPoll || 0) >= gap - 50) { M.lastPoll = Date.now(); mLoad(); } }, 500); }   /* chat open = a check every 1.5s (a new message shows up almost at once); the list = every 5s */
    }
  }
  function setQuote(s) {
    if (!s && M.editId) { M.editId = null; if (M.prevDraft != null) { el.in.value = M.prevDraft; M.prevDraft = null; fitIn(); el.send.hidden = !el.in.value.trim(); } }
    M.quote = s || ''; el.quote.hidden = !M.quote; el.quote.querySelector('span').textContent = M.quote; emojify(el.quote.querySelector('span'));
  }
  async function mPost(tmp) {
    const media = tmp.kind === 'audio' || tmp.kind === 'image' || tmp.kind === 'file', who = tok();
    if (media && !tmp.path && tmp.blob) { tmp._up = true; for (let k = 0; k < 3 && !tmp.path; k++) { try { tmp.path = await mUpload(tmp.blob, tmp.ext, who); } catch (e) { tmp.path = null; if (k < 2) await new Promise(z => setTimeout(z, 1200 * (k + 1))); } } tmp._up = false; }   /* a weak connection is retried quietly before anything turns red */
    let r = null; for (let k = 0; k < 2 && !(r && r.ok) && !(media && !tmp.path); k++) r = await rpc('trainee_msg_send', { p_token: who, p_kind: tmp.kind || 'text', p_body: media ? null : tmp.body, p_path: media ? tmp.path : null, p_duration: tmp.dur || null, p_quote: tmp.quote || null }).catch(() => null);
    if (tok() !== who) {   /* the trainer moved to another conversation while this was sending */
      if (r && r.ok) A.stash[who] = (A.stash[who] || []).filter(x => x !== tmp); else { tmp._st = 'fail'; itToast(MXT().fail); }
      return;
    }
    const i = M.msgs.indexOf(tmp);
    if (r && r.ok && r.message && !r.message.url && r.message.media_path) r.message.url = SB + '/storage/v1/object/public/' + (r.message.media_bucket || 'messenger') + '/' + r.message.media_path;
    if (r && r.ok && r.message) { if (i >= 0) M.msgs.splice(i, 1); if (!M.msgs.some(x => x.id === r.message.id)) M.msgs.push(r.message); if (tmp.kind === 'image' && r.message.url && typeof window.thEv === 'function') window.thEv('messenger', 'send_image', 'بعت صورة في المرسال', { url: r.message.url }); }
    else { tmp._st = 'fail'; itToast(MXT().fail); }          /* stays in the chat with a red dot; tap it to send again */
    M.sig = mSig(M.msgs); M.loaded = false; mRenderAll();
  }
  function sendMsg() {
    if (M.editId) return mkApplyEdit();
    const v = el.in.value.trim(); if (!v) return;
    const isLink = LINK_ONLY.test(v);
    const tmp = { id: 't' + Date.now() + Math.random().toString(36).slice(2, 6), sender: 'trainee', kind: isLink ? 'link' : 'text', body: isLink ? asUrl(v) : v, quote: M.quote || null, created_at: new Date().toISOString(), _st: 'pending' };
    M.msgs.push(tmp); el.in.value = ''; el.send.hidden = true; mDraftSet(''); fitIn(); setQuote(''); M.loaded = false; mRenderAll();
    setTimeout(() => { if (tmp._st === 'pending') mRender(); }, 1600);   /* still not sent after 1.6s -> the dot turns red */
    mPost(tmp);
  }
  /* ---------- attachments: voice notes, photos and links. Files go to storage bucket messenger/<student folder>/, the message row to trainee_messages (counted in the student's storage) ---------- */
  let FOLDER = null;
  const RT = () => ({ en: { deny: 'Allow the microphone to record', big: 'File is too big (max 50 MB)', bad: 'That link is not valid' }, ar: { deny: 'اسمح بالميكروفون عشان تسجّل', big: 'الملف كبير (أقصى حاجة 50 ميجا)', bad: 'اللينك ده مش صح' }, eg: { deny: 'اسمح للمايك عشان تسجّل', big: 'الملف كبير (أقصى حاجة 50 ميجا)', bad: 'اللينك ده مش مظبوط' } }[(typeof lang === 'string' && lang) || 'en'] || {});
  async function mFolder(who) { if (FOLDER && !A) return FOLDER; const r = await rpc('trainee_msg_folder', { p_token: who || tok() }).catch(() => null); const ok = typeof r === 'string' && /^[0-9a-f]{32}$/.test(r); if (A) return ok ? r : null; if (ok) FOLDER = r; return FOLDER; }
  async function mUpload(blob, ext, who) {
    const f = await mFolder(who); if (!f) throw new Error('auth');
    const path = f + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
    const r = await fetch(`${SB}/storage/v1/object/messenger/${path}`, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': blob.type || 'application/octet-stream', 'x-upsert': 'false' }, body: blob });
    if (!r.ok) throw new Error('upload'); return path;
  }
  function mSendMedia(kind, extra) {
    if (VIEW) return;
    const tmp = Object.assign({ id: 't' + Date.now() + Math.random().toString(36).slice(2, 6), sender: 'trainee', kind, quote: M.quote || null, created_at: new Date().toISOString(), _st: 'pending' }, extra);
    M.msgs.push(tmp); setQuote(''); M.loaded = false; mRenderAll(); el.list.scrollTop = el.list.scrollHeight;
    setTimeout(() => { if (tmp._st === 'pending') mRender(); }, 1600);
    mPost(tmp);
  }
  /* photos: big ones are shrunk to 1600px JPEG first so they load fast and take less storage */
  function mShrink(file) {
    return new Promise(res => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 600 * 1024) return res(file);
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => res(b && b.size < file.size ? b : file), 'image/jpeg', 0.85); };
      im.onerror = () => { URL.revokeObjectURL(u); res(file); }; im.src = u;
    });
  }
  function mFile(file) {
    if (!file || !(/pdf$/i.test(file.type) || /\.pdf$/i.test(file.name || ''))) return;
    if (file.size > 50 * 1024 * 1024) { itToast(RT().big); return; }
    mSendMedia('file', { blob: file, ext: 'pdf', body: String(file.name || 'file.pdf').slice(0, 200), url: URL.createObjectURL(file) });
  }
  /* photo viewer: opens over the chat, pinch / wheel / double-tap to zoom, tap outside the photo or Back closes it */
  const IV = { el: null, s: 1, x: 0, y: 0 };
  function ivApply() { IV.el.querySelector('img').style.transform = `translate(${IV.x}px,${IV.y}px) scale(${IV.s})`; }
  function ivOpen(url, m) {
    if (!IV.el) {
      IV.el = document.createElement('div'); IV.el.className = 'mgr-iv'; IV.el.innerHTML = '<div class="mgr-ivc"><div class="im"><img alt=""></div></div>'; document.body.appendChild(IV.el);
      const im = IV.el.querySelector('img'), pts = new Map(); let d0 = 0, s0 = 1, lx = 0, ly = 0, moved = false, lastTap = 0;
      IV.el.addEventListener('click', e => { if (!e.target.closest('.mgr-ivc') && !moved) ivClose(true); });
      IV.el.addEventListener('wheel', e => { e.preventDefault(); IV.s = Math.min(6, Math.max(1, IV.s * (e.deltaY < 0 ? 1.15 : 0.87))); if (IV.s === 1) IV.x = IV.y = 0; ivApply(); }, { passive: false });
      im.addEventListener('pointerdown', e => { try { im.setPointerCapture(e.pointerId); } catch (x) { } pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false; lx = e.clientX; ly = e.clientY; if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); s0 = IV.s; } });
      im.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2) { const [a, b] = [...pts.values()]; IV.s = Math.min(6, Math.max(1, s0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / (d0 || 1))); moved = true; }
        else if (IV.s > 1) { IV.x += e.clientX - lx; IV.y += e.clientY - ly; moved = true; }
        lx = e.clientX; ly = e.clientY; if (IV.s === 1) IV.x = IV.y = 0; ivApply(); });
      const up = e => { pts.delete(e.pointerId); if (!moved && pts.size === 0) { const t = Date.now(); if (t - lastTap < 300) { IV.s = IV.s > 1 ? 1 : 2.5; IV.x = IV.y = 0; ivApply(); } lastTap = t; } setTimeout(() => { moved = false; }, 0); };
      im.addEventListener('pointerup', up); im.addEventListener('pointercancel', up);
    }
    IV.m = m || null;
    IV.s = 1; IV.x = IV.y = 0; IV.el.querySelector('img').src = url; ivApply(); IV.el.classList.add('on'); subPush();
  }
  function ivClose(byUi) { if (!IV.el || !IV.el.classList.contains('on')) return false; IV.el.classList.remove('on'); if (byUi) subPop(); return true; }
  /* Back steps: the photo closes first, then (phone) the chat goes back to the list, then the app's own Back takes over */
  function subPush() { if (!A) toParent({ type: 'thabit-sub-push' }); }
  function subPop() { if (!A) toParent({ type: 'thabit-sub-pop' }); }
  window.thSubBack = () => { if (ivClose(false)) return true; if (M.view === 'chat' && mgrPhone()) { M.nested = false; setView('list'); return true; } return false; };
  async function mPhoto(file) {
    if (!file || !/^image\//.test(file.type)) return;
    if (file.size > 50 * 1024 * 1024) { itToast(RT().big); return; }
    const b = await mShrink(file), ext = b.type === 'image/jpeg' ? 'jpg' : (b.type.split('/')[1] || 'img').replace(/[^a-z0-9]/g, '').slice(0, 5) || 'img';
    mSendMedia('image', { blob: b, ext, url: URL.createObjectURL(b) });
  }
  /* a message that is only a link is saved as a link; links inside normal text are clickable too */
  const LINK_ONLY = /^(https?:\/\/|www\.)[^\s]+$/i;
  const asUrl = v => /^https?:\/\//i.test(v) ? v : 'https://' + v;
  function mLinkify(box, text) {
    String(text || '').split(/((?:https?:\/\/|www\.)[^\s<>"]+)/gi).forEach((part, i) => {
      if (!part) return;
      if (i % 2 === 0) return box.appendChild(document.createTextNode(part));
      const tail = (part.match(/[.,!?:;)\]،؟]+$/) || [''])[0], u = part.slice(0, part.length - tail.length), a = document.createElement('a');
      a.href = asUrl(u); a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = u; box.appendChild(a);
      if (tail) box.appendChild(document.createTextNode(tail));
    });
  }
  /* pasting a picture (a screenshot, a copied image): show it first, send only after a tap */
  const PV = { en: ['Send this picture?', 'Send', 'Cancel'], ar: ['إرسال هذه الصورة؟', 'إرسال', 'إلغاء'], eg: ['تبعت الصورة دي؟', 'ابعت', 'إلغاء'] };
  function mPreview(files) {
    const c = PV[lang] || PV.en, ov = ovNew(), urls = files.map(f => URL.createObjectURL(f));
    ov.style.cssText = 'position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(2,6,23,.82)';
    const box = document.createElement('div'); box.className = 'mgr-pv'; box.style.cssText = 'max-width:340px;width:100%;max-height:100%;overflow:auto;box-sizing:border-box;padding:14px;border-radius:18px;background:#202c33;color:#e9edef;text-align:center';
    const h = document.createElement('div'); h.dir = 'auto'; h.textContent = c[0]; h.style.cssText = 'font-weight:700;margin-bottom:10px'; box.appendChild(h);
    urls.forEach(u => { const im = document.createElement('img'); im.src = u; im.alt = ''; im.style.cssText = 'display:block;max-width:100%;max-height:48vh;margin:0 auto 10px;border-radius:12px'; box.appendChild(im); });
    const cap = document.createElement('input'); cap.type = 'text'; cap.dir = 'auto'; cap.placeholder = 'Description (optional)'; cap.style.cssText = 'width:100%;box-sizing:border-box;margin:0 0 10px;padding:9px 12px;border:0;border-radius:12px;background:rgba(148,163,184,.22);color:inherit;font:inherit;font-size:14px'; box.appendChild(cap);
    const done = () => { closeOv(); urls.forEach(u => URL.revokeObjectURL(u)); };
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;justify-content:center';
    [[c[1], 'data-yes', 'rgb(31,182,255)', '#06283d', () => { const cp = cap.value.trim(); done(); files.forEach(f => (/^image\//.test(f.type) ? mPhoto(f) : mFile(f))); if (cp) setTimeout(() => { el.in.value = cp; sendMsg(); }, 60); }], [c[2], 'data-no', 'rgba(148,163,184,.25)', '#e9edef', done]].forEach(x => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.setAttribute(x[1], ''); b.style.cssText = 'flex:1;border:0;border-radius:12px;padding:11px;cursor:pointer;font:800 14px Cairo,Inter,sans-serif;background:' + x[2] + ';color:' + x[3]; b.onclick = x[4]; row.appendChild(b);
    });
    box.appendChild(row); ov.appendChild(box);
  }
  function mOnPaste(e) {
    const dt = e.clipboardData; if (!dt || VIEW || M.editId) return;
    let files = [...(dt.items || [])].filter(x => x.kind === 'file' && /^image\//.test(x.type)).map(x => x.getAsFile()).filter(Boolean);
    if (!files.length) files = [...(dt.files || [])].filter(f => /^image\//.test(f.type));
    if (!files.length) return;   /* text and links paste normally into the field */
    e.preventDefault(); mPreview(files);
  }
  /* voice notes: tap the mic to start, tap it again (now a send arrow) to send, the trash cancels. 10 minutes at most */
  const RC = { rec: null, chunks: [], t0: 0, timer: null, cancel: false };
  async function recStart() {
    if (VIEW) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { itToast(RT().deny); return; }
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { itToast(RT().deny); return; }
    const mt = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
    let r; try { r = new MediaRecorder(st, mt ? { mimeType: mt, audioBitsPerSecond: 32000 } : undefined); } catch (e) { st.getTracks().forEach(x => x.stop()); itToast(RT().deny); return; }
    RC.rec = r; RC.chunks = []; RC.cancel = false; RC.t0 = Date.now();
    try { const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(st).connect(an); const buf = new Uint8Array(an.fftSize), lv = el.rec.querySelector('[data-lv]'); lv.textContent = '';
      RC.wv = setInterval(() => { an.getByteTimeDomainData(buf); let m = 0; for (let k = 0; k < buf.length; k++) m = Math.max(m, Math.abs(buf[k] - 128)); const u = document.createElement('u'); u.style.height = Math.max(3, Math.min(26, m / 128 * 60)) + 'px'; lv.appendChild(u); while (lv.children.length > 60) lv.firstChild.remove(); lv.scrollLeft = 1e5; }, 80); RC.ac = ac; } catch (e) { }
    r.ondataavailable = e => { if (e.data && e.data.size) RC.chunks.push(e.data); };
    r.onstop = () => {
      st.getTracks().forEach(x => x.stop()); clearInterval(RC.wv); try { RC.ac && RC.ac.close(); } catch (e) { } RC.ac = null; const dur = Math.round((Date.now() - RC.t0) / 1000); recUi(false);
      if (RC.cancel || !RC.chunks.length || dur < 1) return;
      const type = (r.mimeType || mt || 'audio/webm').split(';')[0], blob = new Blob(RC.chunks, { type });
      mSendMedia('audio', { blob, ext: /mp4/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm', dur, url: URL.createObjectURL(blob) });
    };
    r.start(250); recUi(true);
  }
  function recStop(cancel) { if (!RC.rec || RC.rec.state === 'inactive') return; RC.cancel = !!cancel; RC.rec.stop(); }
  function recUi(on) {
    el.comp.classList.toggle('rec', on); el.rec.hidden = !on; el.rx.hidden = !on;
    el.mic.innerHTML = on ? '<i class="fa-solid fa-paper-plane"></i>' : '<i class="fa-solid fa-microphone"></i>';
    clearInterval(RC.timer);
    if (on) { const tick = () => { const s = (Date.now() - RC.t0) / 1000; el.rec.querySelector('b').textContent = auFmt(s); if (s >= 600) recStop(false); }; tick(); RC.timer = setInterval(tick, 250); }
  }
  /* ---------- my account + groups + people cards (students only) ---------- */
  const XA = { en: { acc: 'My account', grp: 'Groups', nm: 'Name', bio: 'About me', save: 'Save', ph: 'Change photo', saved: 'Saved ✓', none: 'No groups yet', closed: 'Closed', pin: 'Pinned', todo: 'Required', mark: 'Done ✓', undo: 'Undo', did: 'Done by', cant: 'Only admins can send here', gclosed: 'This group is closed', orig: 'Original name', def: 'To default', ren: 'Rename (only you see it)', fail: 'Failed, try again', menu: 'Menu', msg: 'Message', trainer: 'Trainer', hint: 'Your name and picture are visible to the group members' },
    ar: { acc: 'حسابي', grp: 'المجموعات', nm: 'الاسم', bio: 'نبذة عني', save: 'حفظ', ph: 'تغيير الصورة', saved: 'تم الحفظ ✓', none: 'لا توجد مجموعات بعد', closed: 'مقفولة', pin: 'مثبّتة', todo: 'مطلوب', mark: 'تم ✓', undo: 'تراجع', did: 'خلّصوا', cant: 'الإرسال هنا للمشرفين فقط', gclosed: 'المجموعة مقفولة', orig: 'الاسم الأصلي', def: 'To default', ren: 'تغيير الاسم (يظهر لك أنت فقط)', fail: 'حصلت مشكلة، جرّب تاني', menu: 'القائمة', msg: 'اكتب رسالة', trainer: 'المدرّب', hint: 'اسمك وصورتك بيظهروا لأعضاء المجموعة' } };
  XA.eg = XA.ar;
  const XT = () => XA[(typeof lang === 'string' && lang) || 'en'] || XA.en;
  const X = { me: null, panel: null, gtimer: null, g: null };
  const xUrl = u => /^(data:image\/|https:\/\/)/i.test(u || '') ? u : '';
  const xAv = (name, url, cls) => { const u = xUrl(url); return `<span class="xav ${cls || ''}"${u ? ` style="background-image:url(&quot;${esc(u)}&quot;)"` : ''}>${u ? '' : esc(String(name || '?').trim().charAt(0).toUpperCase())}</span>`; };
  const xTm = iso => { try { return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
  const xRtl = () => ((typeof lang === 'string' && lang) === 'en' ? 'ltr' : 'rtl');
  const xcss = document.createElement('style'); xcss.textContent = `
.mgr-xp{position:absolute;inset:0;z-index:30;display:none;flex-direction:column;background:#0f1b21;color:#ece8df}body.light-theme .mgr-xp{background:#f4f6f9;color:#0f172a}
.mgr-xp.on{display:flex}.mgr-xh{display:flex;align-items:center;gap:10px;padding:10px 12px;background:rgba(148,163,184,.14)}.mgr-xh b{flex:1;font-size:15px}
.mgr-xb{flex:1;overflow:auto;padding:14px}.xav{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;flex:none;border-radius:50%;background:#2a3942 center/cover no-repeat;color:#8696a0;font-weight:800;font-size:17px;overflow:hidden}.xav.big{width:112px;height:112px;font-size:46px}.xav.sm{width:28px;height:28px;font-size:13px}
.xrow{display:flex;align-items:center;gap:12px;width:100%;padding:10px 6px;border:0;border-bottom:1px solid rgba(148,163,184,.14);background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer}.xrow .xt{flex:1;min-width:0}.xrow b{display:block;font-size:14.5px}.xrow small{display:block;opacity:.65;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xmenu{position:absolute;top:48px;inset-inline-end:10px;z-index:40;min-width:160px;background:#1f2c34;color:#ece8df;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.4);padding:6px;display:none}.xmenu.on{display:block}body.light-theme .xmenu{background:#fff;color:#0f172a}
.xmenu button{display:flex;gap:10px;align-items:center;width:100%;padding:10px 12px;border:0;background:transparent;color:inherit;font:700 14px Cairo,Inter,sans-serif;border-radius:8px;cursor:pointer;text-align:start}.xmenu button:hover{background:rgba(148,163,184,.18)}
.xin{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,.3);background:rgba(148,163,184,.12);color:inherit;font:inherit;font-size:14px;margin:4px 0 12px}
.xbtn{border:0;border-radius:999px;padding:10px 22px;background:rgb(31,182,255);color:#06283d;font:800 14px Cairo,Inter,sans-serif;cursor:pointer}.xbtn.g{background:rgba(148,163,184,.2);color:inherit}
.xc{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.xg{direction:ltr;flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}.xm{display:flex;gap:6px;align-items:flex-end;max-width:92%}.xm.me{align-self:flex-end;flex-direction:row-reverse}
.xbub{padding:6px 9px;border-radius:10px;background:rgba(148,163,184,.2);font-size:14px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}.xm.me .xbub{background:#005c4b;color:#e9edef}
.xbub .xs{display:block;color:#34d399;font-weight:800;font-size:12px}.xbub .xi{display:block;font-size:10.5px;opacity:.6;margin-top:2px}.xbub .xtd{display:block;color:#34d399;font-size:12px;font-weight:800}.xbub .xdn{display:block;font-size:11.5px;opacity:.7;margin-top:4px}
.xbub button{margin-top:6px;border:0;border-radius:999px;padding:5px 14px;background:#34d399;color:#06283d;font:800 12px Cairo,Inter,sans-serif;cursor:pointer}.xbub button.u{background:rgba(148,163,184,.3);color:inherit}
.xpin{padding:6px 12px;background:rgba(148,163,184,.18);font-size:13px}.xfoot{padding:12px;text-align:center;opacity:.7;font-size:13px}
.mgr-comp.xc2{}`;
  document.head.appendChild(xcss);
  async function xMe() { if (X.me) return X.me; const r = await rpc('trainee_profile_get', { p_token: tok() }).catch(() => null); if (r && !r.message) X.me = r; return X.me || {}; }
  function xPanel(title, back) {
    if (!X.panel) { X.panel = document.createElement('div'); X.panel.className = 'mgr-xp'; el.pop.append(X.panel); }
    X.panel.dir = xRtl(); X.panel.classList.add('on');
    X.panel.innerHTML = `<div class="mgr-xh"><button type="button" class="mgr-hb" data-xb aria-label="back"><i class="fa-solid fa-arrow-${xRtl() === 'rtl' ? 'right' : 'left'}"></i></button><b dir="auto"></b></div><div class="mgr-xb"></div>`;
    X.panel.querySelector('b').textContent = title; X.panel.querySelector('[data-xb]').onclick = back || xClose;
    return X.panel.querySelector('.mgr-xb');
  }
  function xClose() { clearInterval(X.gtimer); X.gtimer = null; X.g = null; if (X.panel) X.panel.classList.remove('on'); }
  /* shrink a picked photo to a 320px square (centre crop) as a jpeg data URL: same format the dashboard uses */
  function xCrop(file) { return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const S = 320, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), k = Math.max(S / im.naturalWidth, S / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; x.fillStyle = '#000'; x.fillRect(0, 0, S, S); x.drawImage(im, (S - w) / 2, (S - h) / 2, w, h); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85)); }; im.onerror = () => { URL.revokeObjectURL(u); no(); }; im.src = u; }); }
  async function xAccount() {
    const t = XT(), body = xPanel(t.acc), me = await xMe(); let pic = me.avatar || '';
    body.innerHTML = `<div class="xc"><div data-av></div><button type="button" class="xbtn g" data-ph></button><input type="file" accept="image/*" hidden data-f>
      <div style="width:100%;text-align:start"><label style="font-size:12px;opacity:.7"></label><input class="xin" data-n maxlength="40" dir="auto"><label style="font-size:12px;opacity:.7"></label><textarea class="xin" data-b rows="3" maxlength="200" dir="auto"></textarea></div>
      <small style="opacity:.6"></small><button type="button" class="xbtn" data-s></button></div>`;
    const q = s => body.querySelector(s), ls = body.querySelectorAll('label');
    ls[0].textContent = t.nm; ls[1].textContent = t.bio; q('small').textContent = t.hint; q('[data-ph]').textContent = t.ph; q('[data-s]').textContent = t.save;
    q('[data-n]').value = me.nickname || me.name || ''; q('[data-b]').value = me.bio || '';
    const av = () => { q('[data-av]').innerHTML = xAv(me.name, pic, 'big'); }; av();
    q('[data-ph]').onclick = () => q('[data-f]').click();
    q('[data-f]').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const url = await xCrop(f); const ok = await rpc('trainee_set_avatar', { p_token: tok(), p_url: url }); if (ok === true) { pic = url; me.avatar = url; av(); itToast(t.saved); } else itToast(t.fail); } catch (er) { itToast(t.fail); } };
    q('[data-s]').onclick = async () => { const nn = q('[data-n]').value.trim(), r = await rpc('trainee_profile_save', { p_token: tok(), p_nickname: nn === me.name ? '' : nn, p_bio: q('[data-b]').value.trim() }).catch(() => null); if (r && !r.message) { me.nickname = nn; me.bio = q('[data-b]').value.trim(); itToast(t.saved); } else itToast(t.fail); };
  }
  /* tap a picture: the picture + the description, the name can be changed (private, only for the one who sees it) */
  async function xPerson(id) {
    const t = XT(), ov = document.createElement('div'); ov.className = 'mgr-ov'; ov.style.cssText = 'position:absolute;inset:0;z-index:60;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:20px';
    ov.onclick = e => { if (e.target === ov) ov.remove(); }; el.pop.append(ov);
    const p = await rpc('trainee_person', { p_token: tok(), p_id: id || null }).catch(() => null);
    if (!p || p.message) { ov.remove(); return; }
    const card = document.createElement('div'); card.className = 'xc'; card.dir = xRtl(); card.style.cssText = 'background:#1f2c34;color:#ece8df;border-radius:18px;padding:22px;max-width:320px;width:100%';
    const show = () => { card.innerHTML = `${xAv(p.name, p.avatar, 'big')}<b dir="auto" style="font-size:18px;${p.can_rename ? 'cursor:pointer' : ''}" data-nm>${esc(p.name)}${p.can_rename ? ' <i class="fa-solid fa-pen" style="font-size:12px;opacity:.6"></i>' : ''}</b>
      ${p.alias ? `<small style="opacity:.6">${esc(t.orig)}: ${esc(p.default_name)}</small>` : ''}${p.bio ? `<div dir="auto" style="opacity:.85;font-size:13.5px">${esc(p.bio)}</div>` : ''}`;
      if (p.can_rename) card.querySelector('[data-nm]').onclick = edit; };
    const edit = () => { card.innerHTML = `${xAv(p.name, p.avatar, 'big')}<small style="opacity:.7">${esc(t.ren)}</small><input class="xin" dir="auto" maxlength="40" value="${esc(p.name)}"><div><button class="xbtn" data-ok>${esc(t.save)}</button> ${p.alias ? `<button class="xbtn g" data-df>${esc(t.def)}</button>` : ''}</div>`;
      const inp = card.querySelector('input'), go = async v => { const r = await rpc('trainee_alias_set', { p_token: tok(), p_target: id, p_alias: v }).catch(() => null); if (r && r.message) return itToast(t.fail); const n = await rpc('trainee_person', { p_token: tok(), p_id: id }).catch(() => null); if (n && !n.message) Object.assign(p, n); show(); X.refresh && X.refresh(); };
      card.querySelector('[data-ok]').onclick = () => { const v = inp.value.trim(); go(v === p.default_name ? '' : v); }; const d = card.querySelector('[data-df]'); if (d) d.onclick = () => go('');
      inp.focus(); };
    show(); ov.append(card);
  }
  async function xGroups() {
    const t = XT(), body = xPanel(t.grp); body.style.padding = '4px 10px';
    const r = await rpc('trainee_groups', { p_token: tok() }).catch(() => null), gs = Array.isArray(r) ? r : [];
    if (!gs.length) { body.innerHTML = `<div class="xfoot">${esc(t.none)}</div>`; return; }
    body.innerHTML = gs.map((g, i) => `<button type="button" class="xrow" data-i="${i}">${xAv(g.name, g.avatar)}<span class="xt"><b dir="auto">${esc(g.name)}</b><small dir="auto">${g.closed ? esc(t.closed) : esc((g.last && g.last.body) || '')}</small></span></button>`).join('');
    body.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => xGroupChat(gs[+b.dataset.i]); });
  }
  async function xGroupChat(g) {
    const t = XT(), body = xPanel(g.name, () => { clearInterval(X.gtimer); X.gtimer = null; xGroups(); });
    body.style.cssText = 'display:flex;flex-direction:column;padding:0;overflow:hidden';
    body.innerHTML = `<div class="xpin" data-pin hidden></div><div class="xg" data-l></div><div class="xfoot" data-foot hidden></div><div class="mgr-comp" data-c hidden><textarea class="mgr-in" rows="1" dir="auto"></textarea><button type="button" class="mgr-ic mgr-send"><i class="fa-solid fa-paper-plane"></i></button></div>`;
    const q = s => body.querySelector(s), can = g.can_send && !g.closed, me = await xMe(); let pics = {}, adminPic = '', first = true, sig = '';
    q('textarea').placeholder = t.msg;
    if (can) q('[data-c]').hidden = false; else { q('[data-foot]').hidden = false; q('[data-foot]').textContent = g.closed ? t.gclosed : t.cant; }
    rpc('trainee_group_people', { p_token: tok(), p_group: g.id }).then(r => { if (r && !r.message) { pics = r.members || {}; adminPic = r.admin || ''; sig = ''; load(); } }).catch(() => { });
    const send = async () => { const ta = q('textarea'), v = ta.value.trim(); if (!v) return; ta.value = ''; const r = await rpc('trainee_group_send', { p_token: tok(), p_group: g.id, p_kind: 'text', p_body: v }).catch(() => null); if (r && r.message) { itToast(t.fail); ta.value = v; } load(); };
    q('.mgr-send').onclick = send;
    q('textarea').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); send(); } });
    async function load() {
      const ms = await rpc('trainee_group_msgs', { p_token: tok(), p_group: g.id, p_after: 0 }).catch(() => null); if (!Array.isArray(ms) || X.panel.querySelector('[data-l]') !== q('[data-l]')) return;
      const s = JSON.stringify(ms) + JSON.stringify(pics); if (s === sig) return; sig = s;
      const L = q('[data-l]'), end = first || L.scrollHeight - L.scrollTop - L.clientHeight < 80, pin = ms.filter(m => m.pinned);
      q('[data-pin]').hidden = !pin.length; if (pin.length) q('[data-pin]').textContent = '📌 ' + pin[pin.length - 1].body;
      L.innerHTML = ms.map(m => { const done = m.done_by || [], did = done.some(d => d.id === me.id), pic = m.admin ? adminPic : pics[m.sender_id];
        return `<div class="xm${m.mine ? ' me' : ''}">${m.mine ? '' : `<span data-p="${m.admin ? '' : esc(m.sender_id)}" data-a="${m.admin ? 1 : 0}" style="cursor:pointer">${xAv(m.sender, pic, 'sm')}</span>`}<div class="xbub" dir="auto">${m.mine ? '' : `<span class="xs">${esc(m.sender)}</span>`}${m.todo ? `<span class="xtd">✅ ${esc(t.todo)}</span>` : ''}${esc(m.body)}
          ${m.todo ? `${done.length ? `<span class="xdn">${esc(t.did)}: ${done.map(d => esc(d.name) + ' ' + xTm(d.at)).join(' · ')}</span>` : ''}${m.mine ? '' : `<button type="button" class="${did ? 'u' : ''}" data-td="${m.id}" data-on="${did ? 0 : 1}">${esc(did ? t.undo : t.mark)}</button>`}` : ''}
          <span class="xi">${m.pinned ? '📌 ' : ''}${xTm(m.at)}</span></div></div>`; }).join('');
      L.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => xPerson(b.dataset.a === '1' ? null : b.dataset.p); });
      L.querySelectorAll('[data-td]').forEach(b => { b.onclick = async () => { await rpc('trainee_group_todo_done', { p_token: tok(), p_msg: +b.dataset.td, p_on: b.dataset.on === '1' }).catch(() => null); sig = ''; load(); }; });
      if (end) L.scrollTop = L.scrollHeight; first = false;
    }
    X.refresh = () => { sig = ''; load(); }; load(); clearInterval(X.gtimer); X.gtimer = setInterval(() => { if (!document.hidden) load(); }, 4000);
  }
  function xMenuInit() {
    if (A || VIEW) return; const t = XT(), h = el.pop.querySelector('.mgr-h');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mgr-hb'; b.setAttribute('aria-label', t.menu); b.innerHTML = '<i class="fa-solid fa-ellipsis-vertical"></i>'; h.insertBefore(b, h.querySelector('[data-x]'));
    const m = document.createElement('div'); m.className = 'xmenu'; m.innerHTML = `<button type="button" data-a><i class="fa-regular fa-user"></i><span></span></button><button type="button" data-g><i class="fa-solid fa-user-group"></i><span></span></button>`;
    el.pop.append(m); const lab = () => { const t2 = XT(); m.querySelectorAll('span')[0].textContent = t2.acc; m.querySelectorAll('span')[1].textContent = t2.grp; m.dir = xRtl(); }; lab();
    b.onclick = e => { e.stopPropagation(); lab(); m.classList.toggle('on'); };
    el.pop.addEventListener('click', e => { if (!e.target.closest('.xmenu')) m.classList.remove('on'); });
    m.querySelector('[data-a]').onclick = () => { m.classList.remove('on'); xAccount(); };
    m.querySelector('[data-g]').onclick = () => { m.classList.remove('on'); xGroups(); };
    /* the trainer's picture: in the list, in the chat header (tap = the picture card) */
    rpc('trainee_person', { p_token: tok(), p_id: null }).then(p => { if (p && !p.message && xUrl(p.avatar)) { el.pop.classList.add('hasTp'); el.pop.style.setProperty('--tp', `url("${xUrl(p.avatar)}")`); } }).catch(() => { });
    el.pop.querySelector('.mgr-ch .mgr-hav').addEventListener('click', () => xPerson(null));
  }
  { const s = document.createElement('style'); s.textContent = '.hasTp .mgr-logo{background:var(--tp) center/cover no-repeat !important}'; document.head.appendChild(s); }
  function openMessenger(quote) { build(); M.nested = quote !== undefined; if (quote !== undefined) M.view = 'chat'; setMode('open'); if (quote !== undefined) setQuote(quote); }   /* Reply goes straight into the chat with the quote */
  window.thMessenger = {
    open: openMessenger, dock: () => leave(), close: () => askClose(),
    state: () => ({ open: M.mode === 'open', chat: M.view === 'chat' }),
    back: () => { if (M.view === 'chat') { M.nested = false; setView('list'); } },      /* chat -> the list */
    hide: () => { M.nested = false; setMode('closed'); },                              /* closes it, the typed draft stays */
    suspend: on => { if (!el.pop) return; if (on && M.mode === 'open') { M.susp = true; el.pop.style.display = 'none'; } else if (M.susp) { M.susp = false; if (M.mode === 'open') el.pop.style.display = 'flex'; } },
    name: () => TN(),
    msgs: () => M.msgs.slice(),
    reload: () => mLoad(), refresh: () => mRenderAll(),
    visible: () => M.mode === 'open' && !M.susp
  };
  /* presence: any sign of life (touch, mouse, key, scroll, copy...) in the last 10s = online. Never from the admin "view as" page. */
  let lastAct = Date.now();
  ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'keydown', 'scroll', 'wheel', 'click', 'input', 'copy', 'paste', 'focus'].forEach(ev => window.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  /* every 10s: tell the server whether the student is active, and learn whether the trainer is online */
  const ping = () => {
    if (VIEW || !tok() || document.hidden) return;
    const who = tok();
    rpc('trainee_presence_ping', { p_token: who, p_active: Date.now() - lastAct <= 10500 }).then(r => {
      if (r && r.ok && tok() === who) { const on = !!r.trainer_online; if (on !== M.peerOnline) { M.peerOnline = on; mRenderAll(); } }
    }).catch(() => null);
  };
  setTimeout(ping, 2000); setInterval(ping, 10000);
  setInterval(() => { if (M.mode === 'open' && M.view === 'chat') ping(); }, 3000);   /* chat open: online / read status refreshes every 3s instead of 10s */
  /* background check: the number on the button stays right even while the pop-up is closed */
  setTimeout(() => { if (!document.hidden) mLoad(); }, 1500);
  setInterval(() => { if (!document.hidden && M.mode !== 'open') mLoad(); }, 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) mLoad(); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && M.mode === 'open') leave(); }, true);

  /* ---------- page mode ---------- */
  const pcss = document.createElement('style');
  pcss.textContent = `html,body{margin:0;height:100%;overflow:hidden;font-family:Inter,Cairo,sans-serif}`;
  document.head.appendChild(pcss);
  window.addEventListener('message', e => {
    const d = e.data; if (!d) return;
    if (d.type === 'thabit-theme') applyTheme(d.theme === 'light');
    else if (d.type === 'thabit-messenger-quote') { window.thMessenger.open(String(d.quote || '')); }
  });
  /* the time zone follows the trainee's country: read the profile once, then repaint */
  if (!VIEW && tok()) rpc('trainee_dashboard', { p_token: tok() }).then(r => { if (r && r.profile) { D.profile = r.profile; try { window.thMessenger.refresh(); } catch (e) { } } }).catch(() => null);
  window.thMessenger.open();
  window.addEventListener('pageshow', () => { try { window.thMessenger.reload(); } catch (e) { } });
})();
  }
})();
