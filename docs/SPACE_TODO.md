# Space (board.html / js/board.js) — handoff notes

Owner's spec (Egyptian Arabic, voice-dictated). Goal: behave like a professional whiteboard (Miro / whiteboard.com style).
Files: `board.html`, `Css/board.css`, `js/board.js` (canvas engine, cloud sync), `js/boardadmin.js` (legacy overlay, now only when embedded).
Cache-bust: bump `?v=` on the two script tags in board.html after every change.
Backend: Supabase project `vkfexceitwjmxncwceqb` (tables `space_boards`, `space_links`, `space_link_guests`; RPCs `admin_space_*`, `space_link_*`).
Flutter side: repo `mohamwd958-max/thabit_app`, `lib/admin/space_page.dart` (WebView of board.html).

## Done (already pushed)
Share panel (view-only + personal edit link, non-expiring), owner link -> "open all my spaces" login, all students listed in boards menu,
grid colours (whiteboard style, minor+major lines), eye/view-only mode, zoom column on the left (full-screen, eye, fit, wheel on touch / +- on desktop, %),
connected-people pill (edit / mic / kick), phone title hidden, pen flyout closed by default, marquee multi-select (mouse drag; touch long-press then drag),
add picture from device / from "scratches" (own or a student's board), screenshot buttons hidden where getDisplayMedia is unsupported (phones).

## TODO (not built yet)
1. **Laser / spotlight tool** (shortcut: hold a key + left click, or toolbar button). Two modes: (a) laser = glowing green dot with fading trail, visible to everyone live;
   (b) spotlight = whole canvas dimmed lightly, one soft circle (~1–2 words wide) left bright around the pointer. Ephemeral (not saved), broadcast through the live channel.
2. **Instant sync**: saves feel slow. Make local edits broadcast immediately (live channel) and debounce the DB write separately. Target: what I draw appears at others in < 300 ms.
3. **Rich text**: select letters inside a text box -> small floating toolbar directly under the selection: colour, size, bold, italic, underline, strikethrough.
   Text creation: tap = box wraps the typed word automatically (already auto-width; trailing spaces don't widen), resize only by dragging handles.
4. **Shapes are live objects**: after creating a rectangle/circle, tapping it selects it with 4 corner handles + midpoint handles; dragging from a midpoint pulls an arrow
   (small arrowhead) that snaps to another shape's side and follows it when moved (connectors exist: `t:'c'`, `hitHandle`, check they work for all shapes).
   Typing inside a shape (double tap), text colour, border colour, opacity, dashed/dotted/solid, thickness, corner radius (rounded vs sharp).
5. **"Presenter follows" (screen-share like)**: option for admin to make viewers follow his viewport (centre + zoom in world units, scaled to each device's screen,
   so a phone viewer sees the same focus area as the desktop presenter, with the wider side padded). Needs `follow` state in the live channel; viewers keep free pan when off.
   Open design question was answered in chat: recommend "presenter mode" (follow) as an admin toggle, default = everyone free.
6. Phone: confirm fullscreen + landscape lock inside the Android WebView (needs WebChromeClient onShowCustomView in thabit_app `student_web.dart`/`space_page.dart`).
