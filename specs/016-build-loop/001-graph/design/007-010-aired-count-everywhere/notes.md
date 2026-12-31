# 007/010 Aired count everywhere

Screens: the Library TV shows page, as a list and as posters, with the one-time note.

- note: the Library list with the note on top. Cards and the Episodes column count aired episodes. Only Murders reads In library · 50/56 (50 files of 56 aired, 60 listed), Severance 17/19 with a half dot. Shows with no files keep their Missing word with the aired total (Below Deck 0/198, was 0/202).
- closed: the same page after Got it. The note stays closed in this browser (localStorage key holyarrs.aired-count-note).
- posters: the poster grid. The watched mark counts aired episodes. Chernobyl and Wednesday show the finished check, Only Murders a ring (53 of 56 seen), Severance a ring although all 19 aired are seen, because only 17 are on the server. Its words: Watched all 19 aired. 17 on the server.

Parts: the real Library page, LibraryList, LibraryPoster, WatchedMark, Button, Icon. New part: AiredCountNote.svelte (info icon, text, Got it), mounted in routes/library/+page.svelte for the TV and All views when the list holds a show.

Changed copies: library-state.ts (In library label and half dot use aired_in_library of aired), table.ts (progressOf), watched.ts (mark and words count aired, finished needs all aired seen and on the server), types.ts (aired and aired_in_library fields), mediafiles.json (note and watched words).

Choices the spec leaves open:
- The demo server holds no files for its shows, so the states lay made-up file counts over the real answer (Severance 17 of 19, Wednesday 16 of 16, Chernobyl 5 of 5, Only Murders 50 of 56). Aired totals are the server's own.
- The demo answer carries no artwork, so every show gets its real poster from the demo picture set, as a protocol-relative address (the picture server stands one port above the API port). Poster.svelte draws root-relative sources, so the posters render over plain http.
- The watch history answer is made up too (enabled, linked, the seen counts above), because the demo server has watch history off.
- The ring words keep the existing shape Watched {seen} of {of}. The spec names the placeholder {aired}. Only the all-seen-but-files-missing case gets new words with the word aired.
- The season rows of the title page, the season card and the download words change in this phase too. Their parts (SeasonCard, title-download-words) belong to earlier phases of feature 02 and are not drawn here.
- Pictures: none wrong that I could not repair.
