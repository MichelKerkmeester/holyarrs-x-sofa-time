# Concept completeness review

## Scope checked

- Read `AGENTS.md`, `specs/context/decisions/shared-decisions.md` and `specs/context/decisions/review-notes.md` first.
- Read all ten concept pages `specs/context/holyarrs/concept/feature-01.md` to `feature-10.md`, sentence by sentence, including feature idea, implementation suggestion and what to watch out for.
- Checked the ten matching topics `004` to `013`:
  - 79 build-phase `spec.md` files across topics 004 to 013, plus the 10 research `spec.md` files for context.
  - `plan.md` and `tasks.md` opened or searched wherever a requirement looked missing, conflicting or delegated.
  - Parent `spec.md` files for topics 004 to 013.
- Opened source files to confirm current behavior and names:
  - `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts`
  - `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte`
  - `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte` action and More menu sections
  - `fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte`
  - `fork/holyarrs/app/frontend/src/lib/core/settings.ts`
  - `fork/holyarrs/app/frontend/src/routes/settings/+page.svelte`
  - `fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts`
  - `fork/holyarrs/app/frontend/src/lib/ui/PosterCard.svelte`
  - `fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go`
  - `fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go`

## Findings in `again-concept.json`

Ten findings: one blocker, six major, three minor.

1. Up next page watch-history-off empty state conflicts with own plays shown when history is off.
2. Import page never turns on the person's Simkl or Trakt history switch.
3. Month read ignores `plex_playbacks` exact play dates and has no missing-rewatches note.
4. Month visibility choice and profile month display are promised but owned by no feature.
5. Episode tick does not reach the earlier-episode question in `MarkPlayedSheet`.
6. Manage is never moved into Profile.
7. Still to rate link on `/profile` is promised by feature 7 but never added by feature 8.
8. Profile favourites below the summary are reduced to one link.
9. My TV shows posters have no on-server mark.
10. Library count and Lists count still use different episode bases with no recorded choice.

## Commands used

- `ls`, `find`, `wc -l`, `grep -rn`, `sed -n` on the concept, specification, plan, task and source files.
- Topic and phase counts: `for d in specs/0{04..13}-*/; do ...; done` and `find specs -path '*/0[0-9][0-9]-*' -maxdepth 3 -name spec.md | wc -l`.
- Finding count: `grep -c '"id"' specs/review/again-concept.json` returned `10`.
- JSON validation: `python3 -m json.tool specs/review/again-concept.json >/dev/null` passed.
- Em dash check on the JSON: `grep -n "—\|–" specs/review/again-concept.json` found none.
