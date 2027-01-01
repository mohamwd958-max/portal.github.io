# 03 Trainer page (trainer.html + native trainer screens)
Owner: time is running out. Order: (a) connect placement -> trainer page, (b) owner's own page, (c) final cleanup.

## STATUS 2027-01-01 (Claude)
- [x] trainer.html rewritten (Arabic RTL): trainer controls HIS batch (seats total/booked steppers, available/full toggle, free-text availability) via `staff_wave_update` (allowed for admin or waves.trainer_id = auth.uid()); sees applications on his batches (full profile, rank, time, discount, payment-proof flag, WhatsApp) via `trainer_leads()`; "جديد" badge = newer than last visit (localStorage `thabit_trainer_leads_seen`); existing students list kept (`trainer_my_students`). DB: `trainer_my_batches()`, `trainer_leads()` (tested with a simulated trainer JWT).
- [ ] Real push notification to the trainer when a lead joins (only the in-page "new" badge exists; needs a trainer notification channel).
- [ ] Native app: no trainer-login screens yet (trainers use trainer.html). Native admin app shows leads + steppers since v0.5.58 (thabit_app b1c59d2).
- [ ] Owner's own page (Batch 0) wired the same way: admin sees every batch/lead in the native Batches screen; a personal "my batch" view for the owner is still open.
- [ ] Final cleanup: remove useless items from admin/trainer pages (needs owner's list of what is useless).
