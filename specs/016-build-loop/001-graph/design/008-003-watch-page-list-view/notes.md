# Watch list (008-003)

New: the /watch page, UpNextRow, the watch-view helper, watch.json words, the watch icon, the Watch row in Your stuff (before Calendar, Requests). Existing parts: PageHeader, Menu, Poster, ProgressBar, Button, EmptyState, LoadError, Skeleton, Icon.

Screens: the list (Download on every row for the owner, sort pill), sort menu open, Name sort, loading, load error, history off over the list, empty, not linked, history off with no rows, Kid without Download, the Watch entry in the phone sheet and side bar.

Choices:
- Seven made-up shows. Phase 010's numbers stay (Only Murders 53 seen, and Severance, Wednesday and Chernobyl fully seen, so absent). Other shows get watched counts so the list has rows.
- Every next episode is really wanted and not kept up to date on the demo server, so the data says so: every row offers Download to the owner and no row shows a busy word. The state words exist for states this data does not have. No row reads "On server": the shows with files are fully seen or their next episode has no file.
- Home Town, Expedition Unknown and P-Valley were last watched in November, so the groups of phase 006 have shows on both sides. The sort order is unchanged.
- "+n left" counts episodes after the next one, so Home Town and Expedition Unknown show no left word.
- Posters and backdrops are the demo picture set's own files, as protocol-relative addresses (the picture server stands one port above the API port). Poster.svelte draws root-relative sources, so they render over plain http.
- The plan's saveSort name is taken by the Library's sort export, so the watch saver is saveWatchSort.
- The Kid picture keeps the same rows because the Kid filter runs on the server. It shows the no-Download rule only.
- The concept's hero, right rail, ticks and grid toggle are later phases. The spec wins. Lists (009) sit between Watch and Calendar later (decision 27).
- No picture presses Download. The Searching word after a press is code only.
- The menu picture shows the Home page of phase 011 with its repairs in it: the Calendar tile filled, the aired line under the Library panels. Its home answer carries the same real posters as 007-011's pictures.

All 44 pictures reviewed at full size. Nothing wrong left in them.
