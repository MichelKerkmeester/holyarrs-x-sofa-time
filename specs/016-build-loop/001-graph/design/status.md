---
title: "Status of the mockups"
description: "Every component design and every screen proposal, with its source folder and its state."
trigger_phrases:
  - "mockup status"
  - "component design status"
importance_tier: "normal"
contextType: "planning"
---
# Status of the mockups

This list shows every mockup and where its source stands. The state is that of 2027-01-01.

## How to read it

- A mockup is the real app with changed files on top. The changed files stand in its `src/app/`.
- `src/states.mjs` holds the sample data and the pages to photograph.
- `node specs/016-build-loop/001-graph/design/preview/shoot.mjs <folder>` takes the pictures again.
- Pictures come into Git for the component that is open with the owner. The other forms can still change, and all pictures together are 2.2 GB.

## Components

The letters are the forms. A to E are the first five, F is the new design made with the owner.

| Component | Folder | Forms | State |
|-----------|--------|-------|-------|
| Calendar entry | `variant-calendar-entry` | A, B, C, D, E | Improved, waits for its round |
| Calendar as a month | `variant-calendar-month` | A, B, C, D, E | First draft, waits for its round |
| Details of a calendar entry | `variant-calendar-details` | A, B, C, D, E | First draft, waits for its round |
| Buttons of a title | `variant-title-actions` | A, B, C, D, E | Improved, waits for its round |
| Season card with its episodes | `variant-season-card` | A, B, C, D, E | Improved, waits for its round |
| How far you are and what is on the server | `variant-title-progress` | A, B, C, D, E | First draft, waits for its round |
| Bar at the bottom of a title page | `variant-phone-action-bar` | A, B, C, D, E | First draft, waits for its round |
| Side column of a title page | `variant-title-side-panel` | A, B, C, D, E | First draft, waits for its round |
| Sheet to add a movie | `variant-add-movie-sheet` | A, B, C, D, E | First draft, waits for its round |
| Tick for an episode and a season | `variant-watched-tick` | A, B, C, D, E | Improved, waits for its round |
| A day in the watched history | `variant-history-day` | A, B, C, D, E | Improved, waits for its round |
| Sheet to mark as watched | `variant-mark-watched-sheet`, the chosen form stands in `variant-up-next-hero` | A, B, C, D, E | A new form chosen on 2027-01-01 |
| Pick the day you watched it | `variant-date-sheet`, the chosen form stands in `variant-up-next-hero` | A, B, C, D, E | Chosen on 2027-01-01 as a step of Mark as watched |
| Panel with your plays of one show | `variant-history-show-panel` | A, B, C, D, E | First draft, waits for its round |
| Show in the Watch list | `variant-up-next-row`, F stands in `variant-up-next-hero` | A, B, C, D, E, F | F chosen on 2026-12-31 |
| Large card of the show you watched last | `variant-up-next-hero` | A, B, C, D, E, F | F chosen on 2026-12-31 |
| Poster with its next episode | `variant-poster-cell`, F stands in `variant-up-next-hero` | A, B, C, D, E, F | F chosen on 2026-12-31. Movies use the same card since 2027-01-01 |
| Sort, filter and view switch | `variant-watch-filter`, F stands in `variant-up-next-hero` | A, B, C, D, E, F | F chosen on 2026-12-31 and 2027-01-01. The sort and every other menu follow its look, as a sheet on a phone. `/watch/up-next` still has the old filter |
| What is downloading now | `variant-downloading-panel`, the chosen one stands in `variant-up-next-hero` | A, B, C, D, E | The panel of the Watch page chosen on 2027-01-01 |
| Shows you dropped | `variant-dropped-shows`, F stands in `variant-up-next-hero` | A, B, C, D, E, F | F chosen on 2027-01-01. `/watch/up-next` still has the old section |
| Movies on your Watchlist | `variant-movies-to-watch`, the chosen one stands in `variant-up-next-hero` | A, B, C, D, E | The panel of the Watch page chosen on 2027-01-01 |
| Card of a list | `variant-list-card` | A, B, C, D, E | Improved, waits for its round |
| A title in a list | `variant-list-item` | A, B, C, D, E | First draft, waits for its round |
| Head of a list | `variant-list-hero` | A, B, C, D, E | First draft, waits for its round |
| New list | `variant-list-form` | A, B, C, D, E | First draft, waits for its round |
| Share a list | `variant-share-sheet` | A, B, C, D, E | First draft, waits for its round |
| Change the order of a list | `variant-order-editor` | A, B, C, D, E | First draft, waits for its round |
| Search and add titles | `variant-add-titles` | A, B, C, D, E | First draft, waits for its round |
| Shelf of your Watchlist | `variant-watchlist-shelf` | A, B, C, D, E | First draft, waits for its round |
| Your score on a title | `variant-score-tile` | A, B, C, D, E | Improved, waits for its round |
| Choose a score | `variant-rating-sheet` | A, B, C, D, E | Improved, waits for its round |
| Question after you finish something | `variant-rating-prompt` | A, B, C, D, E | First draft, waits for its round |
| A title that waits for your score | `variant-still-to-rate` | A, B, C, D, E | First draft, waits for its round |
| Choose where to import from | `variant-import-source` | A, B, C, D, E | Improved, waits for its round |
| Check what will come in | `variant-import-check` | A, B, C, D, E | First draft, waits for its round |
| Import that runs | `variant-import-progress` | A, B, C, D, E | First draft, waits for its round |
| Choose the right title | `variant-match-chooser` | A, B, C, D, E | First draft, waits for its round |
| Import is done, with Undo | `variant-import-done` | A, B, C, D, E | First draft, waits for its round |
| Head of a profile | `variant-profile-header` | A, B, C, D, E | First draft, waits for its round |
| What you watched in numbers | `variant-profile-totals` | A, B, C, D, E | First draft, waits for its round |
| A show on your profile | `variant-show-card` | A, B, C, D, E | First draft, waits for its round |
| Favourites on your profile | `variant-favourites` | A, B, C, D, E | First draft, waits for its round |
| Your level and badges | `variant-level-and-badges` | A, B, C, D, E | First draft, waits for its round |
| A new badge or level | `variant-badge-moment` | A, B, C, D, E | First draft, waits for its round |
| Edit picture, name and cover | `variant-profile-edit` | A, B, C, D, E | First draft, waits for its round |
| Everything that stood under Manage | `variant-profile-menu` | A, B, C, D, E | First draft, waits for its round |
| Your month as a calendar | `variant-activity-month` | A, B, C, D, E | First draft, waits for its round |
| What you watched on a day | `variant-day-plays` | A, B, C, D, E | First draft, waits for its round |
| A page of Wrapped | `variant-wrapped-page` | A, B, C, D, E | First draft, waits for its round |
| Card of a past month or year | `variant-wrapped-card` | A, B, C, D, E | First draft, waits for its round |
| Picture of your month to share | `variant-share-image` | A, B, C, D, E | First draft, waits for its round |
| Who can see your profile | `variant-visibility-choice` | A, B, C, D, E | Improved, waits for its round |
| Follow, block and report | `variant-person-actions` | A, B, C, D, E | First draft, waits for its round |
| Someone wants to follow you | `variant-follow-request` | A, B, C, D, E | First draft, waits for its round |
| What a person you follow watched | `variant-feed-entry` | A, B, C, D, E | Improved, waits for its round |
| Recommend a title | `variant-recommend-sheet` | A, B, C, D, E | First draft, waits for its round |
| A title someone recommends to you | `variant-recommendation` | A, B, C, D, E | First draft, waits for its round |
| Messages about people | `variant-people-message` | none | Started, no form is finished |

## Screen proposals

These folders show whole screens of the ten features. They came before the components, and each component replaces its part in them.

- `006-006-episode-tick`
- `006-008-mark-controls-and-sheets`
- `006-009-watched-history-page`
- `006-010-marks-outside-library`
- `007-002-download-labels-check-releases`
- `007-003-movie-download-add-sheet`
- `007-004-season-cards-episode-rows`
- `007-005-watched-progress-episode-ticks`
- `007-006-mark-watched-sheet`
- `007-007-change-watched-date`
- `007-008-lists-and-favourite-buttons`
- `007-009-phone-bar-and-polish`
- `007-010-aired-count-everywhere`
- `007-011-aired-count-home-calendar`
- `008-003-watch-page-list-view`
- `008-004-poster-grid-view`
- `008-006-watch-page-groups`
- `008-007-download-ask-and-panel`
- `008-009-tick-moves-row`
- `008-010-watch-tab-and-movies`
- `008-011-dropped-and-rewatched-shows`
- `009-006-lists-and-list-page`
- `009-007-add-titles-and-ticks`
- `009-008-sharing-order-covers`
- `009-010-watchlist-ui-and-download`
- `009-011-lists-page-shelves`
- `010-003-guided-preview-shell`
- `010-006-full-guided-page`
- `010-008-sofa-time-file-picker`
- `010-009-match-chooser`
- `010-011-run-control-and-missing`
- `011-002-calendar-status-actions`
- `011-003-waiting-shows-add-ask`
- `011-004-month-view-count`
- `011-005-movie-release-gate`
- `012-004-score-tile-and-sheet`
- `012-005-still-to-rate`
- `012-006-rating-prompt`
- `013-003-own-profile-first-cut`
- `013-005-open-favourites-screen`
- `013-006-my-tv-shows`
- `013-008-edit-profile-screen`
- `013-009-see-it-as-others`
- `013-010-level-and-badges`
- `013-011-manage-into-profile`
- `013-012-my-tv-shows-page`
- `013-013-badge-moments`
- `014-003-your-month-screen`
- `014-004-wrapped-card`
- `014-005-save-and-share-image`
- `014-006-stored-month-summaries`
- `014-007-year-and-past-cards`
- `015-003-visibility-settings-screen`
- `015-004-same-server-profiles`
- `015-005-maker-pages`
- `015-006-hide-title`
- `015-007-follow-requests-and-privacy`
- `015-008-following-feed`
- `015-009-recommend-title`
- `015-015-profile-messages`

## Other folders

- `holyarrs-today` photographs the released app with the same sample data, for the comparison.
- `parts` holds the entries of the proposals as their designers wrote them.
- `preview` holds the picture tool.
