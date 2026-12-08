/* Thabit admin: curriculum editor (sidebar) + one student's place in it (profile / student menu).
   ThabitAdmin.openCurriculum()  ·  ThabitAdmin.openStudent(studentId) */
(function(){
'use strict';
if(window.ThabitAdmin)return;
let sh=null;
function boot(){
const host=document.createElement('div');host.id='thAdminHost';document.body.appendChild(host);sh=host.attachShadow({mode:'open'});
sh.innerHTML="<style>#fab{position:fixed;left:16px;bottom:16px;z-index:2147483000;padding:12px 18px;border-radius:999px;border:1px solid #f7c948;background:#161920;color:#fff;font:700 14px Cairo,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.4)}\n#ov{position:fixed;inset:0;z-index:2147483001;background:#0f1115;color:#ece8df;overflow:auto;font:600 14px/1.7 Cairo,system-ui,sans-serif;direction:rtl;text-align:start}\n.gone{border:1px dashed #b98a3a;border-radius:12px;padding:8px 10px;margin:8px 0;color:#e8c88a}\n[hidden]{display:none!important}main{max-width:760px;margin:auto;padding:16px 16px 40px}\ninput,select,textarea,button{font:inherit;color:inherit;background:#1b1e26;border:1px solid #333844;border-radius:10px;padding:7px 10px;box-sizing:border-box;max-width:100%}\nbutton{cursor:pointer}button.p{background:#ece8df;color:#15130f}textarea,.w{width:100%}\n.card,.box{background:#161920;border:1px solid #2a2f3a;border-radius:16px;padding:14px;margin:12px 0}a{color:#8ec8ff}\n.r{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0}.r>.g{flex:1;min-width:140px}small{opacity:.65}\n.part{border:1px solid #2a2f3a;border-radius:14px;padding:8px;margin:10px 0;background:#12141a}.row{display:flex;gap:8px;align-items:flex-start;margin:6px 0;padding-inline-start:8px}.row.it{padding-inline-start:24px}.row.it2{padding-inline-start:24px;opacity:.8}.g2{flex:1;min-width:0}.pc{flex:none;min-width:46px;text-align:center;background:#26402f;color:#bff0cd;border-radius:9px;padding:3px 6px;font-weight:800;direction:ltr;order:2}.row.it .pc{background:#2a2f3a;color:#cfd6e4}.chips{display:flex;gap:5px;flex-wrap:wrap;padding-inline-start:48px}.chip{background:#3b2f57;border-radius:999px;padding:1px 9px;font-size:12px}.cmp{padding-inline-start:48px;margin:6px 0}.ck{display:flex;gap:8px;align-items:center;margin:4px 0}.addb{margin:6px 0}\n#msg{position:sticky;bottom:8px;text-align:center}#msg:not(:empty){background:#26402f;border-radius:10px;padding:6px}</style><div id=\"ov\" hidden><main>\n<div class=\"r\"><h2 class=\"g\" id=\"ttl\" dir=\"auto\"></h2><button id=\"close\" type=\"button\">رجوع للوحة ✕</button></div>\n<div id=\"login\" class=\"card\" hidden><p>مش لاقي دخول شغال في اللوحة. ادخل بحساب الأدمن.</p><div class=\"r\"><input id=\"em\" type=\"email\" placeholder=\"Email\" class=\"g\"><input id=\"pw\" type=\"password\" placeholder=\"Password\" class=\"g\"><button class=\"p\" id=\"go\">دخول</button></div></div>\n<div id=\"app\" hidden><div id=\"view\"></div></div>\n<div id=\"msg\" role=\"status\"></div></main></div>";
['keydown','keyup','keypress'].forEach(t=>host.addEventListener(t,e=>e.stopPropagation()));

const URL_='https://vkfexceitwjmxncwceqb.supabase.co', KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI', DEF={"version":1,"levels":[{"key":"wood","name":{"ar":"المستوى الخشبي","en":"Wooden Level"},"desc":{"ar":"الأساس: الحروف والأصوات، وتركيب الكلمة من أصواتها.","en":"Foundation: letters and sounds, and building a word from them."},"milestones":[{"id":"wood1","name":"أسماء الحروف","weight":10},{"id":"wood2","name":"حروف العلة","weight":20},{"id":"wood3","name":"الأصوات الساكنة والمقاطع","weight":30},{"id":"wood4","name":"Digraphs","weight":20},{"id":"wood5","name":"أنماط حروف العلة","weight":20}]},{"key":"bronze","name":{"ar":"المستوى البرونزي","en":"Bronze Level"},"desc":{"ar":"القراءة والكتابة: تقرا نص جديد بنطق مفهوم، وتكتب اللي بتسمعه.","en":"Reading and writing: read a new text clearly and write what you hear."},"milestones":[{"id":"bronze1","name":"القراءة التوقيفية","weight":20},{"id":"bronze2","name":"الجمل القصيرة","weight":15},{"id":"bronze3","name":"القطع","weight":20},{"id":"bronze4","name":"الكتابة والتهجي","weight":20},{"id":"bronze5","name":"الإملاء","weight":20},{"id":"bronze6","name":"القاموس الشخصي","weight":5}]},{"key":"gold","name":{"ar":"المستوى الذهبي","en":"Gold Level"},"desc":{"ar":"رصف الجمل: تكوّن جملتك بنفسك وتسأل وتنفي وتحكي.","en":"Sentence building: make your own sentences, ask, deny and tell."},"milestones":[{"id":"gold1","name":"خريطة اللغة والضماير","weight":15},{"id":"gold2","name":"جملة الوصف (be)","weight":15},{"id":"gold3","name":"جملة الفعل","weight":10},{"id":"gold4","name":"أول جملة كاملة","weight":15},{"id":"gold5","name":"النفي والسؤال","weight":15},{"id":"gold6","name":"الماضي والمستقبل","weight":20},{"id":"gold7","name":"حروف الجر والربط","weight":10}]},{"key":"diamond","name":{"ar":"المستوى الألماسي","en":"Diamond Level"},"desc":{"ar":"الكلمات والمحادثة: تتكلم في مواضيع حياتك وترد في المواقف.","en":"Vocabulary and conversation: talk about your life and respond in real situations."},"milestones":[{"id":"diamond1","name":"الأفعال","weight":25},{"id":"diamond2","name":"الأسماء","weight":20},{"id":"diamond3","name":"الصفات","weight":10},{"id":"diamond4","name":"أدوات الحياة اليومية","weight":10},{"id":"diamond5","name":"المواضيع","weight":15},{"id":"diamond6","name":"المحادثة","weight":20}]},{"key":"legend","name":{"ar":"مستوى الأسطورة","en":"Legend Level"},"desc":{"ar":"أداء الصوت: النبرة والمشاعر وتقمص الشخصية.","en":"Voice acting: tone, emotions and becoming a character."},"milestones":[{"id":"legend1","name":"أدوات الصوت","weight":20},{"id":"legend2","name":"المشاعر الأساسية","weight":25},{"id":"legend3","name":"طبقات المشاعر","weight":15},{"id":"legend4","name":"التقمص","weight":25},{"id":"legend5","name":"مشهد من تأليفك","weight":15}]}],"system":[{"title":"الفكرة","body":"المستوى = موقع الطالب في المنهج (خلّص إيه)، مش تقييم قدرته. النسبة والانتقال بقرار المدرب. مفيش نقاط ولا معادلات. الالتزام (حضور ومهام) بيتسجل في الملف لوحده."},{"title":"المسارات","body":"الكامل (الأساسي). جمل عملية: الخشبي والبرونزي إجباري وينتهي في الذهبي، بإقرار من الطالب. المتخصص: اختياري بعد الأسطورة."},{"title":"الأسبوع والشهر","body":"3 أيام أساسية ويومين ورشة ويومين أجازة. آخر أسبوع في الشهر 3 أيام: مراجعة، اختبار مفاجئ، تسجيل."},{"title":"محطات: 🪵 الخشبي · الأصوات","body":"▸ أسماء الحروف10%\n\n- نطق أسماء الـ26 حرف صح\n- كتابة الشكل الكبير والصغير\n- التهجي بأسماء الحروف\n- ⭐ جانبي: Military alphabet\n\n▸ حروف العلة وأصواتها20%\n\n- الصوت القصير: cat · bed · sit · hot · cup\n- الحروف a e i o u وأحياناً y\n- وحرف y ساعات ساكن: yes\n- مقارنة مبدئية بالفتحة والكسرة والضمة\n\n▸ الحروف الساكنة والمقاطع30%\n\n- الصوت لوحده، ومع حرف علة، وفي آخر الكلمة\n- كلمات حقيقية: ba + n = ban\n- حرف C: غالباً صوت S قبل e i y، وغير كده K\n- حرف G: ساعات صوت J قبل e i y\n- واستثناءات: get · give\n- فروق مهمة للعربي: P/B و F/V\n\n▸ حرفين بصوت واحد (Digraphs)20%\n\n- sh · ch · ph\n- حرف th ليه صوتين: think · this\n- ng · ck · wh\n- النهايات: tion = «شَن»\n\n▸ أنماط حروف العلة20%إضافة مني\n\n- Magic e: cap → cape · bit → bite\n- فرق علة: ee · ea · ai · ay · oa · oo\n- علة بتنزلق، اسمها Diphthongs\n- زي: oi · oy · ou · ow\n- علة مع r: ar · er · ir · or · ur"},{"title":"محطات: 🥉 البرونزي · القراءة والكتابة","body":"▸ قراءة توقيفية للكلمات20%\n\n- حرف بحرف لحد حل الإشكالات\n- كلمات شاذة تتحفظ: the · one · said\n- ضغط الكلمة: Word stress ➕\n\n▸ قراءة جمل قصيرة15%\n\n- من كلمتين وبعدين أطول\n\n▸ قراءة قطع20%\n\n- من البطيء للأسرع\n- الدقة قبل السرعة\n\n▸ الكتابة والتهجي20%\n\n- كتابة كلمات الحصة: في المهاري أو الحصة الجاية\n- تهجي كل كلمة بأسماء الحروف\n- تحسين الخط\n\n▸ الإملاء (Dictation pad)20%\n\n- يسمع فيكتب\n- قديم متداخل مع الجديد\n\n▸ القاموس الشخصي5%\n\n- كل كلمة قراها تتحفظ بنطقك"},{"title":"محطات: 🥇 الذهبي · بناء الجملة","body":"▸ ١ · خريطة اللغة والضماير15%\n\n- اللغة: مين + بيعمل إيه أو هو إيه\n- فاعل: I you we they he she it\n- مفعول: me you us them him her it\n- ملكية قبل اسم: my your our their his her its\n- ملكية لوحدها: mine yours ours theirs his hers\n\n▸ ٢ · جملة be15%\n\n- am / is / are\n- + اسم أو صفة\n- + مكان: I am at home ➕\n- + فعل آخره ing\n- I am playing\n- + تصريف تالت كوصف: I am married\n\n▸ ٣ · جملة الفعل (المضارع البسيط)10%\n\n- العادة: I play\n- he / she / it + s: she plays\n- can + الفعل ➕\n- الأمر: Open the door ➕\n\n▸ ٤ · أول جملة كاملة15%\n\n- مفرد وجمع ➕\n- a · an · the\n- this · that · these · those\n- there is / there are ➕\n- have / has ➕\n- حصيلة صغيرة تكفي للتدريب\n\n▸ ٥ · النفي والسؤال15%\n\n- جملة be: نزود not، ونقلبها في السؤال\n- الفعل: do / does + not\n- do / does في أول السؤال\n- What Where When Who Why How\n- وللتأكيد: she does see it\n\n▸ ٦ · الماضي والمستقبل20%\n\n- was / were\n- تصريف تاني: I played · I went\n- النفي والسؤال بـdid، والفعل بعدها مصدر\n- المستقبل: will · going to\n- منتظم وشاذ\n\n▸ ٧ · ربط الجملة10%\n\n- حروف الجر: in on at to from with\n- and · but · because ➕\n- الأفعال المساعدة: مراجعة شاملة\n- لاحقاً: التصريف التالت مع have"},{"title":"محطات: 💎 الألماسي · الحصيلة والمحادثة","body":"▸ بنك الأفعال25%\n\n- المصدر + التصريف التاني + التالت\n- في جمل مش قوايم\n\n▸ بنك الأسماء20%\n\n- أشياء · ناس · أماكن · مخلوقات\n- الأكثر استخداماً الأول ➕\n\n▸ بنك الصفات10%\n\n- إيجابية وسلبية\n- المقارنة: bigger · the best ➕\n\n▸ أدوات الحياة اليومية10%إضافة مني\n\n- أرقام ووقت وتواريخ\n- some / any · how much / many\n- always · sometimes · never\n\n▸ مواضيع الكلام15%\n\n- الوقت · المشاعر · الوصف\n- يومي · شغلي · أهلي\n\n▸ المحادثة والنطق أثناءها20%\n\n- أسئلة مفتوحة وتسيبه يفكر\n- تطلع الكلمات البايظة وتتدرب\n- وصل الكلام ببعضه\n- مواقف حقيقية"},{"title":"محطات: 👑 الأسطورة · التمثيل الصوتي","body":"▸ أدوات الصوت20%إضافة مني\n\n- طبقة · سرعة · علو\n- وقفات · ضغط على كلمة\n- النغمة طالعة ونازلة\n\n▸ المشاعر الأساسية25%\n\n- فرح · حزن · تعجب\n- غضب · خوف ➕\n- السؤال: نمط تنغيم\n\n▸ طبقات المشاعر15%لسه ما اتجربش\n\n- درجات: مبسوط ← متحمس\n- مزج: فرحان ومستغرب\n\n▸ التقمص والمحاكاة25%لسه ما اتجربش\n\n- شخصية يحبها ومناسبة\n- مقاطع قصيرة وتقليد\n- تسجيل ومقارنة وتصحيح\n\n▸ مشهد من تأليفه15%إضافة مني\n\n- يستخدم النبرة في موقف جديد"},{"title":"محطات: 🥇 الذهبي · جمل عملية · نهاية المسار العملي","body":"▸ جمع احتياجه10%\n\n- شغله ويومه ومواقفه\n\n▸ بنك جمل حقيقية30%\n\n- الأكثر استخداماً\n- اختصارات شائعة\n\n▸ تثبيت25%\n\n- مراجعة متباعدة\n- Mirroring · أسئلة مفاجئة\n\n▸ فهم الرد15%إضافة مني\n\n- يسمع رد الطرف التاني\n- Can you repeat, please?\n\n▸ مواقف حقيقية20%\n\n- تمثيل موقف ويتفهم فيه"},{"title":"تعريف الاحتراف (الهدف النهائي)","body":"«أي موقف أتحط فيه أعرف أرد، بأكتر من شكل يناسب اللي قدامي، ولو مش عارف ما أقفش.»\n\nالقدرة | تتشاف إزاي\nيرد في أي موقف | موقف مفاجئ من غير تحضير\nأكتر من أسلوب | نفس الطلب لصاحبه، ولمديره، ولغريب\nما يقفش | يشرح الكلمة اللي ناقصاه بكلام تاني\nنطق وفهم عميق | كلام واضح، وبيبني جمل جديدة من اللي يعرفه"},{"title":"خطوط ماشية من أول يوم لآخر يوم","body":"الخط | بيعمل إيه | مين\n✍️ الإيد على الورق | يكتب حصته وملاحظاته | الطالب\n🎧 غرفة المماراة | يسمع الأصل، ويقول، ويسمع نفسه ويقارن | تكليف، والمدرب يختار الكلمات\n🎵 الدندنة | يردد لحن الجملة وإيقاعها من غير ضغط (راجع تعريفها) | تكليف خفيف\n👂 الاستماع بمهمة | مقطع قصير ومعاه مهمة واحدة (النظام تحت) | تكليف\n📒 القاموس والعناقيد | كل كلمة تقف قدامه تتحفظ مع قرايبها | المدرب والمنصة\n🔁 المراجعة المؤجلة | يرجع للقديم بشكل مختلف | المنصة تفكر، والمدرب يختبر\n🛟 جمل النجاة اقتراح | Can you repeat? · Slowly, please · How do you say…? | في الحصة\n🎙️ تسجيل الرحلة اقتراح | تسجيل أول يوم، وبعدها كل شهر بنفس نوع المهمة، عشان الطالب يسمع فرقه | المدرب"},{"title":"أيام الورشة: المهاري لكل محطة","body":"اليومين المهاريين على قد المحطة اللي الطالب فيها. (د) يتدرس في الورشة، و(ت) تكليف. ما يدخلش في نسبة المستوى.\n\nالمستوى | المحطة | الورشة\n🪵 الخشبي | أسماء الحروف | تهجي كلمات قصيرة وطويلة حرف حرف (د) · Military alphabet و as in (د+ت)\n| حروف العلة | يسمع الصوت ويكتبه (د) · خط حلو وبعدين سرعة (ت)\n| الساكنة والمقاطع | لعبة سمعت P ولا B (د) · تكوين كلمات من كروت حروف (د)\n| Digraphs وأنماط العلة | فرز الكلمات في عناقيد (د) · صيد النمط في يافطة أو علبة (ت)\n🥉 البرونزي | كلمات وجمل | قراءة مسجلة ومقارنة في غرفة المماراة (ت) · سباق دقة وبعدين سرعة (د)\n| قطع | نفس القطعة 3 مرات (ت) · تحديد وقفاتها (د)\n| كتابة وإملاء | إملا متداخل (د) · سرعة كتابة وخط (ت) · نقل من غير ما يبص مع كل حرف (د)\n🥇 الذهبي | ١–٤ البناء | تركيب جمل من كروت (د) · وصف 5 حاجات حواليه (ت)\n| ٥–٧ النفي والسؤال والزمن | تحويل الجملة لأشكالها (د) · يسأل المدرب 10 أسئلة (د) · ترجمة جمل عربي وكتابتها (ت)\n🥇 العملي | كل المحطات | تمثيل مكالمة أو موقف شغل (د) · رسالة صوتية قصيرة (ت)\n💎 الألماسي | البنوك والمواضيع | كتابة عن موضوع (ت) · ترجمة وكتابة (ت) · شرح كلمة من غير ما يقولها (د) · نفس المعنى بأسلوبين (د)\n| المحادثة | حكاية في دقيقة وتتعاد أحسن (د) · نقاش ورأي عكسي (د)\n👑 الأسطورة | الصوت والتقمص | نفس الجملة بكذا إحساس (د) · دبلجة مقطع قصير (ت) · ارتجال في الشخصية (د)"},{"title":"نظام الاستماع","body":"القاعدة: مفيش «اتفرج وخلاص». كل مقطع معاه مهمة واحدة يعرفها قبل ما يشغله. المقطع من 30 لـ90 ثانية، مناسب للسن، والمدرب شافه كامل قبل ما يبعته.\n\nالمرحلة | المقطع | المهمة\nصغير أو مبتدئ | كرتون أو مشهد عارفه، أو فيديو this / that | دوس أو ارفع إيدك لما تسمع كلمتك · اختار الصورة · عد الكلمة اتقالت كام مرة\nبيقرا | فيديو قصير بكلمات من قاموسه | يسمع من غير ترجمة، يملا كلمة ناقصة، وبعدين يشوف النص\nبيبني جمل | موقف يومي | فكرة عامة + 3 تفاصيل · يردد جملتين بنفس اللحن\nمتقدم | لهجات وسرعة طبيعية | يلخص ويقول رأيه · يطلع 3 تعبيرات ويستخدمها\n\n3 مشاهدات: استمتاع، وبعدين المهمة، وبعدين ترديد. وفي الحصة سؤال دقيقة واحدة. فحص البداية: مقطع جديد من غير ترجمة، عشان تعرف مين محتاج الخط ده أكتر."},{"title":"نظام المراجعة","body":"الطالب عارف إن فيه مراجعة، ومش عارف هتيجي على إيه ولا إمتى. المنصة تحدد المستحق، والمدرب يدسه في الحصة. المواعيد دي بداية تتعدل بالتجربة.\n\nالموعد | الشكل | النبرة\nآخر نفس الحصة | سريع | تشجيع\nالحصة الجاية | نفس المحتوى | تشجيع\nبعد حوالي 3 أيام | شكل مختلف | تصحيح بالراحة\nبعد أسبوع | مفاجئ | اختبار بجد\nبعد 3 أسابيع | داخل موقف | اختبار بجد\nبعد شهرين | مخلوط بالقديم | تثبيت\n\nالمحطة ليها حالتين: خلصت مبدئياً، وثبتت ✅ بعد ما ينجح مؤجل ومن غير تحضير بأكتر من شكل. النسبة تتحسب على «ثبتت»، وإنت تقدر تعلم بإيدك. لو وقع، ترجع للمراجعة من غير لوم."},{"title":"الإضافات رايحة فين","body":"الإضافة | طريقتها في منهجك\nالاستماع | خط ماشي من الأول، تكليف بمهمة\nالفهم | البرونزي: التركيز على النطق، ومن غير ترجمة. من الذهبي: يتأكد من المعنى بإشارة أو صورة أو موقف\nالكتابة من دماغه | ورشة: جمل من الذهبي، وموضوع وترجمة وكتابة في الألماسي\nالكلام | مفيش درس زيادة في البرونزي: دندنة ومماراة وجمل نجاة. وأول جملة يبنيها يستخدمها في موقف\nالأنماط المتقدمة | عبارات جاهزة في مواقف، من غير أسماء أزمنة. لو غلطة بتتكرر: توضيح دقيقتين\nالتخصص | مستوى المتخصص"},{"title":"🎓 المستوى السادس: المتخصص (إضافي)","body":"اختياري بعد الأسطورة في المسار الكامل. اسم «المتخصص» أوضح من «الأستاذ» عشان ما يتلخبطش مع المدرب.\n\nالمحطة | النسبة\nخلفيته ومجاله وهدفه | 10\nمصطلحات المجال وجمله اليومية | 25\nأكتر الأسئلة والمواضيع | 20\nمواقف: إنترفيو، شغل، عرض، نقاش | 30\nاختبار موقف مفاجئ من المجال | 15\n\nبينهم استراحة أسبوع أو اتنين لحد ما ملفه يجهز. ولو بدأتوا في تخصصه بدري، يكمل عليه."},{"title":"قواعد ثابتة لأي مدرب","body":"- ممنوع الضرب والتهديد والإهانة مع أي طالب، ولأي سبب.\n- الطالب الصغير: ولي أمره عارف نظام الحصص، والمحتوى مناسب لسنه.\n- ما نزودش حمل الطالب لمجرد إنه مستعجل."},{"title":"تصحيحات مهمة قبل ما تتشرح للطلاب","body":"- TH و PH مش Diphthongs. دول حرفين بصوت واحد (Digraphs). الـDiphthong صوت علة بينزلق، زي oi في coin.\n- عدد الأصوات في الإنجليزي حوالي 44، وبيختلف شوية حسب اللهجة. مش بنجمع 26 حرف + 12.\n- حروف العلة كل حرف ليه أكتر من صوت. تشبيهها بالفتحة والكسرة والضمة مدخل كويس، بس ما يتقدمش كقاعدة ثابتة.\n- mine / yours / hers مش «مبني للمجهول». دي ضماير ملكية بتيجي لوحدها: This is mine.\n- the أداة تعريف، مش اسم إشارة.\n- «ضماير كينونة وضماير فعلية»: الضماير هي هي. اللي بيختلف نوع الجملة: جملة be أو جملة فعل. تقدر تحتفظ بأسلوبك وتسميها «جملة كينونة» و«جملة فعل».\n- بعد الفاعل في جملة الفعل مش الماضي هو الأساس. المضارع البسيط للعادة، والماضي لحاجة حصلت.\n- did + المصدر: I didn't go، مش I didn't went. و had + تصريف تالت زمن تاني (ماضي تام)، سيبه لبعدين.\n- «أنا شايف عربية هناك»: الأطبع I can see a car over there.\n- المشاعر: الفرح والحزن والتعجب بداية، مش كل الأساسيات. والاستفهام نمط تنغيم أكتر منه إحساس."},{"title":"اللي لسه محتاج تجربة أو قرار","body":"- الذهبي: الترتيب من ١ لـ٧ مسودة تسد النقص. جربها على طالب وعدّل.\n- الأسطورة: التقمص والطبقات لسه ما وصلتش لهم مع حد.\n- الألماسي بقى «الحصيلة والمحادثة» بدل «الإتقان». القراءة السريعة والخط يفضلوا يتدربوا كمهاري.\n- «نطق 100%»: أقترح معيارك يبقى «واضح وثابت ويتفهم»، ومعاه التصحيح المستمر."},{"title":"مصادر ترجع لها","body":"- الأصوات: British Council · Sounds Right (خريطة الأصوات التفاعلية)\n- الأصوات الـ44: Reading Rockets · The 44 Phonemes of English\n- تدريس القراءة بالأصوات: The Reading Framework, Section 3 (معمول لأطفال لغتهم الإنجليزي، خد منه الطريقة)\n- الكلمات الأكثر استخداماً: New General Service List\n- التنغيم: TeachingEnglish · Using intonation و Intonation and Emotions\n- للقواعد، كتاب تدور عليه: Essential Grammar in Use (Raymond Murphy). رشحته من معرفتي، وما راجعتش نسخته الحالية.\n\nالروابط:\nhttps://learnenglish.britishcouncil.org/apps/learnenglish-sounds-right\nhttps://www.readingrockets.org/sites/default/files/migrated/the-44-phonemes-of-english.pdf\nhttps://dera.ioe.ac.uk/38216/4/Reading_framework_Teaching_the_foundations_of_literacy_-_Section_3.pdf\nhttps://www.newgeneralservicelist.com/new-general-service-list\nhttps://www.teachingenglish.org.uk/professional-development/teachers/knowing-subject/using-intonation\nhttps://learnenglishteens.britishcouncil.org/exams/listening-exams/intonation-emotions"}]};
let tok=null, cur=null, studs=[];
const $=id=>sh.getElementById(id);
function el(t,p,props){const e=document.createElement(t);Object.assign(e,props||{});if(p)p.appendChild(e);return e}
function ask(q,yes){const o=el('div',$('ov'),{});o.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:5';const b=el('div',o,{className:'card'});b.style.maxWidth='320px';el('p',b,{textContent:q});const r=el('div',b,{className:'r'});el('button',r,{className:'p',textContent:'تمام',onclick:()=>{o.remove();yes()}});el('button',r,{textContent:'لأ',onclick:()=>o.remove()})}
const say=m=>{$('msg').textContent=m;clearTimeout(say.t);say.t=setTimeout(()=>$('msg').textContent='',6000)};
function jwt(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))}catch(e){return null}}
function panelToken(){for(const st of ['localStorage','sessionStorage']){try{const s=window[st];for(let i=0;i<s.length;i++){let v=s.getItem(s.key(i));if(!v||v.indexOf('access_token')<0)continue;try{v=JSON.parse(v)}catch(e){continue}const t=v.access_token||(v.currentSession&&v.currentSession.access_token)||(v.session&&v.session.access_token);const c=t&&jwt(t);if(c&&c.role==='authenticated'&&String(c.iss).indexOf('vkfexceitwjmxncwceqb')>-1&&c.exp*1000>Date.now())return t}}catch(e){}}return null}
async function api(path,opt={}){let bearer;if(typeof window.token==='function'){bearer=await window.token();if(!bearer)throw new Error('401 panel session ended')}else bearer=panelToken()||tok||KEY;const r=await fetch(URL_+path,{...opt,headers:{apikey:KEY,Authorization:'Bearer '+bearer,'Content-Type':'application/json',...(opt.headers||{})}});const t=await r.text();if(!r.ok)throw new Error(r.status+' '+t);return t?JSON.parse(t):null}
const today=()=>new Date().toLocaleDateString('en-CA');
const opts=(sel,list,val)=>{list.forEach(([v,n])=>el('option',sel,{value:v,textContent:n}));sel.value=val};

$('go').onclick=async()=>{try{const s=await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:$('em').value.trim(),password:$('pw').value})});tok=s.access_token;$('pw').value='';start()}catch(e){say('الدخول منفعش: '+e.message)}};
const needLogin=m=>{$('app').hidden=true;$('login').hidden=typeof window.token==='function';say(m||'سجّل دخول في لوحة الأدمن الأول.')};
let saved=null,dirty=false;
async function start(want){
  if(typeof window.token!=='function'&&!panelToken()&&!tok)return needLogin();
  $('view').textContent='';$('app').hidden=true;dirty=false;
  try{
    const c=await api('/rest/v1/thabit_curriculum?id=eq.1&select=data');
    if(!c.length)return needLogin('الحساب ده مش حساب الأدمن.');
    cur=c[0].data;saved=structuredClone(cur);
    /* first run: replace the short starter text with the full agreed material */
    const short=cur.system.length===8&&!cur.system.some(s=>s.title.indexOf('محطات')===0);
    if(short){cur.system=structuredClone(DEF.system);await save();say('المنهج الكامل اتحفظ في قاعدة البيانات ✓')}
    studs=want?await api('/rest/v1/basic_info?select=id,trainee,level,path&id=eq.'+encodeURIComponent(want)):[];
  }catch(e){return /^40[13]/.test(e.message)?needLogin('سجّل دخول تاني في اللوحة.'):say(e.message)}
  $('login').hidden=true;$('app').hidden=false;
  if(!want)return system();
  const v=$('view');v.textContent='';if(!studs[0])return say('الطالب ده مش موجود.');
  $('ttl').textContent='منهج الطالب · '+studs[0].trainee;editor(el('div',v),studs[0]);
}
function editor(box,s){
  const p=structuredClone(s.path||{});p.milestones=p.milestones||{};p.history=p.history||[];
  const was=s.level||'wood';let lv=was;
  const c=el('div',box,{className:'card'});
  function paint(){
    c.textContent='';const L=cur.levels,at=L.findIndex(l=>l.key===lv),l=L[at];
    let r=el('div',c,{className:'r'});el('span',r,{textContent:'المستوى'});const ls=el('select',r,{className:'g'});opts(ls,L.map(x=>[x.key,x.name.ar]),lv);
    ls.onchange=()=>{lv=ls.value;p.percent=null;p.since=lv===was?(s.path||{}).since||null:today();paint()};
    el('b',c,{textContent:'هو فين جوه المستوى'});
    let auto;const calc=()=>Math.min(100,l.milestones.reduce((a,m)=>a+(!m.removed&&p.milestones[m.id]==='done'?+m.weight:0),0));
    l.milestones.forEach(m=>{if(m.removed){if(p.milestones[m.id])el('div',c,{className:'gone',textContent:'⚠ اتشالت من المنهج: '+m.name+' (كان '+(p.milestones[m.id]==='done'?'مثبتها':'شغال عليها')+')'+(m.to?' · بقت في: '+m.to:'')});return}const r=el('div',c,{className:'r'});el('span',r,{className:'g',textContent:m.name+' ('+m.weight+'%)'});const sel=el('select',r);opts(sel,[['','لسه'],['doing','شغالين عليه'],['done','ثبتت ✓']],p.milestones[m.id]||'');sel.onchange=()=>{p.milestones[m.id]=sel.value;auto.placeholder=calc()}});
    r=el('div',c,{className:'r'});el('span',r,{textContent:'النسبة اللي يشوفها %'});auto=el('input',r,{type:'number',min:0,max:100,value:p.manual??'',placeholder:calc()});auto.oninput=()=>p.manual=auto.value===''?null:+auto.value;
    el('small',r,{textContent:'فاضية = مجموع اللي ثبت'});
    r=el('div',c,{className:'r'});el('span',r,{textContent:'بدأ المستوى ده يوم'});const sn=el('input',r,{type:'date',value:p.since||''});sn.onchange=()=>p.since=sn.value||null;
    if(at>0){el('b',c,{textContent:'اللي فات (التواريخ اختيارية)'});L.slice(0,at).forEach(x=>{let h=p.history.find(y=>y.level===x.key)||{};const r=el('div',c,{className:'r'});el('span',r,{className:'g',textContent:x.name.ar});['from','to'].forEach(k=>{el('small',r,{textContent:k==='from'?'من':'لحد'});const i=el('input',r,{type:'date',value:h[k]||(k==='to'&&x.key===was&&lv!==was?today():k==='from'&&x.key===was&&lv!==was?(s.path||{}).since||'':'')});i.dataset.lv=x.key;i.dataset.k=k})})}
    el('b',c,{textContent:'بيظهر عند الطالب (اختياري)'});r=el('div',c,{className:'r'});el('span',r,{textContent:'وتيرته'});const pc=el('select',r,{className:'g'});opts(pc,[['','متظهرش'],['slow','محتاج يزوّد الخطوة'],['steady','بمعدل كويس'],['fast','بسرعة حلوة']],p.pace||'');pc.onchange=()=>p.pace=pc.value;
    const tp=el('textarea',c,{className:'w',rows:3,maxLength:600,dir:'auto',placeholder:'نصيحة أو توصية للطالب',value:p.tip||''});tp.oninput=()=>p.tip=tp.value;
    const b=el('button',c,{className:'p',textContent:'حفظ'});
    b.onclick=async()=>{
      const hist={};c.querySelectorAll('input[data-lv]').forEach(i=>{if(i.value)(hist[i.dataset.lv]=hist[i.dataset.lv]||{level:i.dataset.lv})[i.dataset.k]=i.value});
      const ms={};l.milestones.forEach(m=>{if(p.milestones[m.id])ms[m.id]=p.milestones[m.id]});
      const path={milestones:ms,manual:p.manual??null,percent:Math.max(0,Math.min(100,p.manual??calc())),since:p.since||null,history:Object.values(hist),pace:p.pace||null,tip:(p.tip||'').trim()||null};
      b.disabled=true;
      try{const out=await api('/rest/v1/basic_info?id=eq.'+s.id,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({level:lv,path})});if(!out.length)throw new Error('مفيش صلاحية');s.level=lv;s.path=path;say('اتحفظ ✓ هيظهر عند الطالب خلال دقيقة');dirty=false;window.dispatchEvent(new CustomEvent('thabit-path-saved',{detail:{id:s.id,level:lv,path}}))}catch(e){say('متحفظش: '+e.message)}
      b.disabled=false};
  }
  paint();
}

/* ---------- the system: edit, copy, PDF, share, send back ---------- */
function asText(){let t='# نظام ثابت\n';cur.system.forEach(s=>t+='\n## '+s.title+'\n'+s.body+'\n');cur.levels.forEach(l=>{t+='\n## '+l.name.ar+'\n'+l.desc.ar+'\n';l.milestones.forEach(m=>{if(!m.removed)t+='- '+m.name+' ('+m.weight+'%)\n'})});return t}
async function copy(t){try{await navigator.clipboard.writeText(t);say('اتنسخ ✓')}catch(e){say('النسخ منفعش، نزّل الملف بداله')}}
function system(){
  $('ttl').textContent='المسار والمنهج';const v=$('view');v.textContent='';
  const bar=el('div',v,{className:'r'});const btn=(n,f)=>el('button',bar,{textContent:n,onclick:f});
  btn('حفظ',save).className='p';btn('نسخ للقراءة',()=>copy(asText()));
  btn('نسخ للتعديل مع Claude',()=>copy('عدّل منهج ثابت ده حسب طلبي، ورجّع لي الـJSON كامل بنفس الشكل. ما تغيّرش key ولا id.\n\n'+JSON.stringify(cur,null,1)));
  btn('PDF',()=>{const w=window.open('','_blank');if(!w)return say('اسمح بالنوافذ المنبثقة عشان الـPDF');w.document.title='نظام ثابت';w.document.body.dir='rtl';const pre=w.document.createElement('pre');pre.style.cssText='white-space:pre-wrap;font:12pt/1.8 Cairo,system-ui,sans-serif';pre.textContent=asText();w.document.body.appendChild(pre);w.focus();w.print()});
  btn('مشاركة',async()=>{if(navigator.share){try{await navigator.share({title:'نظام ثابت',text:asText()})}catch(e){}}else copy(asText())});
  btn('تنزيل ملف التعديل',()=>{const a=el('a',null,{href:URL.createObjectURL(new Blob([JSON.stringify(cur,null,2)],{type:'application/json'})),download:'thabit-system.json'});a.click()});
  const f=el('input',null,{type:'file',accept:'.json'});btn('رفع ملف معدّل',()=>f.click());
  f.onchange=async()=>{try{load(await f.files[0].text())}catch(e){say('الملف مش بالشكل الصحيح')}};
  const pb=el('div',v,{className:'card',hidden:true});const ta=el('textarea',pb,{className:'w',rows:8,placeholder:'الصق هنا النسخة المعدّلة',dir:'auto'});
  el('button',pb,{textContent:'تطبيق اللصق',onclick:()=>{try{load(ta.value)}catch(e){say('النص ناقص أو مش بالشكل الصحيح، انسخه كامل')}}});
  btn('لصق نسخة معدّلة',()=>{pb.hidden=!pb.hidden;ta.focus()});
  function load(text){const d=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1));
    if(!Array.isArray(d.system)||!Array.isArray(d.levels)||d.levels.map(l=>l.key).join()!=='wood,bronze,gold,diamond,legend'||!d.levels.every(l=>l.name&&l.desc&&Array.isArray(l.milestones))||!d.system.every(s=>typeof s.title==='string'&&typeof s.body==='string'))throw 0;
    cur=d;dirty=true;system();say('اتحمّلت. راجعها ودوس حفظ')}
  const field=(p,obj,k,area)=>{const i=el(area?'textarea':'input',p,{className:area?'w':'g',value:obj[k],dir:'auto'});if(area)i.rows=Math.min(18,Math.max(3,String(obj[k]).split('\n').length+1));i.oninput=()=>{obj[k]=i.value;dirty=true};return i};
  el('h3',v,{textContent:'خلاصة النظام'});
  cur.system.forEach((s,i)=>{const c=el('div',v,{className:'card'});const r=el('div',c,{className:'r'});field(r,s,'title');el('button',r,{textContent:'حذف',onclick:()=>{if(confirm('تحذف القسم ده؟')){cur.system.splice(i,1);system()}}});field(c,s,'body',true)});
  el('button',v,{textContent:'+ قسم جديد',onclick:()=>{cur.system.push({title:'قسم جديد',body:''});system()}});
  el('h3',v,{textContent:'المستويات · الأجزاء · العناصر'});
  el('small',v,{textContent:'كل مستوى = 100% لوحده. النسب بتتحسب لوحدها من الجهد (عدد العناصر + الالتزامات). غيّر أي حاجة والنسب بتتحدّث فورًا.'});
  const CM=()=>cur.commitments=cur.commitments||[];
  const useCount=id=>{let n=0;cur.levels.forEach(l=>[...(l.parts||[]),...(l.alt||[])].forEach(p=>{if((p.commit||[]).includes(id))n++;(p.items||[]).forEach(i=>{if((i.commit||[]).includes(id))n++})}));return n};
  const iEff=i=>1+(i.commit||[]).length, pEff=p=>(p.items||[]).reduce((a,i)=>a+iEff(i),0)+(p.commit||[]).length||1;
  const pct=(x,t)=>t?Math.round(x*100/t):0;
  const BASE=8;
  const badge=(box,t)=>el('span',box,{className:'pc',textContent:t});
  function commitPanel(host,obj){
    const pn=el('div',host,{className:'cmp'});
    const list=[...CM()].sort((a,b)=>useCount(b.id)-useCount(a.id));
    list.forEach(c=>{const lb=el('label',pn,{className:'ck'});const cb=el('input',lb,{type:'checkbox',checked:(obj.commit||[]).includes(c.id)});el('span',lb,{textContent:c.name});el('small',lb,{textContent:useCount(c.id)?useCount(c.id)+' استخدام':''});
      cb.onchange=()=>{obj.commit=obj.commit||[];if(cb.checked){if(!obj.commit.includes(c.id))obj.commit.push(c.id)}else obj.commit=obj.commit.filter(x=>x!==c.id);dirty=true;system()}});
    const r=el('div',pn,{className:'r'});const ni=el('input',r,{className:'g',placeholder:'التزام جديد (اسمه)',dir:'auto'});
    el('button',r,{textContent:'+',onclick:()=>{const n=ni.value.trim();if(!n)return;const id='c'+Date.now().toString(36);CM().push({id,name:n});obj.commit=obj.commit||[];obj.commit.push(id);dirty=true;system()}});
  }
  const open=new Set(JSON.parse(sessionStorage.getItem('thCmOpen')||'[]'));
  const tg=id=>{open.has(id)?open.delete(id):open.add(id);try{sessionStorage.setItem('thCmOpen',JSON.stringify([...open]))}catch(e){}system()};
  function chips(host,obj){const w=el('div',host,{className:'chips'});(obj.commit||[]).forEach(id=>{const c=CM().find(x=>x.id===id);if(c)el('span',w,{className:'chip',textContent:c.name})})}
  function partsEditor(c,l,key,label){
    const parts=l[key]||(l[key]=[]);if(label)el('b',c,{textContent:label});
    const tot=parts.reduce((a,p)=>a+pEff(p),0);
    parts.forEach((p,pi)=>{
      const pc=el('div',c,{className:'part'});
      const h=el('div',pc,{className:'row'});
      badge(h,pct(pEff(p),tot)+'%');
      const col=el('div',h,{className:'g2'});
      const r=el('div',col,{className:'r'});field(r,p,'name');
      el('button',r,{textContent:'⚖ جهد '+pEff(p),title:'الالتزامات',onclick:()=>tg(p.id)});
      el('button',r,{textContent:'×',onclick:()=>{ask('تحذف الجزء ده بكل عناصره؟',()=>{parts.splice(pi,1);dirty=true;system()})}});
      chips(col,p);if(p.tag)el('small',col,{textContent:p.tag});
      if(open.has(p.id))commitPanel(col,p);
      const ptot=pEff(p);
      (p.items||[]).forEach((it,ii)=>{
        const ir=el('div',pc,{className:'row it'});
        badge(ir,pct(iEff(it),ptot)+'%');
        const ic=el('div',ir,{className:'g2'});const rr=el('div',ic,{className:'r'});field(rr,it,'t');
        el('button',rr,{textContent:'⚖ '+iEff(it),title:'الالتزامات',onclick:()=>tg(it.id)});
        el('button',rr,{textContent:'×',onclick:()=>{p.items.splice(ii,1);dirty=true;system()}});
        chips(ic,it);if(open.has(it.id))commitPanel(ic,it)});
      el('button',pc,{className:'addb',textContent:'+ عنصر',onclick:()=>{p.items=p.items||[];p.items.push({id:p.id+'-i'+Date.now().toString(36),t:'عنصر جديد',commit:[]});system()}});
      [['parallel','بالتوازي مع ذلك'],['summary','خلاصة']].forEach(([k,t])=>{const arr=p[k]||[];if(!arr.length)return;const bx=el('div',pc,{className:'row it2'});const cc=el('div',bx,{className:'g2'});el('small',cc,{textContent:t+' (بدون نسبة)'});arr.forEach((x,xi)=>{const o=typeof x==='string'?null:x;const r2=el('div',cc,{className:'r'});if(o)field(r2,o,'t');else{const i=el('input',r2,{className:'g',value:x,dir:'auto'});i.oninput=()=>{arr[xi]=i.value;dirty=true}}el('button',r2,{textContent:'×',onclick:()=>{arr.splice(xi,1);dirty=true;system()}})})});
    });
    el('button',c,{className:'addb',textContent:'+ جزء',onclick:()=>{parts.push({id:l.key+'-p'+Date.now().toString(36),name:'جزء جديد',items:[],parallel:[],summary:[],commit:[]});system()}});
  }
  cur.levels.forEach(l=>{const c=el('div',v,{className:'card'});field(el('div',c,{className:'r'}),l.name,'ar');el('small',c,{textContent:'الوصف (عربي ثم إنجليزي)'});field(c,l.desc,'ar',true);field(c,l.desc,'en',true);
    partsEditor(c,l,'parts');
    if(l.alt)partsEditor(c,l,'alt','مسار الجمل العملية (بديل لنفس المستوى)')});
}
/* longest common order: whatever falls outside it has really changed place */
function kept(a,b){const t=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)t[i][j]=a[i]===b[j]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);const o=new Set();for(let i=0,j=0;i<a.length&&j<b.length;){if(a[i]===b[j]){o.add(a[i]);i++;j++}else if(t[i+1][j]>=t[i][j+1])i++;else j++}return o}
function protect(){if(!saved)return;cur.levels.forEach(l=>{const old=saved.levels.find(x=>x.key===l.key);if(!old)return;
  old.milestones.forEach((o,i)=>{if(!l.milestones.some(m=>m.id===o.id))l.milestones.splice(Math.min(i,l.milestones.length),0,{...o,removed:true})});
  l.milestones.forEach(m=>{const o=old.milestones.find(x=>x.id===m.id);if(o&&o.tip&&m.tip===undefined)m.tip=o.tip;if(o&&!m.removed&&o.name!==m.name){m.renamed_from=o.name;m.renamed_at=today()}});
  const ids=x=>x.milestones.filter(m=>!m.removed).map(m=>m.id),A=ids(old),B=ids(l),a=A.filter(i=>B.includes(i)),b=B.filter(i=>A.includes(i)),ok=kept(a,b);
  l.milestones.forEach(m=>{if(b.includes(m.id)&&!ok.has(m.id))m.moved_at=today()})})}
function shares(parts){const e=parts.map(p=>(p.items||[]).reduce((a,i)=>a+1+(i.commit||[]).length,0)+(p.commit||[]).length||1),T=e.reduce((a,b)=>a+b,0)||1,raw=e.map(x=>x*100/T),fl=raw.map(Math.floor);let r=100-fl.reduce((a,b)=>a+b,0);raw.map((x,i)=>[x-Math.floor(x),i]).sort((a,b)=>b[0]-a[0]).slice(0,r).forEach(z=>fl[z[1]]++);return fl}
async function save(){
  cur.levels.forEach(l=>{if(l.parts){const sh=shares(l.parts);l.milestones=l.parts.map((p,i)=>({id:p.id,name:p.name,weight:sh[i]}))}});
  const bad=cur.levels.filter(l=>l.milestones.reduce((a,m)=>a+(m.removed?0:+m.weight||0),0)!==100).map(l=>l.name.ar);
  try{await api('/rest/v1/thabit_curriculum?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({id:1,data:cur,updated_at:new Date().toISOString()})});saved=structuredClone(cur);dirty=false;system();say('اتحفظ ✓'+(bad.length?' — خد بالك: النسب مش 100 في '+bad.join('، '):''))}catch(e){say('متحفظش: '+e.message)}
}

/* ---------- word bank: its own table, separate from the curriculum ---------- */
const KINDS=[['verb','أفعال'],['noun','أسماء'],['adjective','صفات'],['adverb','ظروف'],['profession','مهن'],['place','أماكن'],['expression','تعبيرات'],['phrasal','أفعال مركبة'],['idiom','مصطلحات (idioms)'],['saying','أمثال وأقوال'],['other','غير مصنف']];
const TRACKS=[['general','عادي'],['specialist','متخصص']], HORIZ=[['','المدى: مش محدد'],['short','قصير المدى'],['long','طويل المدى']];
const COLS=['term','kind','field','family','topic','ar','track','horizon','source','note'];
const WSOURCES=[['NGSL: الكلمات العامة الأكثر استعمالًا (CC BY-SA 4.0)','https://www.newgeneralservicelist.com/new-general-service-list'],['NGSL-Spoken: كلمات الكلام','https://www.newgeneralservicelist.com/ngsl-spoken'],['CEFR-J: كلمات بمستوياتها ونوعها (استعمال حر بشرط ذكر المصدر)','https://github.com/openlanguageprofiles/olp-en-cefrj'],['Open English WordNet: قاموس بنوع الكلمة وعلاقاتها (CC BY 4.0)','https://github.com/globalwordnet/english-wordnet'],['O*NET: مهن ومهارات (CC BY 4.0 بذكر المصدر)','https://www.onetcenter.org/license_db.html'],['ESCO: مهن ومهارات وفيها عربي (اقرا شروط الاستعمال)','https://esco.ec.europa.eu/en/use-esco'],['Wiktionary: للأمثال والمصطلحات (CC BY-SA 4.0، وبعض المنقول له شروط تانية)','https://en.wiktionary.com/wiki/Wiktionary:COPY']];
const KIND_ALIAS={n:'noun',v:'verb',adj:'adjective',adv:'adverb',job:'profession',occupation:'profession','phrasal verb':'phrasal',proverb:'saying'};
KINDS.forEach(([k,n])=>{KIND_ALIAS[k]=k;KIND_ALIAS[n]=k});
const toKind=x=>KIND_ALIAS[String(x||'').trim().toLowerCase().replace(/\.$/,'')];
/* CSV / TSV with quotes */
function parseRows(text){const first=text.split('\n')[0],d=first.includes('\t')?'\t':first.includes('|')?'|':first.includes(';')&&!first.includes(',')?';':',';const out=[];let row=[],v='',q=false;
  for(let i=0;i<text.length;i++){const ch=text[i];if(q){if(ch==='"'){if(text[i+1]==='"'){v+='"';i++}else q=false}else v+=ch}else if(ch==='"'&&!v.trim()){q=true;v=''}else if(ch===d){row.push(v);v=''}else if(ch==='\n'){row.push(v);out.push(row);row=[];v=''}else if(ch!=='\r')v+=ch}
  row.push(v);out.push(row);return out.map(r=>r.map(x=>x.trim())).filter(r=>r.some(Boolean))}
const HEAD={term:'term',word:'term',headword:'term',lemma:'term',preferredlabel:'term',title:'term',kind:'kind',pos:'kind',type:'kind',field:'field',family:'family',topic:'topic',ar:'ar',arabic:'ar','العربي':'ar',track:'track',horizon:'horizon',source:'source',note:'note',cefr:'level'};
function toWords(text,def,oneColumn){
  text=text.replace(/^\ufeff/,'');
  let rows=oneColumn?text.split('\n').map(x=>[x.trim()]).filter(r=>r[0]):parseRows(text);if(!rows.length)return [];
  const h=rows[0].map(x=>HEAD[x.toLowerCase().replace(/\s/g,'')]);const hasHead=h.includes('term');
  const map=hasHead?h:['term','ar','family'];if(hasHead)rows=rows.slice(1);
  return rows.map(r=>{const w={term:'',kind:def.kind,field:def.field,family:'',topic:def.topic,ar:'',track:def.track,horizon:def.horizon,source:def.source,note:''};
    r.forEach((val,i)=>{const k=map[i];if(!k||!val)return;if(k==='kind'){const t=toKind(val);if(t)w.kind=t;else w.note=(w.note+' '+val).trim()}else if(k==='level')w.note=(w.note+' CEFR '+val).trim();else if(k==='track'){if(TRACKS.some(x=>x[0]===val))w.track=val}else if(k==='horizon'){if(val==='short'||val==='long')w.horizon=val}else w[k]=val});
    w.term=w.term.slice(0,300);return w}).filter(w=>w.term);
}
const csvCell=v=>{v=String(v??'');if(/^[=+\-@\t]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
function wordFilter(f){let q='';if(f.kind)q+='&kind=eq.'+f.kind;if(f.track)q+='&track=eq.'+f.track;if(f.horizon)q+='&horizon=eq.'+f.horizon;
  const like=v=>encodeURIComponent('*'+v.replace(/[*%(),"\\]/g,' ').trim()+'*');
  if(f.field.trim())q+='&field=ilike.'+like(f.field);if(f.topic.trim())q+='&topic=ilike.'+like(f.topic);
  if(f.text.trim()){const v=like(f.text);q+='&or=(term.ilike.'+v+',ar.ilike.'+v+',family.ilike.'+v+')'}return q}
async function words(){
  $('login').hidden=true;$('app').hidden=false;$('ttl').textContent='مستودع الكلمات';const v=$('view');v.textContent='';dirty=false;
  const LV=[['easy','سهل'],['medium','وسط'],['pro','صعب']],LVN=Object.fromEntries(LV);
  const f={text:'',level:'',norec:false};let SEC=[],W=[],REC=new Set(),open=new Set(),editing=null,adding=null;
  const bar=el('div',v,{className:'r'}),fr=el('div',v,{className:'r'}),panel=el('div',v),out=el('div',v);
  const css=el('style',v,{textContent:'.wsec{margin:0 0 10px}.wsec>summary{position:sticky;top:0;z-index:3;background:var(--c1,#0f172a);padding:10px 12px;border-radius:12px;cursor:pointer;font-weight:800;display:flex;gap:8px;align-items:center;border:1px solid rgba(255,255,255,.14)}.wsec>summary small{opacity:.7;font-weight:600}.wgrp{position:sticky;top:0;z-index:4;font-weight:900;padding:6px 4px;opacity:.9}.wlv{font-weight:800;opacity:.85;margin:10px 4px 2px}.wrow{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.05);margin:4px 0}.wrow .t{flex:1;min-width:0}.wrow .t small{display:block;opacity:.65}.wnr{color:#f59e0b}'});
  el('button',bar,{className:'p',textContent:'+ إضافة',onclick:()=>{adding={term:'',ar:'',extra:'',level:'easy',section_id:(SEC[0]||{}).id};editing=null;draw()}});
  el('button',bar,{textContent:'إضافة كتير',onclick:()=>bulk()});
  el('button',bar,{textContent:'تنزيل CSV',onclick:exportCsv});
  el('button',bar,{textContent:'نسخ الكلمات اللي من غير تسجيل',onclick:()=>copy(W.filter(w=>!REC.has(w.term_key)).map(w=>w.term).join('\n'),'اتنسخت الكلمات اللي من غير تسجيل')});
  let wait;const inp=el('input',fr,{placeholder:'دوّر: كلمة أو معنى',className:'g',dir:'auto',oninput:e=>{f.text=e.target.value;clearTimeout(wait);wait=setTimeout(draw,200)}});
  const ls=el('select',fr);opts(ls,[['','كل المستويات'],...LV],'');ls.onchange=()=>{f.level=ls.value;draw()};
  const nl=el('label',fr);const nc=el('input',nl,{type:'checkbox',onchange:()=>{f.norec=nc.checked;draw()}});nl.append(' من غير تسجيل صوتي');
  async function copy(t,m){try{await navigator.clipboard.writeText(t);say(m)}catch(e){const ta=el('textarea',document.body,{value:t});ta.select();document.execCommand('copy');ta.remove();say(m)}}
  async function load(){
    try{const [a,b,c]=await Promise.all([api('/rest/v1/thabit_word_sections?select=*&order=position'),api('/rest/v1/thabit_words?select=*&order=term_key&limit=5000'),api('/rest/v1/words_table?select=word_key&limit=10000')]);
      SEC=a;W=b;REC=new Set(c.map(x=>x.word_key));draw()}catch(e){say(e.message)}
  }
  const match=w=>{if(f.level&&w.level!==f.level)return false;if(f.norec&&REC.has(w.term_key))return false;const q=f.text.trim().toLowerCase();return !q||(w.term||'').toLowerCase().includes(q)||(w.ar||'').includes(q)};
  function form(box,w){
    const d={...w};box.textContent='';
    let r=el('div',box,{className:'r'});el('input',r,{placeholder:'الكلمة',value:d.term||'',className:'g',dir:'auto',oninput:e=>d.term=e.target.value});el('input',r,{placeholder:'المعنى',value:d.ar||'',className:'g',dir:'auto',oninput:e=>d.ar=e.target.value});
    r=el('div',box,{className:'r'});const sl=el('select',r);opts(sl,SEC.map(x=>[String(x.id),x.name]),String(d.section_id));sl.onchange=()=>d.section_id=+sl.value;
    const lv=el('select',r);opts(lv,LV,d.level||'easy');lv.onchange=()=>d.level=lv.value;
    const sec=()=>SEC.find(x=>x.id===d.section_id);el('input',r,{placeholder:'إضافي (جمع/مثال…)',value:d.extra||'',className:'g',dir:'auto',oninput:e=>d.extra=e.target.value});
    r=el('div',box,{className:'r'});el('input',r,{placeholder:'مجالات (فاصلة): general,cafes,accounting,business,marketing,engineering,tech,medical,travel,education…',value:(d.domains||[]).join(','),className:'g',dir:'ltr',oninput:e=>d.domains=e.target.value.split(',').map(x=>x.trim()).filter(Boolean)});
    const jl=el('label',r);const jc=el('input',jl,{type:'checkbox',checked:!!d.jargon,onchange:()=>d.jargon=jc.checked});jl.append(' Jargon المجال');
    r=el('div',box,{className:'r'});
    const ok=el('button',r,{className:'p',textContent:'حفظ',onclick:async()=>{
      const body={term:String(d.term||'').trim(),ar:String(d.ar||'').trim(),extra:String(d.extra||'').trim(),level:d.level||'easy',section_id:d.section_id,domains:d.domains||[],jargon:!!d.jargon};if(!body.term)return say('اكتب الكلمة الأول');ok.disabled=true;
      try{const res=await api('/rest/v1/thabit_words'+(w.id?'?id=eq.'+w.id:''),{method:w.id?'PATCH':'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(body)});if(!res.length)throw new Error('مفيش صلاحية');say('اتحفظت ✓');editing=adding=null;load()}
      catch(e){say(/^409/.test(e.message)?'الكلمة دي موجودة':e.message);ok.disabled=false}}});
    el('button',r,{textContent:'إلغاء',onclick:()=>{editing=adding=null;draw()}});
    if(w.id)el('button',r,{textContent:'امسح الكلمة',onclick:async()=>{if(!confirm('تمسح «'+w.term+'» من المستودع؟'))return;try{await api('/rest/v1/thabit_words?id=eq.'+w.id,{method:'DELETE'});say('اتمسحت');editing=null;load()}catch(e){say(e.message)}}});
  }
  function draw(){
    panel.textContent='';out.textContent='';
    if(adding)form(el('div',panel,{className:'box'}),adding);
    const searching=!!(f.text.trim()||f.level||f.norec);
    const groups=[...new Set(SEC.map(s=>s.grp))];let shown=0;
    groups.forEach(g=>{
      const secs=SEC.filter(s=>s.grp===g).map(s=>[s,W.filter(w=>w.section_id===s.id)]).filter(([s,ws])=>!searching||ws.some(match));
      if(!secs.length)return;
      el('div',out,{className:'wgrp',textContent:g});
      secs.forEach(([s,all])=>{
        const ws=all.filter(match),nr=all.filter(w=>!REC.has(w.term_key)).length;shown+=ws.length;
        const d=el('details',out,{className:'wsec',open:searching||open.has(s.id)});d.ontoggle=()=>{d.open?open.add(s.id):open.delete(s.id)};
        const sm=el('summary',d);el('span',sm,{textContent:s.name});el('small',sm,{textContent:all.length+' كلمة'+(nr?' · '+nr+' من غير تسجيل':'')});
        el('button',sm,{textContent:'نسخ للتعديل',style:'margin-inline-start:auto',onclick:e=>{e.preventDefault();e.stopPropagation();copy(all.map(w=>[w.term,w.ar,w.extra,w.level].join(' | ')).join('\n'),'اتنسخ «'+s.name+'»: كلمة | معنى | إضافي | مستوى')}});
        LV.forEach(([lk,ln])=>{const l=ws.filter(w=>w.level===lk);if(!l.length)return;
          el('div',d,{className:'wlv',textContent:ln+' · '+l.length});
          l.forEach(w=>{
            if(editing===w.id){form(el('div',d,{className:'box'}),w);return}
            const r=el('div',d,{className:'wrow'});const t=el('div',r,{className:'t'});el('b',t,{textContent:w.term,dir:'auto'});
            if(w.ar)el('div',t,{textContent:w.ar,dir:'auto'});if(w.extra)el('small',t,{textContent:(s.extra_label?s.extra_label+': ':'')+w.extra,dir:'auto'});
            if((w.domains||[]).length||w.jargon)el('small',t,{textContent:(w.domains||[]).join(' · ')+(w.jargon?' · jargon':''),dir:'ltr'});
            el('span',r,{textContent:REC.has(w.term_key)?'🔊':'🔇',title:REC.has(w.term_key)?'له تسجيل':'من غير تسجيل',className:REC.has(w.term_key)?'':'wnr'});
            el('button',r,{textContent:'تعديل',onclick:()=>{editing=w.id;adding=null;draw()}})})});
      })});
    if(!shown)el('p',out,{textContent:searching?'مفيش نتيجة.':'المستودع لسه فاضي.'});
  }
  function bulk(){
    panel.textContent='';const box=el('div',panel,{className:'box'});
    el('p',box,{textContent:'سطر لكل كلمة: الكلمة | المعنى | إضافي (اختياري). كلها هتتضاف في القسم والمستوى اللي تختارهم.'});
    let r=el('div',box,{className:'r'});const sl=el('select',r);opts(sl,SEC.map(x=>[String(x.id),x.name]),String((SEC[0]||{}).id));const lv=el('select',r);opts(lv,LV,'easy');
    const ta=el('textarea',box,{className:'w',rows:8,dir:'auto',placeholder:'engineer | مهندس\nhospital | مستشفى | hospitals'});const info=el('small',box);
    const go=el('button',el('div',box,{className:'r'}),{className:'p',textContent:'ضيفهم',onclick:async()=>{
      const rows=ta.value.split('\n').map(x=>x.split('|').map(y=>y.trim())).filter(x=>x[0]).map(x=>({term:x[0].slice(0,300),ar:x[1]||'',extra:x[2]||'',level:lv.value,section_id:+sl.value}));
      if(!rows.length)return say('مفيش حاجة تتضاف');if(!confirm('تضيف '+rows.length+' كلمة؟'))return;go.disabled=true;
      try{const res=await api('/rest/v1/thabit_words?on_conflict=section_id,term_key,field&select=id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=representation'},body:JSON.stringify(rows)});info.textContent='اتضاف '+res.length+' · مكرر واتساب '+(rows.length-res.length);ta.value='';load()}
      catch(e){info.textContent=e.message}go.disabled=false}});
  }
  async function exportCsv(){
    const cols=['term','ar','extra','level','section'],sn=Object.fromEntries(SEC.map(x=>[x.id,x.name]));
    const rows=W.filter(match);if(!rows.length)return say('مفيش كلمات تتنزل');
    const a=el('a',null,{href:URL.createObjectURL(new Blob(['﻿'+[cols.join(),...rows.map(w=>cols.map(k=>csvCell(k==='section'?sn[w.section_id]:w[k])).join())].join('\r\n')],{type:'text/csv'})),download:'thabit-words.csv'});a.click();say('نزّلت '+rows.length+' كلمة (حسب الفلتر)');
  }
  load();
}

const openWords=()=>{$('ov').hidden=false;$('msg').textContent='';$('view').textContent='';if(typeof window.token!=='function'&&!panelToken()&&!tok)return needLogin();words()};
const openUI=want=>{$('ov').hidden=false;$('msg').textContent='';$('ttl').textContent=want?'منهج الطالب':'المسار والمنهج';start(want)};
$('close').onclick=()=>{if(dirty&&!confirm('فيه تعديلات لسه ماتحفظتش. تقفل؟'))return;dirty=false;$('ov').hidden=true};
sh.addEventListener('change',e=>{if(e.target.type!=='file'&&e.target.closest('.card'))dirty=true});
window.ThabitAdmin.openStudent=id=>openUI(id);window.ThabitAdmin.openCurriculum=()=>openUI(null);window.ThabitAdmin.openWords=openWords;
}
window.ThabitAdmin={openStudent:()=>{},openCurriculum:()=>{},openWords:()=>{}};
if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
})();
