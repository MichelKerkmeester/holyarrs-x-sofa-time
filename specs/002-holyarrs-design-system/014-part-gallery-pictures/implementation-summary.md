# Implementation Summary: Phase 14 part-gallery-pictures, repair round

## What the repair changed

The first round drew all 91 galleries and every check was green, but a person looked at the pictures and many showed nothing useful. This round repaired the capture and the fixtures, captured all 91 galleries again, and looked at every picture at full size.

- Every view now carries a label above it: `Desktop, light`, `Phone, light`, `Desktop, dark`, `Phone, dark`. Both views of a row get the same height, and the space around a shorter shot fills with the page colour of its mode, so no black strip stands where the views differ.
- Each shot crops to the drawn box with 24px around it. The crop counts shadows and focus rings, so nothing is cut.
- A part taller than the window grows the window before the shot, so no view cuts it. The width stays, so layouts that read the viewport width do not move.
- Raw snippet markup keeps one root element, because the snippet renderer keeps the first root and drops any root after it.
- Overlay parts are captured around the trigger and the opened part, not the whole window. A fixture may name a selector to crop to, and may press the trigger first.
- Parts that belong on a picture draw on a made-up gradient backdrop in all four views.
- Parts that fill a box get one, and wide parts get the width a page gives them.
- Fixtures fill the props and snippets the pages of the app use, so no part shows an empty control, a bare word or a missing path.
- Parts with several looks show them side by side under their names, read from the props of the part.
- The capture fails a view when too few pixels differ from the page, when a drawn pixel touches the edge of the view, or when the drawn pixels cover less than a tenth of the view in both directions. A fixture may excuse a check with a reason, for one view kind or for all.
- The preview cache moved out of the repository root into the test scratch folder.

## What I looked at

I looked at all 91 gallery PNGs at full size after the repair. One line per picture:

### Atoms

- ActionButton: a glass plus Add to library pill centred on the made-up gradient backdrop, in all four views.
- AdminLinkButton: an Open settings button, light grey in light mode and dark in dark mode.
- ArtPill: a 4K pill, filled grey in light mode and outlined in dark mode.
- ArtPlaceholder: a poster tile with the made-up initials QH on a gradient, in all four views.
- Avatar: three round initials avatars "CJ" at 20, 32 and 44 px with size names, in all four views.
- Badge: two "New" badges named surface and art, the art one filled grey, in all four views.
- BrandMark: the red and grey diamond logo mark centred with margin in all four views.
- Button: six named variants primary, secondary, plain, destructive, disabled and busy, the busy one with a spinner, wrapping onto two rows on phone.
- ConnectHelp: the "How to fix it" link, all the part draws, in all four views.
- Field: three named states input, with help and with error, each a "Library name" label over a filled input box, the help line grey and the error line red, stacking on phone.
- IconButton: four named variants plain, tinted, filled and glass, each a plus icon on the made-up gradient backdrop, the plain one a bare icon.
- Icon: eight named icons plus, search, download, settings, heart, star, bell and trash, wrapping onto a second row on phone.
- Isolated: the sentence "Saved to /media/Movies/Quiet Harbour on Monday." with the path kept whole when the line wraps on phone.
- KeepTick: a green rounded tile with a white check mark, its Keep label carried as the aria-label, in all four views.
- OrbitMark: the round logo with the red and grey diamond inside an orbit ring, in all four views.
- PersonText: the sentence "Asked by Maria Silva on Monday." with the name keeping its direction marks, in all four views.
- PillButton: a "Movies" pill button, light grey in light mode and dark grey in dark mode.
- Poster: a tall made-up poster tile with the initials QH on a blue gradient, centred with margin in all four views.
- ProgressBar: three named values 25 percent, 64 percent and 100 percent, the full one green with a check, side by side on desktop and stacked on phone.
- RowIcon: four named variants search, grid, folder and trash, each a bare icon on the unfilled round button, the action label a hover tip, in all four views.
- SettingsTile: a grey rounded tile with a white gear, in all four views.
- Skeleton: five named placeholder shapes lines, block, poster, wide and circle, the lines one three bars with a shorter last bar, stacking on phone.
- StatusDot: five named tones missing, have, part, downloading and failed, each a coloured dot, in all four views.
- StatusIcon: nine named states pending, upcoming, searching, downloading, importing, processing, ready, failed and declined, wrapping onto a second row on phone.
- TestTag: a green "Connected" tag with a check, clear of the edges in all four views.
- Words: the whole sentence "On any device, open example.com/activate and enter ABCD-1234. This page waits until you approve." wrapping on phone.

### Molecules
- AddChoices: two rows Movies and Shows, each with an icon, a title, a line of body text and a chevron.
- CardBadges: a poster-sized made-up art card with a green check mark at its top right corner and a red "New episode" tag at its bottom edge, in all four views.
- Chip: two named chips chosen and not chosen, both reading Drama with a small x, the chosen one filled dark.
- ChoiceBar: a Grid and List segmented control with Grid chosen, the chosen segment a raised pill on the track.
- EmptyState: an info icon, the heading "Nothing here yet", the line "Add your first item to see it here." and a red Add item button with its text.
- FilterChips: two filter chips Movies and Shows, Movies chosen and filled dark, in all four views.
- FolderSeen: a green check with the words "3 folders found", in all four views.
- FollowButton: a rounded-square glass bell button centred on the made-up gradient backdrop, the form the app uses at rest, its Follow label a hover tip.
- FormActions: the note "Draft saved 2 hours ago" beside Cancel and Save changes on desktop, wrapping onto two rows at phone width with the buttons side by side.
- LibrarySection: a Library heading with the line "Versions, files, releases, subtitles and history" and a chevron, and a Recently added row under it, the subtitle wrapping below the title on phone.
- LoadError: a warning icon in a red circle, the heading "Could not load this.", the line "Try again in a moment." and a Try again button with a refresh icon.
- MoreOptions: a "> More options" disclosure row, grey in light mode and light in dark mode.
- PageHeader: a large Library title with a Sort action at the right end, in all four views.
- PersonCircle: a green circle with the initials CJ and the name Casey Jones under it, in all four views.
- RatingsStrip: the IMDb tag, the score 8.5 and a red dot with 92 percent, drawn on the made-up gradient backdrop in all four views.
- SegmentedControl: a Grid and List control with Grid chosen as a raised pill, in all four views.
- SettingGroup: a Downloader group box holding a Name label over a filled input reading My downloader, in all four views.
- SettingPick: an Auto button with a chevron, light grey in light mode and dark in dark mode.
- SettingRow: two named rows switch on and switch off, each an Autoplay label with the tip "Play trailers on hover" and a real switch, red when on and grey when off, stacking on phone.
- SettingsGroup: a Downloads heading over a card holding two rows, Keep up to date with a red switch and Refresh details with a red Refresh action, in all four views.
- SettingsLinks: a card with two links, Account over "Name and sign-in" and Library over "Folders and scanning", each with a chevron.
- StatusCard: a Status heading over a card with a blue dot, the title Quiet Harbour and the line "Downloading now".
- StatusLabel: five named looks have, downloading, failed, not out yet and missing, each a dot with its words in a pill, the not out yet one a ring without fill, wrapping on phone.
- StatusPill: eight named kinds in_library, downloading, missing, requested, approved, turned_down, failed and coming_soon, each a coloured pill with its words, wrapping on phone.
- TitleSection: a Cast heading with the line "The people in it" on desktop, and the collapsible phone form with a chevron between two hairlines.
- TitleTabs: an Overview and a Library tab, Overview chosen with its underline, in all four views.
- VersionRoutingFields: a Download with select reading "Automatic (use normal routing)" with its hint, and a Category input with its hint, wide on desktop and narrow on phone.
- VersionRows: two rows, 1080p with Main and Any tags and 720p with an Any tag, each with a chevron, in all four views.

### Organisms

- ActionMenu: the "..." trigger with its menu open beside it, holding Edit with a pencil and Remove with a red trash icon, readable in all four views.
- Billboard: a wide hero banner over the made-up backdrop art, with Quiet Harbour, the line "2024 · Movie" and a Watch now action at its lower left, full desktop width and phone width on phone.
- Confirm: the hint line "Confirm it's you first.", a HolyArrs password label over an empty input, a muted red Confirm button that stays disabled while the input is empty, and a plain Cancel button.
- FolderBrowse: a Pick a folder panel with the breadcrumb home, media, Movies, the line "No folders in here.", the path /media/Movies and Close and Use this folder buttons.
- FolderField: an input holding the path /media/Movies with a folder icon, a green check and an x, and the line "3 movies found" under it.
- FolderPopup: the Pick a folder panel over its scrim, the scrim filling the view around the readable panel, in all four views.
- GrowCard: a card grown from its anchor, with the made-up poster art and Quiet Harbour over it, then the title, the line "2024 · 1h 58m · PG-13 · 8.4", the moods Quiet, Drama, Mystery and a chevron button, readable in all four views.
- HeroMotion: the made-up backdrop picture filling the box in its resting state, wide on desktop and narrow on phone, no text because the part draws pictures only.
- HoverPreview: a preview card with the made-up backdrop art fading into its info strip, the title Quiet Harbour and the line "Movie · 1h 58m · 2024 · Drama · Mystery", readable in all four views.
- LibraryRow: a Season 1 row with the count pill 3 / 10, its own slim bar at 30 percent, a chevron and a search action, the action moving into a "..." menu on phone as the part does.
- Menu: the "..." trigger with its menu open under it, holding Edit with a pencil and Remove with a red trash icon, readable in all four views.
- PageLoader: the logo mark with a red arc spinner and the words "Loading library", readable in all four views.
- PluginCards: a card reading Demo plugin, 12 Items tracked and Since Monday, in all four views.
- Popover: the "..." trigger with its popover panel open under it, holding the line "Extra detail here", readable in all four views.
- PosterCard: the made-up QH poster art with the title Quiet Harbour under it, in all four views.
- SaveBar: an amber dot, the words "Unsaved changes", a Discard action and a red Save button, in all four views.
- SettingsCard: a Playback card with the description "How trailers play on a title page.", a Quality label over an Auto select and the hint "Auto picks the best file for the screen."
- Sheet: the Details sheet over its scrim, with the description Quiet Harbour, two season rows (Season 1, 10 episodes and Season 2, 8 episodes) and a Close footer, the phone form a bottom sheet with a drag handle.
- Shelf: a Recently added heading with a See all link and three made-up poster cards, Quiet Harbour 2024, Night Ferry 2023 and Glass Meadow 2026, all three fitting the phone row.
- TagInput: two chosen tags Drama and Mystery as chips with their x marks, over an input with the placeholder "Add another tag".
- TitleCast: a Cast and crew heading with a See all link and five made-up people without photos, Casey Jones, Maria Silva, Tomas Berg, Ada Merrill and Ravi Patel, each an initials circle with a name and a role, all five on desktop and the first four on the phone, where the row clips at its own scroll edge and the fifth stays hidden.
- TitleHero: the Quiet Harbour hero at full desktop width and at phone width, the made-up gradient art with its circle, the big title and the meta line 2024 · 1 hr 58 min · Movie with the PG-13, 8.4, 4K and In your Library chips.
- TitleInfoMenu: the capture presses the "..." trigger on the made-up art card, the menu opening beside the card on desktop and as a bottom sheet over a scrim on the phone, with the Asked by Casey, Searched 1 d ago and Report rows.
- TitleReviews: the Ratings & reviews heading with the 8.4 score and 12K ratings, and one made-up review from Casey Jones dated Dec 20, 2026 with a 9 star chip, its text and 42 likes.
- TitleRows: the title page rows at full desktop width, Where to stream with the Madeupflix and Harbour Plus chips, Ratings & reviews with the 8.4 score and one review, Harbour films with the Night Ferry card and More like this with the Night Ferry and Glass Meadow cards, stacked on phone.
- TrailerPlayer: a local test clip that ships with the repo playing in its 16:9 box, colour bars and a circle outline, with the glass pause and expand controls at the lower right, in all four views.
- WideCard: the made-up Quiet Harbour wide card, its gradient art with the QH initials and the title under it, in all four views.

### Skeletons

- Orbit: the thin loading circle with its red arc, centred with margin in all four views.
- Silhouette: three placeholder bars above a large rounded block, with a Loading... pill and its spinner resting on the block, in all four views.
- SkCard: a tall poster placeholder with a long and a short text bar under it, in all four views.
- SkGrid: four poster placeholders with their text bars, one row on desktop where the empty grid tracks stay page colour on the right half, and two by two on phone.
- SkPerson: a large circle placeholder with a long and a short text bar under it, in all four views.
- SkRail: a heading bar over a row of eight poster placeholders with their text bars, the desktop view clipping the last one at the rail's own right edge and the phone view showing the first two.
- SkRowTitle: one rounded title bar, centred with margin in all four views.
- SkSettings: a card outline with a heading bar and three rows, each a short label bar over a wide control bar, in all four views.
- SkTrackRow: a small circle, a long bar and a short bar over a hairline, in all four views.
- SkWide: one wide rounded placeholder block, in all four views.

## Known limitations

- The phone views of Sheet, FolderPopup and TitleInfoMenu show the scrim or the bottom sheet reaching the view edge, because the app draws them that way. Each fixture names the reason.
- The card shadow of GrowCard and HoverPreview reaches the phone view edge. The fixtures name the reason.
- TitleCast shows the first four of its five people on the phone, and SkRail clips its last poster on desktop. Both are the parts' own scroll clipping, not the capture cutting them.
- SkGrid draws four cards at page width, so the empty grid tracks stay page colour on the right half of the desktop view.
- TrailerPlayer plays a local clip, so the picture holds one frame of it. Two full captures produced byte-identical files, so the frame is stable here.
- The light views of Sheet and FolderPopup show page colour below the scrim where the desktop shot is shorter than the phone shot. That is the row fill the gallery rules ask for.
- FollowButton shows its icon-only rest form, and its label is a hover tip. KeepTick carries its label as an aria-label. HeroMotion draws pictures only, so it shows no text.
- The preview harness logs a benign ResizeObserver loop notice from the Vite client. The capture filters it.

## Verification

Every command below ran from the repository root after the repair and exited 0.

- `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs` exits 0. 40 tests pass, none fail.
- `test "$(node design-system/scripts/part-preview.mjs --list)" = "parts 91 fixtures 91"` exits 0.
- `node -e "const p=require('./design-system/pictures.json').pictures;if(p.filter(x=>x.kind==='part').length!==91)process.exit(1)" && node design-system/scripts/capture-screenshots.mjs --check` exits 0 and prints `pictures 447 ok`.
- `test "$(find design-system/components -name '*.png' -size -2048k | wc -l | tr -d ' ')" = "91"` exits 0.
- `rg -q 'looked at' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` exits 0.
- `rg -q 'part-preview' sk-code--holyarrs/references/browser-tests.md` exits 0.
- `test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0.

The full recapture (`node design-system/scripts/capture-screenshots.mjs --apply --parts`) printed one `ok` line per part, 91 in all, and ended with `pictures 447 ok`. Two full captures produced byte-identical PNG files, so every picture described above is the file on disk.

---

# States tables round, atoms

## What the round changed

The owner asked for a picture of every state of every part, on top of the galleries. This round built the shared form for that and applied it to all 26 atoms. The molecules, organisms and skeletons are still to do and are listed as such without failing the check.

- A fixture field `states` names a labelled table. One row holds each variant, with its name at the left in small quiet letters. One states row holds each main variant, with one column per state and the state name above.
- The check derives the states and variant values from the part's own code. A derived item that neither the picture lists nor the fixture excuses with a reason fails the check. A state cell equal to its rest cell, pixel for pixel, fails too. Both rules were proven by a red test first.
- Hover, pressed and focused come from a real pointer and keyboard in the browser. The other states come from real props. No state is faked with own CSS.
- The four views stay: light and dark, desktop and phone. A fixture may set `views: 'modes'` when the phone form equals the desktop form, and hover and pressed columns stay desktop only, because a phone has no mouse.
- The table stands at `states/<layer>/<gallery>-states.png` with a `.json` sidecar, outside `components/`, so the gallery count stays one picture per part. The ledger entry has kind `part-states`.
- A row that belongs on art draws its own backdrop. A row can ask for a width, for a root that grows to fill its parent.
- The form is documented with a worked example in `design-system/preview/README.md`, and the capture rules in `design-system/scripts/README.md`.
- IconButton was repaired: only the glass variant draws a backdrop now, so the plain variant and the labels stay readable on the page surface in light mode.
- PersonText now shows both of its forms, a plain name and a deleted name between its invisible marks.
- Avatar, Poster and ArtPlaceholder show real public works with their real pictures, stored as local files under `design-system/preview/art/`. No request goes outside during a capture. OrbitMark shows its still form, and TestTag both of its forms.

## What I looked at

I looked at all 15 states pictures and the 8 repaired galleries at full size after the final capture. One line per picture:

- ActionButton states: rows for both tip positions, a round row with rest and chosen, a tip row with rest, hover, pressed and focused, and a pill row with rest, disabled and busy, in all four views.
- AdminLinkButton states: six variant rows and a states row with rest, hover, pressed and focused, in all four views.
- ArtPill states: five tone rows with a visible glyph tint and a compact chip, each on a drawn backdrop, in both modes.
- ArtPlaceholder states: four shape rows with the DP initials, and a poster states row whose busy cell shows the still sweep band, in both modes.
- Avatar gallery: the real photo of Timothée Chalamet in a circle, the initials form at two sizes, and the bare form without a circle, in all four views.
- Badge states: the surface chip and the art pill on a drawn backdrop, in both modes.
- Button states: six variant rows and a states row with rest, hover, pressed, focused, disabled and busy, in all four views.
- Field states: a required row with the red star and an input states row whose error cell shows the red error line, in all four views with the larger phone input font.
- IconButton gallery: plain, tinted and filled on the page surface with readable labels, and glass alone on a drawn backdrop, in all four views.
- IconButton states: six variant rows, a plain states row with tooltips, a tinted states row with disabled, chosen and open, and three tip side rows, in all four views.
- KeepTick states: on, off, part and small rows, and an off states row with rest, focused, disabled and chosen, in both modes.
- OrbitMark gallery: the turning form with its ring arc and the still form without it, in all four views.
- PersonText gallery: the plain sentence and the deleted form with the slashed circle and muted name, in all four views.
- PillButton states: primary and small rows, and a states row with rest, hover, focused and disabled, in all four views.
- Poster gallery: the real Dune: Part Two poster next to the DP placeholder, in all four views.
- ProgressBar states: seven rows covering every tone, both sizes, the art form on a backdrop and the finished check, in both modes.
- RowIcon states: a search states row with rest, hover, focused and disabled, in all four views.
- SettingsTile states: four size rows, in both modes.
- Skeleton states: five shape rows and a three line stack, in both modes, drawn as the still silhouettes reduced motion gives.
- StatusIcon states: nine status rows, in both modes.
- TestTag gallery: the green Plex tag with a check and the red Not connected tag, in all four views.
- ArtPlaceholder gallery: the DP initials tile for Dune: Part Two, in all four views.
- ActionButton gallery: the round, pill and primary forms on the drawn backdrop, in all four views.

## Corrections to the part list

The list in the dispatch was read by a script and corrected against the code:

- Button has pressed in its code, which the list missed, and no empty state.
- KeepTick has no hover and no pressed. Its states are chosen, disabled and focused.
- ActionButton, IconButton and PillButton have no empty state. AdminLinkButton has pressed, which the list missed.
- BrandMark, Poster, StatusDot, StatusIcon and OrbitMark have no busy state. No aria-busy marker and no busy or loading prop exists in their files.
- Avatar, Badge, Isolated, PersonText, Skeleton, TestTag and Words have no coded empty state. An empty input is a degenerate case, not a state the code draws.
- Words has no error or open state. Field has error only.
- Icon takes 93 names through `keyof typeof paths`, which is not a literal union, so no variant axis is derived.
- StatusIcon has a motion boolean that is not derived. Its animations run only when motion is allowed, so the capture shows the still form.
- SettingsTile has a tint alias imported from another file, so only its size axis is derived.

## Verification

Every command below ran from the repository root after the final capture.

- `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs` exits 0. 55 tests pass, none fail.
- `test "$(node design-system/scripts/part-preview.mjs --list)" = "parts 91 fixtures 91"` exits 0.
- `node -e "const p=require('./design-system/pictures.json').pictures;if(p.filter(x=>x.kind==='part').length!==91)process.exit(1)" && node design-system/scripts/capture-screenshots.mjs --check` exits 0 and prints `states 15 ok` and `pictures 447 ok`.
- `test "$(find design-system/components -name '*.png' -size -2048k | wc -l | tr -d ' ')" = "91"` exits 0.
- `rg -q 'looked at' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` exits 0.
- `rg -q 'part-preview' sk-code--holyarrs/references/browser-tests.md` exits 0.
- `test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0.
- `node design-system/scripts/capture-screenshots.mjs --check --strict` exits 1 with exactly the 48 parts of the other layers listed as still to do, and no atom among them.

## Known limitations

- BrandMark names no table. Its three `at` values place a decoration drawn from theme variables, and the preview sets no theme decoration, so the fixture excuses each value with that reason.
- The dispatch list and `spec.md` disagree. The spec puts pictures of hover and focus states out of scope, and goal.md decisions D5 and D6, added later, ask for them. The goal won.
- `node design-system/scripts/check.mjs` fails at its shape step on four faults in `design-system/scripts/README.md` lines 310, 324 and 330. Those lines are unmodified at HEAD, so the failure predates this round. This round added no new shape fault.
- The states pictures show the reduced motion form, because the capture runs with reduced motion for stable bytes. Pressed cells switch motion on for the shot, because the press scale is a transition.
- Two full captures of the atoms produced byte-identical gallery files for every part whose fixture did not change, so the capture is stable.

---

# States tables round, molecules and skeletons

## What the round changed

The owner asked for a picture of every state of every part. This round applied the shared states form to the 28 molecules and the 10 skeletons, on top of the 15 atom tables of the last round. The organisms are still to do and are listed as such without failing the check.

- 24 parts got a states table, 21 molecules and 3 skeletons. The other 14 parts of these layers have no coded state and no variant axis, so they keep the gallery they had.
- FilterChips was repaired. The gallery now shows a full row of chips, the way a page toolbar carries them, so no view keeps an empty half beside the pills.
- VersionRows was repaired. The gallery crops to the rows and presses one row open, so the picture shows what an open row holds and no view keeps an empty half.
- EmptyState shows its default and compact forms. SettingsGroup shows its danger form. Orbit shows its ring and status forms. SkCard, SkRowTitle and SkWide show their forms. StatusCard shows its four kinds.
- PersonCircle shows the real person Timothée Chalamet with his public profile photo kept as a local file under `design-system/preview/art/`. StatusCard and Silhouette name the real film Dune: Part Two. FollowButton reads the follow state of real public targets. No request goes outside during a capture.
- Everything that could belong to an owner stays invented: folder paths, account names and server names.

## What I looked at

I looked at all 24 states pictures and the 13 changed galleries at full size after the final capture. One line per picture:

- AddChoices states: two states rows, one with rest, hover and focused and one with rest and open, the open cell showing the first row expanded with its chevron turned, in all four views.
- Chip states: the excluded row and the count and note row, and a states row with rest, hover, pressed, focused and chosen, in all four views.
- ChoiceBar states: the fit row and the custom row, and a states row with rest, hover, focused and chosen, in all four views.
- FilterChips states: a states row with rest, hover, focused and chosen over a full row of five chips, in all four views.
- FollowButton states: the movie, movie followed, show and artist rows on the drawn backdrop, the followed rows carrying the filled bell, in both modes.
- FormActions states: the danger row and a states row with rest, busy and disabled, the busy cell carrying the spinner, in all four views with the wrapped phone form.
- LibrarySection states: a states row with rest and focused, the focused cell carrying the ring around the summary, in both modes.
- LoadError states: the inline and network rows and a states row with rest and busy, the busy cell carrying the spinner in the retry button, in both modes.
- MoreOptions states: a states row with rest and hover, the hover cell darkening the summary words, in both modes.
- PageHeader states: the large, title1 and with subtitle rows, in both modes.
- PersonCircle states: the initials row and a states row with rest, hover, focused and pressed around the real photo, in both modes.
- RatingsStrip states: the with scores row on the drawn backdrop and the no scores row showing the bare backdrop, in both modes.
- SegmentedControl states: the sm, wrap and fit rows, a states row with rest, hover, focused and chosen, and a disabled segment row, in all four views.
- SettingPick states: a states row with rest and hover, the hover cell darkening the trigger, in all four views.
- SettingRow states: the ltr, rtl, wrapped tip, stacked and danger rows, a states row with rest, hover and focused, and a disabled row, in both modes. The rtl tip sits at the other side of the text column.
- SettingsLinks states: the ok, wait and problem chip rows and a states row with rest and hover, in both modes.
- StatusCard states: the have, downloading, failed and missing rows with the real title, in all four views.
- StatusPill states: eight kind rows on the surface, two rows on art and the compact row, in both modes.
- TitleSection states: the primary and standard rows, which show the open and closed fold on a phone and the same plain section on desktop, in all four views.
- TitleTabs states: the with count row, a states row with rest, hover and focused, and a chosen row, in all four views.
- VersionRows states: a states row with rest and focused, the focused cell carrying the ring around the first row summary, in both modes.
- Silhouette states: a states row with rest and busy, the busy cell showing the loading stand-in and the status pill, in all four views.
- SkGrid states: the poster, wide and person rows, each a balanced grid of six placeholders, in both modes.
- SkRail states: the poster, wide, person and no title rows, each card whole inside its row, in both modes.
- AddChoices gallery: two rows Movies and Shows with icon, title, body line and chevron, in all four views.
- EmptyState gallery: the default and compact forms side by side, wrapping onto two rows on phone, in all four views.
- FilterChips gallery: a full row of five chips with All chosen, in all four views.
- FormActions gallery: the note on the left and the Cancel and Save changes buttons on the right, wrapping onto two lines on phone, in all four views.
- PersonCircle gallery: the real photo of Timothée Chalamet with his name and role, in all four views.
- SettingsGroup gallery: the Downloads group and the Danger group with its own heading, in all four views.
- StatusCard gallery: the have card with the real title Dune: Part Two, in all four views.
- TitleTabs gallery: the four tabs Overview, Library, History and Settings with Overview chosen, in all four views.
- VersionRows gallery: the rows cropped to the part with the first row pressed open, in all four views.
- Orbit gallery: the ring form and the form with its Loading the shelf status, in all four views.
- SkCard gallery: the poster, no text and round forms, in all four views.
- SkRowTitle gallery: the plain bar and the bar with its subtitle line, in all four views.
- SkWide gallery: the plain card and the card with its text line, in all four views.

## Corrections to the part list

The list in the dispatch was read by a script and corrected against the code:

- AddChoices has no chosen state.
- CardBadges has no busy, chosen or empty state. Its size axis is real, but no table can hold its marks, so the fixture excuses both size values.
- EmptyState, PageHeader and RatingsStrip have no coded state. The word empty in the list names what the part draws, not a state of it.
- FilterChips has no pressed state.
- FollowButton has no busy state reachable from its props.
- FormActions has no error state.
- LibrarySection, MoreOptions and VersionRows have no derived open state. Their folds open on a press, which a table cell cannot do.
- LoadError has no empty state.
- Orbit has no busy or empty state. It is the busy indicator itself.
- PersonCircle has a pressed state, which the list missed, and no busy state.
- SettingRow has no error or empty state.
- SettingsGroup has no error state. Danger is its variant, and the gallery shows it.
- StatusCard, StatusLabel and StatusPill have no busy or empty state. Their real variant axes are kind and on.
- TitleSection has no empty state and no derived open state.
- TitleTabs has no open state. aria-selected is its chosen state.
- VersionRoutingFields has no open state.
- Silhouette has no empty state.
- SkGrid and SkRail have no empty state.
- ChoiceBar, Chip, SettingPick, SettingsLinks and FolderSeen match the list.

## Verification

Every command below ran from the repository root after the final capture.

- `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs` exits 0. 55 tests pass, none fail.
- `test "$(node design-system/scripts/part-preview.mjs --list)" = "parts 91 fixtures 91"` exits 0.
- `node -e "const p=require('./design-system/pictures.json').pictures;if(p.filter(x=>x.kind==='part').length!==91)process.exit(1)" && node design-system/scripts/capture-screenshots.mjs --check` exits 0 and prints `states 39 ok` and `pictures 447 ok`.
- `test "$(find design-system/components -name '*.png' -size -2048k | wc -l | tr -d ' ')" = "91"` exits 0.
- `rg -q 'looked at' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` exits 0.
- `rg -q 'part-preview' sk-code--holyarrs/references/browser-tests.md` exits 0.
- `test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0.
- `node design-system/scripts/check-readme-shape.mjs design-system/components/molecules design-system/components/skeletons` exits 0. 40 documents, no faults.
- `node design-system/scripts/capture-screenshots.mjs --check --strict` exits 1 with exactly the 24 organism parts listed as still to do, and no part of these layers among them.
- A second capture of Chip produced byte-identical gallery and states files, so the capture is stable and every picture described above is the file on disk.

## Known limitations

- CardBadges names no table. Its marks sit absolute over card art and the part has no positioned root of its own, so a table cell would send them to the window corner. The fixture excuses both size values, and the gallery shows the md marks on the made-up card.
- TitleSection excuses its focused state. The ring sits on the summary of the phone fold, a column renders in every view, and the desktop section has no summary to focus, so no cell can hold the ring.
- TitleTabs leaves out the alert chip of a tab. With the four tabs of a title page the chip widens the row past the phone view, and a set width would cut the desktop row instead. The count chip is shown.
- SettingPick excuses its open state. The choices open on a press of the trigger, and a table cell cannot press it.
- AddChoices excuses pressed. Its rows scale on the CSS active pseudo class, and the table proves a press by the data-pressed flag of the shared press action, which this part does not set.
- ChoiceBar excuses disabled. A disabled bar changes only the cursor, which a picture cannot show.
- FollowButton excuses busy. The busy look lasts only while the follow request runs, and no prop starts the request.
- PersonCircle excuses busy. The loading look lasts only until the local photo lands.
- LibrarySection, MoreOptions and VersionRows excuse open. Their folds open on a press of the summary, and a table cell cannot press it. The VersionRows gallery presses a row open instead.
- Silhouette excuses hover. The only hover look is the retry button of the reassure stage, which the code shows after ten seconds of loading, and the table looks up the control before any wait.
- EmptyState leaves out its page flag. It only lifts the title to the page heading, which no picture can show.
- The states pictures show the reduced motion form, because the capture runs with reduced motion for stable bytes.
- `node design-system/scripts/check.mjs` fails at its shape step on four faults in `design-system/scripts/README.md` lines 310, 324 and 330. Those lines are unmodified at HEAD, so the failure predates this round.

# States tables round, organisms

## What the round changed

The owner asked for a picture of every state of every part. This round applied the shared form to all 27 organisms. The molecules and skeletons are still to do, and the check lists them without failing.

- Eighteen of the 27 organisms have a states table at `states/organisms/<gallery>-states.png` with a `.json` sidecar. Nine name no table. Confirm, FolderPopup and HeroMotion derive no state in their own code. GrowCard, HoverPreview, Sheet, TitleCast, TitleRows and TrailerPlayer excuse every derived item with a reason.
- Overlay parts show their open panel in a desktop column that holds a real hover on a control where the hover changes nothing. A phone has no mouse, and a fixed panel clamps into the narrow phone view and paints into the neighbouring cells. The phone views show the trigger states.
- Hover, pressed and focused come from a real pointer and keyboard in the browser. The other states come from real props. No state is faked with own CSS.
- The fixtures use real public films, shows and people with their real pictures, stored as local files under `design-system/preview/art/`. No request goes outside during a capture. Everything that could belong to the owner stays made up.
- Repairs a person named, each verified in the picture. Billboard fills with art, facts, description and buttons. FolderBrowse and FolderPopup show six folders with counts. LibraryRow shows its cover, count pill and bar. TagInput shows three tags, with the empty form on its own row. ActionMenu sits on the drawn backdrop. HeroMotion uses a real backdrop.
- Both state checks were proven red on this layer. A temporary prop in the part manifest made the check fail with `unlisted state busy of Menu`, and the shared tests assert the `unlisted state` and `no change` faults. Every file the proof touched was restored byte for byte.

## What I looked at

I looked at all 27 organism galleries and all 18 states pictures at full size after the final capture. One line per picture:

- ActionMenu gallery: the round, open and pill forms on the drawn backdrop, the open one holding Edit and Remove, the trigger readable in both modes.
- ActionMenu states: a round row on the backdrop with rest, hover, open, pressed and focused on desktop, and rest with focused on phone, in both modes.
- Billboard gallery: the Dune: Part Two backdrop with its logo art, the facts line, the description and the More info button, full width on desktop and narrow on phone.
- Billboard states: the movie and show forms at rest on their own rows, the Dune: Part Two and Severance backdrops with their logos, facts and buttons, in all four views.
- Confirm gallery: the hint line, the HolyArrs password label over an empty input, the muted red Confirm button and the plain Cancel button, in all four views.
- FolderBrowse gallery: the Pick a folder panel with six folders and their counts, the browsing and chosen forms side by side, in all four views.
- FolderBrowse states: a browsing row with rest, hover, focused and chosen on desktop, and rest, focused and chosen on phone, in both modes.
- FolderField gallery: the idle form with its green check and the with error form with its red line, side by side on desktop and stacked on phone.
- FolderField states: a folder row with rest, hover, focused, disabled and error on desktop, and all but hover on phone, in both modes.
- FolderPopup gallery: the Pick a folder panel with six folders over its scrim, the panel reading white in light mode, in all four views.
- GrowCard gallery: the grown card with the real Dune: Part Two logo art, the back and chevron buttons, the title, the facts line and the moods, in all four views.
- HeroMotion gallery: the real Severance backdrop filling the box, wide on desktop and narrow on phone, no text because the part draws pictures only.
- HoverPreview gallery: the preview card with the real Dune: Part Two backdrop, the title and the facts line, in all four views.
- LibraryRow gallery: the closed, open and dim forms with the Severance cover, the count pill 3 / 9 and the slim bar, the open one holding three episode rows, in all four views.
- LibraryRow states: the full, part and none count forms on their own rows, and a part row with rest, focused and open, in all four views.
- Menu gallery: the closed, open and button forms, the open one holding Edit and Remove under its round trigger, in all four views.
- Menu states: the button and row forms on their own rows, and an icon row with rest, hover, open, disabled and focused on desktop, and rest with focused on phone, in both modes.
- PageLoader gallery: the logo mark with the red arc spinner and the words Loading library, in all four views.
- PageLoader states: a page row with rest showing the loaded Library heading and busy showing the loader, in all four views.
- PluginCards gallery: the Reading list card with 12 Titles tracked and 4 Waiting for you, in all four views.
- PluginCards states: a card row with rest, hover and focused on desktop, and rest with focused on phone, in both modes.
- Popover gallery: the closed and open forms, the open one holding the Dune: Part Two line and its facts under the round trigger, in all four views.
- Popover states: the button, row and plain panel forms on their own rows, and an icon row with rest, hover, open, pressed and focused on desktop, and rest with focused on phone, in both modes.
- PosterCard gallery: the movie, in library and downloading forms with the real Dune: Part Two poster, side by side on desktop and stacked on phone.
- PosterCard states: the square show, round artist and episode forms on their own rows, and a movie row with rest, hover, pressed and focused on desktop, and rest with focused on phone, in both modes.
- SaveBar gallery: the unsaved, saving and disabled forms, side by side on desktop and stacked on phone.
- SaveBar states: an unsaved row with rest, disabled and busy, in all four views.
- SettingsCard gallery: the plain, danger and folds forms, side by side on desktop and stacked on phone.
- SettingsCard states: a card row with rest, hover and focused on desktop, and rest with focused on phone, in both modes.
- Sheet gallery: the Details sheet over its scrim, centred on desktop and a bottom sheet with a drag handle on phone, in all four views.
- Shelf gallery: the Recently added row with the See all link and three real posters, Dune: Part Two, Severance and Oppenheimer, in all four views.
- Shelf states: a row with rest and hover on desktop and rest only on phone, three cards fully visible, in both modes.
- TagInput gallery: three tags Drama, Mystery and Slow burn over the input, wrapping onto two rows on phone, in all four views.
- TagInput states: the three tags and empty forms on their own rows, and a states row with rest and disabled, in all four views.
- TitleCast gallery: the Cast and crew row with seven real people and their photos, all seven on desktop and the first four on phone, where the round photos overlap as the app itself draws them at that width.
- TitleHero gallery: the Dune: Part Two hero with its backdrop, logo art, tagline, facts, chips and More info button, full width on desktop and narrow on phone.
- TitleHero states: the movie and show forms at rest on their own rows, in all four views.
- TitleInfoMenu gallery: the trigger on the art card with the menu open beside it on desktop and as a bottom sheet over the scrim on phone, in all four views.
- TitleInfoMenu states: a trigger row with rest and focused, in all four views.
- TitleReviews gallery: the Ratings & reviews heading with the 8.1 score, the source and sort pills and two made-up reviews, two side by side on desktop and one on phone.
- TitleReviews states: the show form on its own row, and a movie row with rest and hover on desktop and rest only on phone, in both modes.
- TitleRows gallery: the Where to stream chips, the Ratings & reviews block, the Dune Collection and the More like this rows with real backdrops, full width on desktop and narrow on phone.
- TrailerPlayer gallery: the repo test clip playing in its 16:9 box with the glass pause and expand controls, in all four views.
- WideCard gallery: the movie and badges below forms with the real Dune: Part Two backdrop, side by side on desktop and stacked on phone.
- WideCard states: the badges below, show, artist and episode forms on their own rows, and a movie row with rest, pressed and focused on desktop, and rest with focused on phone, in both modes.

## Corrections to the part list

The list in the dispatch was read by a script and corrected against the code. The derived states below come from the check itself:

- ActionMenu: the list names chosen and empty. Its code derives focused, hover, open and pressed, and the table shows all four.
- Billboard: the list names busy, empty and open. Its code derives focused and hover only. Both unfold the quiet text, which needs a trailer that played six seconds, and reduced motion never starts one, so the fixture excuses both.
- Confirm: the list names disabled, busy, error, empty and open. Its own code derives no state, so it names no table.
- FolderBrowse: the list names pressed, disabled, error, empty and open. Its code derives busy, chosen, focused and hover. Busy is excused because the mock answers at once.
- FolderField: the list names empty and open. Its code derives disabled, error, focused and hover, and the table shows all four.
- FolderPopup: the list names disabled. Its code derives no state, so it names no table.
- GrowCard: the list names pressed, disabled, busy, empty and open. Its code derives chosen, focused and hover. The grown card is a fixed overlay that any scroll closes, so the fixture excuses all three and the kind and context values.
- HeroMotion: the list names busy and chosen. Its code derives neither. It draws pictures only.
- HoverPreview: the list names empty and open. Its code derives focused and hover, both excused because the preview is a fixed overlay that any scroll closes.
- LibraryRow: the list names disabled and busy. Its code derives focused and open, both shown. It has no size prop. The count pill and the bar are its count display.
- Menu: the list names error and empty. Its code derives chosen, disabled, focused, hover and open. Chosen is excused because the checked row shows inside the open cell, and a second open menu closes the first when the mount moves focus into its panel.
- PageLoader: the list names empty. Its code derives busy and hover. Hover is excused because the only hover rule styles the retry button, which appears after ten seconds of loading.
- PluginCards: the list names chosen and empty. Its code derives focused and hover, both shown.
- Popover: the list names disabled and empty, and misses pressed. Its code derives focused, hover, open and pressed, all shown.
- PosterCard: the list names disabled, busy and open, and misses pressed. Its code derives focused, hover and pressed, all shown. The owned and preview values take objects, which the check cannot read as flat values, so the fixture excuses them.
- SaveBar: the list names busy and open. Its code derives disabled only. The table shows disabled and the saving form as busy. The open form is a Sheet reached through navigation, which no cell can hold.
- SettingsCard: the list names error and empty. Its code derives focused, hover and open. Open is excused because the fold opens on a press and remembers itself per person.
- Sheet: the list names error. Its code derives open only. The sheet is a modal dialog in the top layer, which no table cell can hold, so the fixture excuses open and the size and placement values.
- Shelf: the list names empty. Its code derives hover, shown on desktop. The four placeholder values are excused because reduced motion paints nothing there.
- TagInput: the list is right about hover, disabled, chosen and open. The suggestion list opens on a click, a typed character or Arrow Down, and no cell can click or type, so the fixture excuses hover, chosen and open. The table shows rest and disabled.
- TitleCast: the list names error and open. Its code derives busy only, excused because the instant mock answer replaces the loading skeleton before any cell is shot.
- TitleHero: the list names busy, empty and open. Its code derives no state. The table shows the movie and show forms.
- TitleInfoMenu: the list names disabled and busy. Its code derives focused only, shown.
- TitleReviews: the list names pressed, disabled, empty and open. Its code derives busy, chosen and hover. Busy is excused because the mock answers at once, and chosen because the pill follows the answer source, which one fixture answer sets the same in every cell.
- TitleRows: the list names empty and open. Its code derives busy only, excused because the mock answers at once.
- TrailerPlayer: the list names error. Its code derives focused only, excused because the player fills a sized box, which a table cell does not give it. The error form is the onfail fallback, not a derived state.
- WideCard: the list names disabled, busy, empty and open. Its code derives focused, hover and pressed. Hover is excused because the only hover rule sits inside a motion query that reduced motion turns off. The table shows rest, pressed and focused.

## Verification

Every command below ran from the repository root after the final capture and after the page edits.

- `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs` exits 0. 55 tests pass, none fail.
- `test "$(node design-system/scripts/part-preview.mjs --list)" = "parts 91 fixtures 91"` exits 0.
- `node -e "const p=require('./design-system/pictures.json').pictures;if(p.filter(x=>x.kind==='part').length!==91)process.exit(1)" && node design-system/scripts/capture-screenshots.mjs --check` exits 0 and prints `states 33 ok` and `pictures 447 ok`. The 24 still to do lines are all molecules and skeletons, with no organism among them.
- `test "$(find design-system/components -name '*.png' -size -2048k | wc -l | tr -d ' ')" = "91"` exits 0.
- `rg -q 'looked at' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` exits 0.
- `rg -q 'part-preview' sk-code--holyarrs/references/browser-tests.md` exits 0.
- `test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0.
- `node design-system/scripts/check-readme-shape.mjs design-system/components/organisms` exits 0 with 28 documents and no fault.
- The red proof on this layer: with a temporary `busy` prop added to Menu in `design-system/components.json`, `node design-system/scripts/capture-screenshots.mjs --check --only Menu` exited 1 and printed `unlisted state busy of Menu`. The manifest was restored byte for byte afterwards.

## Known limitations

- The phone views of overlay parts show the trigger states only. A fixed panel clamps into the narrow phone view and paints into the neighbouring cells, so the open, hover and pressed columns stand on desktop, where a real pointer can hover a control.
- FolderBrowse and FolderPopup cannot show their empty form next to the six-folder form. The preview answers one fixed answer per call path, and the two forms need different answers.
- TitleInfoMenu keeps its tall phone view. The phone window is fixed in the shared capture code and the bottom sheet sits at the window bottom, so the desktop cell beside it keeps the page colour below its shot. A crop to the panel cut the trigger at the clip edge and was reverted.
- TitleCast shows the round photos overlapping on phone. The app itself draws them that way at that width. The shelf column shrinks below the 96px photo, and the fixture changes no layout code.
- TrailerPlayer plays the repo test clip. The part has no backdrop prop, no real trailer file may be stored, and no ffmpeg exists here, so the ask for a real backdrop picture is impossible.
- FolderPopup's panel is a translucent glass surface by design, a colour mix at 82 percent with a backdrop blur over the 60 percent scrim. It has no fade animation, and two captures over time produced identical bytes, so there is no mid-fade moment to wait out.
- Shelf's placeholder values paint nothing under reduced motion. The global rule removes the background image and the part's own shorthand resets the tint, so the fixture excuses them with that reason.
- The states pictures show the reduced motion form, because the capture runs reduced motion for stable bytes. Pressed cells switch motion on for the shot.
- SkGrid's half-width desktop row belongs to the skeletons layer, which another worker builds in its own copy.
