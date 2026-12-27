# Space — batch 2 spec (owner's requests, summarised faithfully)

Owner talks Egyptian Arabic by voice. He is the admin; trainees are students. Phone is his main device. Keep UI minimal, professional (Miro / Samsung Notes feel).
Code: `board.html`, `Css/board.css`, `js/board.js`. Bump `?v=` on the script tags after each change. Flutter wrapper: thabit_app `lib/admin/space_page.dart`.

## A. Left button column (`#zoomBar`)
- Same width as the other big toolbars (left toolbar / undo-redo / hamburger).
- Eye (view-only) button: NO border; the icon's stroke itself is dark yellow (e.g. #ca8a04).
- When view-only mode is on, the "exit" button must appear in EXACTLY the same place the eye was (other buttons just hide; nothing moves).

## B. Text — two different modes
**Draw mode** = normal. **Type mode** = starts when a text box is being created/edited (keyboard open), ends when the keyboard closes -> everything returns to normal.

1. Tap an existing text: ONE tap selects it and opens its options immediately (no double tap). Camera zooms to 80% if currently smaller (never zooms out if already larger),
   and the text is centred on screen.
2. Options bar sits right UNDER the text, small, scaled relative to the text size. Buttons: pencil (edit text), colour, copy, close, delete.
   Colour = ONE rainbow circle on top; tapping opens the palette (solid colours OR slide the finger across a spectrum); the last colours used appear below it as quick buttons.
3. Per-letter formatting is NOT wanted on phone (owner: it messes things up). Whole-text formatting only (colour, size, bold, italic, underline, strike-through).
   Long-press a word may select that word; "select all" on long-press of whole text. Keep it simple.
4. Creating a new text: tap = box appears immediately (even empty) with border; width = first line typed; once the user presses Enter the width freezes and only height grows;
   user may resize by handles. Make the handles smaller (corner squares + side pills are too big and hide the word).
5. Keyboard open (type mode): options bar goes ABOVE the keyboard (horizontal, draggable left/right): colour (rainbow), size, B, I, underline, strike, copy, delete, close.
   No drawing tools. The left vertical buttons (undo/redo, zoom) become a small HORIZONTAL row on the left so they never cover the text.
   The text being typed is kept vertically centred in the free area above the keyboard (follow the caret while typing more lines); zoom ~80%.
6. Text size default stays relative to zoom as before; when typing starts the camera goes to ~80% so it is readable.

## C. Lasso selection (select tool)
- Long-press (touch) or drag (mouse) on empty space and DRAW a free-form dotted loop; objects the path touches are highlighted live with outlines while drawing.
- After release: move all together, or delete all. (A rectangular marquee exists already — replace/extend with free-form path.)

## D. Instant sync (after A–C)
Why it is slow today (diagnosed):
1. Strokes are only broadcast on pointer-up (`dirty()` at gesture end) -> viewers see them after they finish, not while drawing.
2. Every broadcast is the WHOLE board snapshot (`snap()`), no per-object deltas -> heavy, last-writer-wins.
3. Images not yet uploaded are not in the live payload; receiver waits 1.8s then reloads the whole board.
4. Receiver postpones remote updates while it is drawing/typing.
Fix plan: stream stroke points every ~50ms (`stroke` event by object id), send per-object ops (add/update/delete), send image thumbnails, keep full snapshot only on join + periodic hash check.

## E. Follow mode ("اتبعني")
- Admin-only button in the left column under full-screen. Green when on. Broadcast `view` {cx, cy, z, vw, vh} (world-space centre, zoom, presenter viewport size) ~10/s while moving.
- Viewer: shows a pill "بتتابع الأدمن" with "حر" to stop following locally. Camera: fit the presenter's visible world rect into viewer viewport: z = min(vw_v/(vw_p/z_p), vh_v/(vh_p/z_p)), centre on (cx, cy).
- Default OFF (everyone free).

## F. Later (not now)
Laser pointer + spotlight (dim layer with a bright spot ~1–2 words wide), rich per-letter text, shapes as live objects (connectors from mid-edge handles, text inside, border style/opacity/radius).

## STATUS (2026-12-27)
Done & pushed: A (column width/eye), B (one-tap text bar under text, typing bar above keyboard with B/I/U/S/size/colour, camera 80%, handles smaller, border while editing),
C (free-form dotted lasso, live highlight, move/delete all), D (per-object `ops` events, `sk` live stroke streaming, full snapshot only on hello + every 10s if changed),
E (follow mode: admin button `#btnFollow`, `view` event, viewers camera-locked with pill "بتتابع الأدمن · حر").
Not verifiable from the sandbox (Supabase realtime is blocked): D and E need a real two-device test. Per-letter text formatting intentionally NOT built (owner: not wanted on phone).
Left: laser/spotlight (F), live shapes (F).
