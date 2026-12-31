# Watched history page, phase 006/009

The page at /settings/watched-history. Clock: Monday 28 December 2026, 12:00 UTC. December holds 13 plays, 9 episodes and 4 movies, plus one play without a date. The panel follows Severance, the newest show entry.

- filled: days from today back with their counts, the month line, the All, Shows and Movies switch with counts, the month switch, and on wide screens the Severance panel beside the list.
- panel, panel-loading: the panel reads 16 of 19 watched, both seasons and next episode S2 E8. While its reads are on the way it shows skeleton rows.
- menu: the dots of a synced row offer Change date, Watched again and Remove from my history, with the line that the play stays in Plex.
- date: Change date on an own row opens the date sheet with the saved day.
- removed: Remove takes Dune out, the counts drop to 12 and one message offers Undo.
- undated, nodate: Date unknown (1) at the end folds the plays without a date open. Change date there starts with no day chosen. Pick a date shows nothing until a day is chosen, the release row keeps Date unknown and Save date waits.
- empty, filter: a past month with no plays, and a month filtered to Shows that has none. The counts stay.
- off, unlinked: the note for watch history off and for no linked account. Own plays still stand under the note.
- loading, error: row skeletons while the month read is on the way, and the error with Try again. The month switch works in both.
- poster: a title outside the Library whose poster read failed keeps its name and shows the placeholder letter.
- kid: demo.member with a PG-13 limit sees two movies, no shows and no panel.

Parts: the real settings layout, PageHeader, Sheet, Button, IconButton, Icon, EmptyState, LoadError, and MonthPicker, DayGrid, DateSheet from 008. New: HistoryDay, HistoryEntry, EntryMenu, HistoryShowPanel and history.ts.

Choices the spec leaves open:
- The panel follows the show of the newest show entry, as the spec decides. With no show entry there is no panel.
- Day groups use the local day of the viewer. The made-up clock keeps every picture on the same day.
- Plays without a date stand behind Date unknown (n), never under a day. Pick a date shows nothing until a day is chosen.
- The page blocks sit directly in the settings grid, so they keep the normal room between them on phone and desktop.
- The Kid month and its PG-13 limit are made up. The demo server has no Kid account.
