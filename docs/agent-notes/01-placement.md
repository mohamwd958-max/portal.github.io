# 01 Placement page (placement.html) - owner spec 2026-12-31

Status legend: [ ] open  [~] in progress  [x] done

## Plans / cards
- [x] Remove the "ألفا" card (done, 3 cards left). Keep 3 plans: صلنسية (3 days), كروز (4 days), تربو (5 days).
- [ ] Turbo card: background = image the owner sends (waiting for the image). Ask owner if not in the repo.
- Prices now: 3d 4,500->4,000; 4d 5,750->5,250; 5d 7,000->6,500; discount shown always.
- [x] Page stays open after day 25 (only final submit blocked) - commit 3339e0a (other agent).

## Interactive flow (one page, no lock-outs, progress line on the right, home button on top)
Back button = go to previous step inside the page (history), never leave the app.
1. [ ] Student or trainer? Trainer -> apology (trainer features not ready) + WhatsApp business button. Student -> continue.
2. [ ] Name, phone (mandatory), gender, age (optional, ask regardless of name).
3. [ ] Study / work: graduate or studying; faculty/university/year (or what + where + which year); in Egypt or abroad (ask only if clearly abroad university); working? full/part time; availability: day (morning->maghrib) or night (maghrib->fajr). If work: company, field, position, language used at work.
4. [ ] Why English? MULTI-select categories (real, distinct, ~15-20 curated Arabic labels, stored in English keys) + free text with suggestions while typing. Remember choice.
5. [ ] Level: "تقيّم لغتك الإنجليزية بكام من 10؟" small wheel picker (scroll up/down), optional note; "add more details" -> 6 wheels: listening, reading, writing, sentence-building, pronunciation, voice acting/performance; overall auto-averages.
6. [ ] Usage: how many times per WEEK uses English (daily / every 2 days / 3x / weekly / less), difficulty (professional vs casual), with whom (Indians, Pakistanis, Americans, British...).
7. [ ] Days per week they can commit (3/4/5) -> recommended plan shown focused; other plans reachable by a small control in the same page (no new widget); can switch, summary updates. Discount always shown.
8. [ ] Start date: first working day of NEXT month (skip official holidays from the app's holiday list). Ask "ready to start from <date> if a trainer is available?" Options: yes -> wait list; need time -> choose months/free text; urgent -> WhatsApp button.
   Do NOT ask "can you start next month"; assume yes, tell him to contact us >= 1 week before if something prevents it.
9. [ ] Choose trainer: list all batches; batches with seats = green & tappable; full = thin light red border but viewable. Show seats left (e.g. 3 of 6) and his number if he joins (4th, 5th...). Trainer demo (image now, video later). Joining a full batch = that trainer's wait list. Nothing about the user is saved yet at this point.
10. [ ] Collect remaining info + Save (only name + phone mandatory). Notify trainer with details.
11. [ ] Mandatory tests: EF English test + 16 Personalities (Arabic). Copy-link buttons: "copied, send results to our number". If he opens the link directly -> afterwards show "Upload results" (screenshot). If cannot -> contact us on WhatsApp. No "send us a message to register your number" (we already have it).
12. [ ] Payment: 500 EGP booking deposit, deducted from first payment (e.g. 4000 -> 3500). If we don't continue: refund 25% ONLY (remove every other refund % in the page); rest = account/seat-reservation fees. Explain monthly bill = paid in first 7 days of the month and how the 500 relates. Then "upload payment proof" (screenshot) -> request sent to admin, "will be reviewed soon".
13. [ ] Policies & terms in the same nice style, confirm read. Thank-you: "we'll contact you soon".
14. [ ] Final progress line (3 steps): 1 intro page done (green, has inner sub-progress), 2 trainer contact (orange pending, "during this month"), 3 first session (dimmed). Show summary (plan, trainer, data). Option to change plan (3 cards) -> summary updates.

## Memory (replace the old "locked out / go back" behaviour)
- [ ] Page ALWAYS opens normally, scrollable. Remember all entered info; never re-ask answered questions; let him edit; never block on a step already answered.
- [ ] Returning visitor: "أهلاً بيك مرة تانية يا <name>، فاكر إنك ... ده أنت؟" yes -> continue / "go back to where you stopped" shortcut; no -> "clear session" wipes data and restarts.
- [ ] Store timestamp of first booking/entry on his profile: if a discount was active then, he stays eligible even if the discount ended later.

## Data model (decide + document here when done): where waitlist/placement answers are stored (Supabase).


## STATUS 2027-01-01 (Claude, session 01JH3gbr...)
Built as a separate wizard: `js/plflow.js` + `Css/plflow.css` (overlay `#plf`, opened by the "أنا طالب" / "أنا مدرب" buttons on the intro; the old scroll page stays underneath and is reachable via "شوف التعريف الكامل" inside the wizard). Plans/prices are read from the page's own `.systems .plan-card` DOM (single source of truth; discount auto-disappears from 1 Jan 2027 so the wizard shows real prices 4,500/5,750/7,000).
Actual step order: why (multi) -> level (wheel + 6 skills) -> usage (per WEEK) -> days -> plan (+others) -> start date -> trainer (batches list) -> me (name/phone mandatory + gender/age/study/work/availability/courses) -> saved (number) -> tests (EF + 16 Personalities, copy/open + upload screenshot) -> pay (500 EGP, 25% refund only, proof upload) -> policies -> done (3-step progress + summary + change plan).
- [x] Alpha removed; trainer -> apology + WhatsApp; back = in-wizard history; home button; right progress line; welcome-back + "clear session" (pl_forget).
- [x] Refund text now 25% only everywhere in placement.html (wrap-up message, policies list, WhatsApp text). NOTE: assets/thabit-policies.pdf still has the OLD 25%/50% text - [ ] regenerate PDF.
- [x] DB (migrations placement_flow_*, pl_*): table `placement_leads` (sid, data jsonb, plan, wave_id, kind batch|wait, first_at, discount_eligible), RPCs pl_batches / pl_save / pl_status / pl_step / pl_forget / pl_link_request / pl_holidays / admin_leads / staff_wave_update. Uses the other agent's `waves.force_full` + `avail_note`; `taken = waves.joined`. A lead that lands on a full batch is ALSO mirrored into the other agent's `waitlist` table (so the native app's wait-list screen shows everyone).
- [ ] Turbo card background image: owner has not sent it yet.
- [ ] Trainer demo media (waves.demo_img / demo_video columns exist, no upload UI yet) - see 02.
- [ ] Native app: show `admin_leads()` (full profile, rank, first_at, discount_eligible) in the wait-list/batches screen - see 02/03.
- [ ] Notify trainer when a lead joins his batch (blocked on trainer notification channel).
- [ ] Test link URLs live in TESTS at top of js/plflow.js (EF SET + 16personalities Arabic) - owner may replace.
- [ ] Old flow pieces still in placement.html (lock after sending, WhatsApp pop-up) are untouched; wizard is the new main path. Remove once owner approves.

## Rules set by owner 2027-01-01
- [x] Discount (500 EGP off first month) stays ON for anyone applying up to and including 25 March 2027 (placement.html script + `pl_save` eligibility). Cards say so. Owner may add exceptions for the last days of March later.
- [x] Applications are closed (final submit only) from the 25th to month end, every month (`o.day >= 25`); page stays open for reading.

## 2027-01-02 old wrap-up section (`#wrapup`) aligned with the wizard
- [x] The old "يالّا نكمّل على واتساب" button is now "كمّل للخطوة الجاية" and opens the wizard (capture listener in js/plflow.js; the old wa-pop name/phone/payment dialog is no longer reachable from it). The wrap-up message now describes the new order (questions -> plan/trainer/details -> 2 tests -> 500 EGP deposit, 25% refund).
- [ ] The old `#wa-pop`, `#pl-done`, `thabit_pl_sent` lock code is dead weight now; remove once owner confirms.

## 2027-01-02 old "done/locked" page removed
- [x] `#pl-done` ("thanks... look again / download policies") is hidden for good, and the lock after sending (`pl-done`/`pl-locked` body classes, `thabit_pl_done` / `thabit_pl_sent` keys) is disabled; stale keys are cleared on load. The page always opens normally from the top; the wizard remembers the data (welcome-back screen: continue / review from the start / clear session).
- [ ] Dead code still in placement.html (`#pl-done` markup + CSS, `#wa-pop` flow, `sendWa`) - delete when owner confirms.
