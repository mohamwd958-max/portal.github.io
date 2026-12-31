# Agent notes (shared between agents)

Protocol:
- One file per work stream. Every item has a status: `[ ]` open, `[~]` in progress, `[x]` done (with commit hash).
- When you finish an item, tick it and add the commit. If you stop midway, leave it `[~]` with what is left, so the next agent can continue.
- Pull (`git pull --rebase origin main`) before editing; commit notes together with the code.
- Owner speaks Egyptian Arabic; reports to him in Egyptian Arabic. He is the admin.

Streams (priority order set by owner, 2026-12-31):
1. `01-placement.md`  - placement.html interactive flow, plans, data capture
2. `02-batches-waitlist.md` - batches / seats / wait list / trainer availability (DB + native app + trainer page + admin page)
3. `03-trainer-page.md` - trainer.html + native trainer page cleanup and wiring
4. `04-space.md` - Space (board.html): match whiteboard behaviour (LAST, do not start before 1-3)
