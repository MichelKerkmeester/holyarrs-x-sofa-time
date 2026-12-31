# Second look: lists, import and ratings

## Scope checked

Read `AGENTS.md`, `specs/context/decisions/shared-decisions.md` and `specs/context/decisions/review-notes.md` first. Then read the build specs (`spec.md`, `plan.md`, `tasks.md` and `phases.json`) for topics 007, 008 and 010 and searched every use across topics 004 to 013. Research folders and `001-research-*` folders were not treated as build contracts.

Items compared:

- **7 tables:** `user_lists`, `user_list_items`, `user_list_people`, `import_runs`, `import_run_parts`, `import_matches`, `user_ratings`.
- **25 routes:** 11 list routes in 007, 9 import routes in 008, 5 rating routes in 010.
- **34 exported Go functions and their exported types, constants and errors:** the list readers and handlers in 007, the import ledger, owner and job functions in 008, and `ImportRatings`, `DeleteRatingsByImport` and `RatingsForProfile` in 010.
- **25 screen parts:** 10 list components, 10 import components and 5 rating components, including modified `TitleScores` and the route-page places they use.
- **Frontend exported functions:** all named exports in 007 and 008 and the named rating helpers in 010, compared with every call and prop use in 004 to 013.
- **Phase order:** every dependency in all ten `phases.json` files, all uses of a later-defined route, function, table or screen part, and all earlier forward references.

Confirmed against the 1.4.22 source where the specs cite existing code: `OtherTitleWithID`, `LiveTitleIDs`, `WatchedBy`, `TitlesBySourceID`, `WatchHistoryOn`, `KidAllowed` and `TitleDetails` signatures, plus current `TitleScores.svelte` and `TitlePage.svelte` structure.

Result: 14 findings. 4 blockers, 6 majors and 4 minors. Written to `specs/review/again-lists.json`.

## Commands used

Read the context and enumerate phases:

```sh
cat AGENTS.md specs/context/decisions/shared-decisions.md specs/context/decisions/review-notes.md
for d in specs/0{04,05,06,07,08,09,10,11,12,13}-*; do
  python3 -c "import json,sys; print('\n'.join(f\"{i+1} {p['slug']} deps={p.get('depends_on')}\" for i,p in enumerate(json.load(open('$d/phases.json')))))"
done
```

Collect the defining phases and their contracts:

```sh
sed -n '/## 3\. ARCHITECTURE/,/## 4\. IMPLEMENTATION PHASES/p' specs/007-f04-watchlist-and-lists/0*/plan.md
sed -n '/## 3\. ARCHITECTURE/,/## 4\. IMPLEMENTATION PHASES/p' specs/008-f05-import-history/0*/plan.md
sed -n '/## 3\. ARCHITECTURE/,/## 4\. IMPLEMENTATION PHASES/p' specs/010-f07-personal-ratings/0*/plan.md
```

Extract identifier and route uses across topics 004 to 013:

```sh
rg -n 'RelinkListItems|ListTitleFacts|ListEpisodeFacts|ListPresentItems|ListPeopleForPicking|PersonChoice' specs/0{04,05,06,07,08,09,10,11,12,13}-*/ --glob '!**/research/**'
rg -n 'ImportPlay|ImportPlays|ImportTitleInput|ImportListInput|ImportWatchlistItems|ImportLists|ImportRatings|DeleteRatingsByImport|RatingsForProfile|ListsOfPerson|ListCatalog' specs/007-f04-watchlist-and-lists specs/008-f05-import-history specs/010-f07-personal-ratings specs/013-f10-public-profiles --glob '!**/research/**'
rg -n '/api/v1/my/(lists|simkl|trakt|import|ratings)' specs/0{04,05,06,07,08,09,10,11,12,13}-*/ --glob '!**/research/**'
rg -n 'user_lists|user_list_items|user_list_people|import_runs|import_run_parts|import_matches|user_ratings' specs/0{04,05,06,07,08,09,10,11,12,13}-*/ --glob '!**/research/**'
```

Run Python scans for exact identifier mentions and defining forms across every topic, then read both sides with `nl -ba` and `sed -n` for each candidate. Example:

```sh
python3 - <<'PY'
import os, re, glob
root = 'specs'
topics = [d for d in sorted(os.listdir(root)) if re.match(r'0(0[4-9]|1[0-3])-', d)]
ids = 'ListRow ListItemsView ListCard ListCover ListMenu ShareSheet EditOrder WatchlistNext ListsOfPerson ListCatalog SourcePick SignInStep PreviewStep DoneUndo MatchChooser FilePick YourScore RatingSheet StillToRateList RatingPrompt'.split()
for t in topics:
    hits = {}
    for f in glob.glob(f'{root}/{t}/**/*.md', recursive=True):
        if '/research/' in f or '/001-research-' in f: continue
        for i, line in enumerate(open(f, errors='ignore'), 1):
            for x in ids:
                if re.search(r'(?<![A-Za-z0-9_])' + re.escape(x) + r'(?![A-Za-z0-9_])', line):
                    hits.setdefault(x, []).append(f'{f}:{i}')
    if hits: print(t, {k: len(v) for k, v in hits.items()})
PY
```

Check cited existing code in the 1.4.22 source:

```sh
rg -n '^func (OtherTitleWithID|LiveTitleIDs|WatchedBy|TitlesBySourceID|WatchHistoryOn|KidAllowed|TitleDetails)' fork/holyarrs/app/backend/internal
sed -n '1,120p' fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte
rg -n 'TitleScores|firstScore|titleActions|titleExtras' fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte
```

Validate the output JSON:

```sh
python3 -m json.tool specs/review/again-lists.json
```

## Findings summary

| id | topics | severity | issue |
|---|---|---|---|
| again-lists-001 | 7, 13 | blocker | `requests.ListsOfPerson` used by 013 is not defined in 007 |
| again-lists-002 | 7, 13 | blocker | list lookup for 013 `Deps.Lists` is not defined in 007/003 |
| again-lists-003 | 10, 13 | blocker | 013 cites a score reader in 010/003 that does not exist and profile-preview misses the ratings table-store dependency |
| again-lists-004 | 5, 10, 13 | blocker | 005/002 TitlePage snippet places have no signature or render, guard and anchor contract |
| again-lists-005 | 8 | major | 008/007 backend names `ImportData` and `PreviewAnswer` that are not defined as backend types |
| again-lists-006 | 8 | major | 008/008 SourcePick needs Sofa Time props and type that are never defined |
| again-lists-007 | 8 | major | 008/006 `startRun` cannot carry the Sofa Time `upload_token` |
| again-lists-008 | 8 | major | 006 step helpers do not cover the `file` and `matches` steps added in 008 |
| again-lists-009 | 8 | major | 009 Choose matches button has no place in the 006 DoneUndo contract |
| again-lists-010 | 7 | minor | ListRow and ListMenu props contracts omit later callbacks |
| again-lists-011 | 5, 7, 11 | minor | copied `user_lists` column lists omit `import_run_id` |
| again-lists-012 | 5, 7, 11 | minor | copied list answer fields omit `server_count`, `not_out_count` and `missing_count` |
| again-lists-013 | 7 | minor | 003 and 004 plans assign `next_episode` and `server_state` to phase 005 instead of 009 |
| again-lists-014 | 8 | minor | 008/005 writes `[]mediaservers.ImportPlay` inside package `mediaservers` |
