# Parts review
## Scope and method
I reviewed shared screen parts, rune stores, message files and menu entries in the build phases of topics 004 to 013, plus the planned-list scaffold in topic 002. I read the parent specs and every build phase spec.md, plan.md and tasks.md for the coverage areas, and I opened both sides of each contradiction in the specs and in the source before reporting it.
I did not edit any spec or code. This review covers the inventory below and the checks named in the theme: same path for every reuse, creating phase before the reusing phase, no build twice, the two-user rule for lib/ui, module borders in structure-graph.ts and structure.test.ts, and the lib/core file limit across all phases.
## How much
- 79 build phase folders in topics 004 to 013, each with spec.md, plan.md and tasks.md: 237 files read or scanned.
- 12 build phase folders in topic 002 for the planned list and part-doc pages.
- 11 findings in parts.json: 2 blockers, 7 major and 2 minor, ordered worst first.
- New files listed from Create rows in the phase specs: 96 Svelte files (77 lib parts and 19 route pages), 8 .svelte.ts stores, 4 message files and 6 menu entries.
- No new lib/ui part is created by any phase. Existing lib/ui/TitleHero.svelte is modified by topic 005 phase 009. The baseline check reports 134 lib/ui files and 0 with fewer than two module users after excluding devui.
- lib/core has 41 code files of the 41 allowed by MAX_CORE_FILES in lib/core/structure.test.ts. No phase creates a new .ts or .svelte code file under lib/core; the edits there are settings.ts, types-system.ts and views.svelte.ts.
- All three new module folders (historyimport, profile, profiles) add a LAYER row and have index.ts; all new routes map to a module or use an existing route regex. No module-border violation was found in the specs.

## New parts, stores, message files and menu entries
### New Svelte parts in lib (77)
| Path | Creating phase |
|---|---|
| `app/frontend/src/lib/discover/CalMonth.svelte` | 009-f06-calendar-download-status/004-month-view-count |
| `app/frontend/src/lib/discover/CalStatus.svelte` | 009-f06-calendar-download-status/002-calendar-status-actions |
| `app/frontend/src/lib/discover/CatchUpPrompt.svelte` | 005-f02-title-page-buttons/006-mark-watched-sheet |
| `app/frontend/src/lib/discover/TargetPlays.svelte` | 004-f01-watched-history/010-marks-outside-library |
| `app/frontend/src/lib/discover/TitleDownloadButton.svelte` | 005-f02-title-page-buttons/002-download-labels-check-releases |
| `app/frontend/src/lib/discover/TitleFavouriteButton.svelte` | 005-f02-title-page-buttons/008-lists-and-favourite-buttons |
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | 005-f02-title-page-buttons/002-download-labels-check-releases |
| `app/frontend/src/lib/discover/TitleListButton.svelte` | 005-f02-title-page-buttons/008-lists-and-favourite-buttons |
| `app/frontend/src/lib/discover/TitleMovieDownloadButton.svelte` | 005-f02-title-page-buttons/003-movie-download-add-sheet |
| `app/frontend/src/lib/discover/TitlePhoneBar.svelte` | 005-f02-title-page-buttons/009-phone-bar-and-polish |
| `app/frontend/src/lib/discover/TitleWatchedButton.svelte` | 005-f02-title-page-buttons/006-mark-watched-sheet |
| `app/frontend/src/lib/discover/TitleWatchedSheet.svelte` | 005-f02-title-page-buttons/006-mark-watched-sheet |
| `app/frontend/src/lib/historyimport/DoneUndo.svelte` | 008-f05-import-history/006-full-guided-page |
| `app/frontend/src/lib/historyimport/DownloadOption.svelte` | 008-f05-import-history/010-optional-download |
| `app/frontend/src/lib/historyimport/FilePick.svelte` | 008-f05-import-history/008-sofa-time-file-picker |
| `app/frontend/src/lib/historyimport/MatchChooser.svelte` | 008-f05-import-history/009-match-chooser |
| `app/frontend/src/lib/historyimport/MatchPlaceholder.svelte` | 008-f05-import-history/006-full-guided-page |
| `app/frontend/src/lib/historyimport/PreviewStep.svelte` | 008-f05-import-history/006-full-guided-page |
| `app/frontend/src/lib/historyimport/PreviewSummary.svelte` | 008-f05-import-history/003-guided-preview-shell |
| `app/frontend/src/lib/historyimport/RunProgress.svelte` | 008-f05-import-history/006-full-guided-page |
| `app/frontend/src/lib/historyimport/SignInStep.svelte` | 008-f05-import-history/003-guided-preview-shell |
| `app/frontend/src/lib/historyimport/SourcePick.svelte` | 008-f05-import-history/003-guided-preview-shell |
| `app/frontend/src/lib/mediafiles/DateSheet.svelte` | 004-f01-watched-history/008-mark-controls-and-sheets |
| `app/frontend/src/lib/mediafiles/DownloadingPanel.svelte` | 006-f03-up-next/007-download-ask-and-panel |
| `app/frontend/src/lib/mediafiles/EntryMenu.svelte` | 004-f01-watched-history/009-watched-history-page |
| `app/frontend/src/lib/mediafiles/EpisodeTick.svelte` | 005-f02-title-page-buttons/005-watched-progress-episode-ticks |
| `app/frontend/src/lib/mediafiles/HistoryDay.svelte` | 004-f01-watched-history/009-watched-history-page |
| `app/frontend/src/lib/mediafiles/HistoryEntry.svelte` | 004-f01-watched-history/009-watched-history-page |
| `app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte` | 004-f01-watched-history/008-mark-controls-and-sheets |
| `app/frontend/src/lib/mediafiles/PlayTick.svelte` | 004-f01-watched-history/006-episode-tick |
| `app/frontend/src/lib/mediafiles/PosterCell.svelte` | 006-f03-up-next/004-poster-grid-view |
| `app/frontend/src/lib/mediafiles/SeasonTick.svelte` | 004-f01-watched-history/008-mark-controls-and-sheets |
| `app/frontend/src/lib/mediafiles/SplitDaysControl.svelte` | 006-f03-up-next/006-watch-page-groups |
| `app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte` | 005-f02-title-page-buttons/005-watched-progress-episode-ticks |
| `app/frontend/src/lib/mediafiles/UpNextHero.svelte` | 006-f03-up-next/006-watch-page-groups |
| `app/frontend/src/lib/mediafiles/UpNextRow.svelte` | 006-f03-up-next/003-watch-page-list-view |
| `app/frontend/src/lib/mediaservers/MonthGrid.svelte` | 012-f09-activity-and-wrapped/003-your-month-screen |
| `app/frontend/src/lib/mediaservers/WrappedActions.svelte` | 012-f09-activity-and-wrapped/005-save-and-share-image |
| `app/frontend/src/lib/mediaservers/WrappedCard.svelte` | 012-f09-activity-and-wrapped/004-wrapped-card |
| `app/frontend/src/lib/plugins/MakerPage.svelte` | 013-f10-public-profiles/005-maker-pages |
| `app/frontend/src/lib/profile/ProfileCover.svelte` | 011-f08-personal-profile/008-edit-profile-screen |
| `app/frontend/src/lib/profile/ProfileCrop.svelte` | 011-f08-personal-profile/008-edit-profile-screen |
| `app/frontend/src/lib/profile/ProfileEdit.svelte` | 011-f08-personal-profile/008-edit-profile-screen |
| `app/frontend/src/lib/profile/ProfileFavourites.svelte` | 011-f08-personal-profile/005-open-favourites-screen |
| `app/frontend/src/lib/profile/ProfileLevel.svelte` | 011-f08-personal-profile/010-level-and-badges |
| `app/frontend/src/lib/profile/ProfileLists.svelte` | 011-f08-personal-profile/009-see-it-as-others |
| `app/frontend/src/lib/profile/ProfileShows.svelte` | 011-f08-personal-profile/006-my-tv-shows |
| `app/frontend/src/lib/profile/ProfileView.svelte` | 011-f08-personal-profile/003-own-profile-first-cut |
| `app/frontend/src/lib/profiles/AudiencePicker.svelte` | 013-f10-public-profiles/003-visibility-settings-screen |
| `app/frontend/src/lib/profiles/BlockReportMenu.svelte` | 013-f10-public-profiles/007-follow-requests-and-privacy |
| `app/frontend/src/lib/profiles/FindPeople.svelte` | 013-f10-public-profiles/013-public-profile-and-find |
| `app/frontend/src/lib/profiles/FollowRequests.svelte` | 013-f10-public-profiles/007-follow-requests-and-privacy |
| `app/frontend/src/lib/profiles/FollowingFeed.svelte` | 013-f10-public-profiles/008-following-feed |
| `app/frontend/src/lib/profiles/HandleField.svelte` | 013-f10-public-profiles/003-visibility-settings-screen |
| `app/frontend/src/lib/profiles/HideTitleButton.svelte` | 013-f10-public-profiles/006-hide-title |
| `app/frontend/src/lib/profiles/PeopleOnTitle.svelte` | 013-f10-public-profiles/008-following-feed |
| `app/frontend/src/lib/profiles/PersonFollowButton.svelte` | 013-f10-public-profiles/007-follow-requests-and-privacy |
| `app/frontend/src/lib/profiles/PreviewLeaves.svelte` | 013-f10-public-profiles/011-public-lists-screen |
| `app/frontend/src/lib/profiles/ProfileHeader.svelte` | 013-f10-public-profiles/004-same-server-profiles |
| `app/frontend/src/lib/profiles/PublicList.svelte` | 013-f10-public-profiles/011-public-lists-screen |
| `app/frontend/src/lib/profiles/PublicProfile.svelte` | 013-f10-public-profiles/004-same-server-profiles |
| `app/frontend/src/lib/profiles/RecommendSheet.svelte` | 013-f10-public-profiles/009-recommend-title |
| `app/frontend/src/lib/profiles/VisibilityCard.svelte` | 013-f10-public-profiles/003-visibility-settings-screen |
| `app/frontend/src/lib/requests/AddTitlesSheet.svelte` | 007-f04-watchlist-and-lists/007-add-titles-and-ticks |
| `app/frontend/src/lib/requests/EditOrder.svelte` | 007-f04-watchlist-and-lists/008-sharing-order-covers |
| `app/frontend/src/lib/requests/ListCover.svelte` | 007-f04-watchlist-and-lists/008-sharing-order-covers |
| `app/frontend/src/lib/requests/ListItemsView.svelte` | 007-f04-watchlist-and-lists/006-lists-and-list-page |
| `app/frontend/src/lib/requests/ListMenu.svelte` | 007-f04-watchlist-and-lists/008-sharing-order-covers |
| `app/frontend/src/lib/requests/ListRow.svelte` | 007-f04-watchlist-and-lists/006-lists-and-list-page |
| `app/frontend/src/lib/requests/NewListSheet.svelte` | 007-f04-watchlist-and-lists/006-lists-and-list-page |
| `app/frontend/src/lib/requests/RatingPrompt.svelte` | 010-f07-personal-ratings/006-rating-prompt |
| `app/frontend/src/lib/requests/RatingSheet.svelte` | 010-f07-personal-ratings/004-score-tile-and-sheet |
| `app/frontend/src/lib/requests/ShareSheet.svelte` | 007-f04-watchlist-and-lists/008-sharing-order-covers |
| `app/frontend/src/lib/requests/StillToRateList.svelte` | 010-f07-personal-ratings/005-still-to-rate |
| `app/frontend/src/lib/requests/WatchlistNext.svelte` | 007-f04-watchlist-and-lists/010-watchlist-ui-and-download |
| `app/frontend/src/lib/requests/YourScore.svelte` | 010-f07-personal-ratings/004-score-tile-and-sheet |
| `app/frontend/src/lib/shows/SeasonCard.svelte` | 005-f02-title-page-buttons/004-season-cards-episode-rows |

### New route pages (19)
| Path | Creating phase |
|---|---|
| `app/frontend/src/routes/add-ons/makers/[login]/+page.svelte` | 013-f10-public-profiles/005-maker-pages |
| `app/frontend/src/routes/lists/+page.svelte` | 007-f04-watchlist-and-lists/006-lists-and-list-page |
| `app/frontend/src/routes/lists/[id]/+page.svelte` | 007-f04-watchlist-and-lists/006-lists-and-list-page |
| `app/frontend/src/routes/month/+page.svelte` | 012-f09-activity-and-wrapped/003-your-month-screen |
| `app/frontend/src/routes/profile/+page.svelte` | 011-f08-personal-profile/003-own-profile-first-cut |
| `app/frontend/src/routes/profile/[id]/+page.svelte` | 011-f08-personal-profile/009-see-it-as-others |
| `app/frontend/src/routes/profile/favourites/+page.svelte` | 011-f08-personal-profile/005-open-favourites-screen |
| `app/frontend/src/routes/profile/ratings/+page.svelte` | 010-f07-personal-ratings/005-still-to-rate |
| `app/frontend/src/routes/profiles/[handle]/+page.svelte` | 013-f10-public-profiles/004-same-server-profiles |
| `app/frontend/src/routes/profiles/[handle]/lists/[list_id]/+page.svelte` | 013-f10-public-profiles/011-public-lists-screen |
| `app/frontend/src/routes/profiles/find/+page.svelte` | 013-f10-public-profiles/013-public-profile-and-find |
| `app/frontend/src/routes/profiles/following/+page.svelte` | 013-f10-public-profiles/008-following-feed |
| `app/frontend/src/routes/profiles/following/lists/+page.svelte` | 013-f10-public-profiles/008-following-feed |
| `app/frontend/src/routes/settings/import-history/+page.svelte` | 008-f05-import-history/003-guided-preview-shell |
| `app/frontend/src/routes/settings/profile-visibility/+page.svelte` | 013-f10-public-profiles/003-visibility-settings-screen |
| `app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte` | 013-f10-public-profiles/011-public-lists-screen |
| `app/frontend/src/routes/settings/profile-visibility/requests/+page.svelte` | 013-f10-public-profiles/007-follow-requests-and-privacy |
| `app/frontend/src/routes/settings/watched-history/+page.svelte` | 004-f01-watched-history/009-watched-history-page |
| `app/frontend/src/routes/watch/+page.svelte` | 006-f03-up-next/003-watch-page-list-view |

### New .svelte.ts stores (8)
| Path | Creating phase |
|---|---|
| `app/frontend/src/lib/mediafiles/favourites.svelte.ts` | 011-f08-personal-profile/004-favourites-api-store |
| `app/frontend/src/lib/mediafiles/plays.svelte.ts` | 004-f01-watched-history/006-episode-tick |
| `app/frontend/src/lib/mediafiles/title-watched.svelte.ts` | 005-f02-title-page-buttons/005-watched-progress-episode-ticks |
| `app/frontend/src/lib/mediaservers/month.svelte.ts` | 012-f09-activity-and-wrapped/003-your-month-screen |
| `app/frontend/src/lib/profile/profile-download.svelte.ts` | 011-f08-personal-profile/003-own-profile-first-cut |
| `app/frontend/src/lib/profile/profile-settings.svelte.ts` | 011-f08-personal-profile/008-edit-profile-screen |
| `app/frontend/src/lib/profiles/visibility.svelte.ts` | 013-f10-public-profiles/003-visibility-settings-screen |
| `app/frontend/src/lib/requests/ratings.svelte.ts` | 010-f07-personal-ratings/004-score-tile-and-sheet |

### New message files (4)
| Path | Creating phase |
|---|---|
| `app/frontend/src/lib/core/i18n/messages/en/historyimport.json` | 008-f05-import-history/003-guided-preview-shell |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | 011-f08-personal-profile/003-own-profile-first-cut |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | 013-f10-public-profiles/003-visibility-settings-screen |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | 006-f03-up-next/003-watch-page-list-view |

### Menu entries (6)
| Path | Entry and key | Creating phase |
|---|---|---|
| `app/frontend/src/routes/(frame)/nav.ts` | Up next, `frame.nav.watch`, under `yours` before Calendar and Requests | 006-f03-up-next/003-watch-page-list-view |
| `app/frontend/src/routes/(frame)/nav.ts` | Lists, `frame.nav.lists`, after Up next and before Calendar | 007-f04-watchlist-and-lists/006-lists-and-list-page |
| `app/frontend/src/routes/(frame)/nav.ts` | Profile, `frame.nav.profile`, order conflict noted in parts-007 | 011-f08-personal-profile/003-own-profile-first-cut |
| `app/frontend/src/routes/(frame)/nav.ts` | Your month, `mediaservers.month.nav`, after Calendar and before Requests | 012-f09-activity-and-wrapped/003-your-month-screen |
| `app/frontend/src/routes/(frame)/nav.ts` | Following, `frame.nav.following`, under `yours` for signed-in non-Kids | 013-f10-public-profiles/008-following-feed |
| `app/frontend/src/routes/(frame)/nav.ts` | Find people, `frame.nav.findPeople`, under `yours` after Following for signed-in non-Kids | 013-f10-public-profiles/013-public-profile-and-find |

## Findings
The findings are in `specs/review/parts.json`, ordered worst first. The main groups are:

- Topic 005 builds a second marking stack instead of using topic 004's PlayTick, MarkPlayedSheet and plays store, and also never mounts topic 004's TargetPlays part. Topic 004's barrel also omits the plays.svelte.ts exports that topic 007 imports.
- Topic 006 passes a different prop contract to PlayTick than topic 004 defines, duplicates its play request and undo helpers, and saves watch.view and watch.sort without adding them to the backend saved view allowlist.
- Topic 008 uses a capital-I historyImport key prefix in phases 8 to 10 after phase 3 defined lowercase historyimport, and topics 010 and 013 edit TitlePage.svelte despite topic 005 owning every change there, including one citation to a seam that topic 005 never defines.
- Menu entries break the shared order in topic 011 and leave the fixed nav.test.ts and appframe.spec.ts expectations stale in topics 006, 007, 011, 012 and 013. Topic 013 phase 12 also repeats the hide-title message keys from phase 6.

## Checks and commands
All commands were run from `/Users/Shared/holyarrs-lab` and the source root for the source checks is `fork/holyarrs`.

```text
# read the required rules first
cat AGENTS.md specs/context/decisions/shared-decisions.md specs/context/decisions/review-notes.md

# phase folder and file counts for topics 004 to 013 and topic 002
python3 - <<'EOF'  # globbed specs/0[0-1][0-9]-* and counted non-001 phase folders and spec/plan/tasks files
EOF

# extracted every Create row for Svelte, svelte.ts and message files from phase spec.md File tables
python3 - <<'EOF'  # parsed the File to Change tables and listed 96 Svelte, 8 stores, 4 message files
EOF

# checked every new module folder against the baseline lib/ directories
ls fork/holyarrs/app/frontend/src/lib
python3 - <<'EOF'  # new module folders: historyimport, profile, profiles
EOF

# checked lib/ui two-user rule and lib/core file count with the same graph the tests use
node --input-type=module -e "import {buildGraph,usersOf} from './fork/holyarrs/app/frontend/src/structure-graph.ts'; const g=buildGraph(); const parts=g.files.filter(f=>f.startsWith('lib/ui/')&&!/\\.test\\.ts$/.test(f)&&!f.endsWith('.css')); const one=parts.filter(f=>{const u=usersOf(f,g);u.delete('devui');return u.size<2}); console.log(parts.length,one.length)"
node --input-type=module -e "import {buildGraph} from './fork/holyarrs/app/frontend/src/structure-graph.ts'; const g=buildGraph(); console.log(g.files.filter(f=>f.startsWith('lib/core/')&&/\\.(ts|svelte)$/.test(f)&&!/\\.test\\.ts$/.test(f)).length)"
# results: 134 lib/ui files, 0 single-user; 41 lib/core files, limit 41 in lib/core/structure.test.ts

# checked saved-view allowlist, nav tests and app frame count in the source
nl -ba fork/holyarrs/app/backend/internal/accounts/saved_views.go | sed -n '20,45p;82,98p'
nl -ba fork/holyarrs/app/frontend/src/routes/'(frame)'/nav.test.ts | sed -n '19,50p'
nl -ba fork/holyarrs/app/tests/whole-app/appframe.spec.ts | sed -n '298,303p'
rg -n 'MAX_CORE_FILES|viewNames|watch\.view|watch\.sort|profiles\.hideTitle|historyImport' fork/holyarrs/app specs/008-f05-import-history specs/013-f10-public-profiles

# validated the JSON
python3 -m json.tool specs/review/parts.json
```
