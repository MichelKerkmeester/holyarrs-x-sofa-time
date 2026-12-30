---
title: "Sofa Time export format"
description: "The structure of a Sofa Time export."
---

# Sofa Time export format

Seen in one export. Tests use made-up titles in this form.

## Container

- One small ZIP with a handful of files in one flat folder. Every name ends with `_(YYYY_MM_DD_HH_MM_SS).json`, except the last two below. The time in the name is local time.
- Eight JSON files, each an array. An empty list holds `[]` or only spaces and brackets of 4 bytes.
- Dates have the form `2026-01-31T20:15:00Z` everywhere. Whole seconds, always UTC.

## Files

- `watchedMovie_`: one object per movie. Always `tmdb` (int), `imdb`, `title`, `type` (`movie`), `runtime` (minutes), `plays`, `watchedAt`, `addedDate`, `release_date`. Sometimes `rating`. `watchedAt` mostly equals `addedDate`.
- `watchedShow_`: one object per show. Always `tmdb`, `title`, `type` (`tv`), `release_date`, `seasons`. Mostly `imdb`, `runtime`, `genres`, `watchedAt`, `addedDate`. Sometimes `rating`. `seasons` is `[{number, episodes: [{number, addedDate, plays}]}]`. The `addedDate` of an episode is its watched date. There is no `watchedAt` on an episode.
- `watchlistMovie_` and `watchlistShow_`: saved titles with `listedAt` and `addedDate`. Some also carry `watchedAt`, `plays`, `seasons` or `rating`, because the person watched them too.
- `stopWatchingMovie_` and `stopWatchingShow_`: dropped titles, the same form plus `archive_type` (such as `dropped`). The show also stands in `watchedShow_`.
- `<List name>__listid_<number>_`: one file per own list, spaces written as underscores. A list may mix `movie` and `tv`, whatever its name says. Order is `listedAt`.
- `sofa_time_list_titles.plist`: a binary property list, one dictionary from list id to the real list name. Take names from here, not from the file name.
- `sofatime_favorites_v1.stlist`: JSON array of the real favourites, with `rank`, `type`, `tmdb`, `imdb`, `title`, `listedAt`, `addedDate`.

## Traps

- **Unknown date.** Some episodes carry a date in 1970. That means no date is known. Import them as watched without a date, never as 1970.
- **Dates of a bulk mark.** Many episodes can share one date, when a person marked them in one go. Keep the date, and do not guess another.
- **More plays, one date.** `plays` can be more than 1, with only the date of the last one. Import the last play with its date and the earlier ones without a date.
- **Title as a number.** A title can be a JSON number, for example for a movie named after a year. Read both forms.
- **Missing fields.** `imdb`, `runtime`, `genres`, `watchedAt` and `addedDate` can be absent. `tmdb` was always there.
- **Watched before release.** A watched date can lie before `release_date`. Accept them.
- **Scores** are whole numbers. A scale of 10 is likely, not proven.
- **Specials** (season 0) were not seen.
- **Size.** Plan for 50,000 episodes.
- **Unknown file or field.** Skip it and name it in the preview. The app may add more.
