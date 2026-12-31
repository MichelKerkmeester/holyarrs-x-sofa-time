# Watchlist UI and download

All screens sit on the real list pages of the earlier phases.

- Rows show a Download or Request button (unwatched, not on server) or one word: On server, Not on server, In cinemas, Not out yet, Search started, Requested (list-states, view-manager, view-asker, view-viewer, view-kid).
- The menu offers Download what is missing or Request what is missing with Movies: {n} on own lists (list-menu-download).
- The question before the press when watched movies are missing: the count, Only not watched as main, Watched ones too, Cancel. When every missing movie is watched the main choice is off and a line says so (ask-both, ask-only-off, ask-kid).
- The Request all sheet: the count, a note line for left-out TV shows, not-out-yet lines not sent, a result per title, the summary, the weekly limit that stops the rest, a toast when the sheet was closed early (ask-all-count, ask-all-sending, ask-all-results, ask-all-summary, ask-all-limit).
- The add page: server words in results (add-results), From your Watchlist with up to three titles (add-watchlist).
- An empty list offers Start with your Watchlist (list-empty-watchlist).

Parts: ListRow gained a word-or-button slot, ListMenu one entry, AskAllSheet and ask-all.ts list options. New: ListDownload (one host), IncludeWatchedSheet (the question), WatchlistSuggestions (from Button, ArtPlaceholder, tokens).

Choices the spec leaves open:
- A row press and a finished bulk line mark the row sent in place. The real build opens the one-tap sheet of phase 007-f02 and re-reads the list.
- The one-press sheet lists only the movies the press takes plus the not-out-yet lines. The other reading, listing on-server movies too as the sheet intro describes, is not drawn.
- The Add all variant with folder and Pick rules is not drawn. walk(items) for TV shows is not drawn either. The note line points to the row buttons.
- The question sheet is md, not sm: three buttons fit one line on desktop only at that width. On phone they stack in one column, the main action last.
- The member's Watchlist puts Dune: Part Three at position 5. Its pale poster reads as an empty card when a row is cut at the lower edge of a picture.
- Suggestions show only while no search runs. The empty list keeps its EmptyState above them.
- Posters stay plain img tags. The real Poster part refuses the demo http addresses.
- A Kid sees no tick on a title not in the Library, as the earlier phase rules.

Picture check: every picture looked at full size after the repair round. Nothing cut or overlapping, words readable in light and dark.
- The menu dots wash out on the Rainy Sundays hero in the phone pictures of list-menu-download, ask-both, view-manager and view-viewer, light and dark. The icon draws. It is the real glass button over a bright demo photo.
