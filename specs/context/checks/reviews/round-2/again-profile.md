# Profile second review

## What I checked

I read `AGENTS.md`, `specs/context/decisions/shared-decisions.md`, `specs/context/decisions/review-notes.md`, `specs/context/holyarrs/concept/feature-10.md`, and all `spec.md`, `plan.md` and `tasks.md` files for topics 004 to 013. I changed no spec and no code.

I took the definitions from topics 011 and 013 and compared them with every use in topics 004 to 013.

- Tables: 13 in total. 011 defines `favourites`, `profile_settings` and `user_covers` in phase 002. 013 defines four tables in phase 002, three in phase 007, one in phase 009 and two in phase 010. I compared every column, check, key and index restatement and every cross-feature read.
- Routes: 44 in total. 011 defines 8 new routes in phases 004 and 007. 013 defines 36 new routes across phases 002, 004, 005, 006, 007, 008, 009, 010, 011 and 013. I compared paths, methods, permissions, scopes, part owners, Kid rules and request and answer fields with every call and restatement.
- Exported Go symbols and types: every symbol named in the 011 and 013 plans, including `ProfileSettingsOf`, `PutProfileSettings`, `ProfileFactsOf`, `CoverOf`, `PutCover`, `DeleteCover`, `CoverURLOf`, `CoverUploadPath`, `FavouritesOf`, `FavouriteOf`, `AddFavourite`, `RemoveFavourite`, `PartVisible`, `AudienceAllows`, `OwnerSwitchOn`, `CanSeePart`, `VisibleParts`, `TitleFollowsVisible`, `IsTitleHidden`, `PublicDay`, `PreviewPayload`, `PreviewHash`, `CanPublish`, follow and block helpers, recommendation helpers, copy and outbox helpers, and the hosted client functions.
- Exported frontend functions, state and screen parts: every export and component named in the 011 and 013 plans, including the favourites store, `ProfileView`, `ProfileFavourites`, `ProfileShows`, `ProfileEdit`, `ProfileCover`, `ProfileCrop`, `ProfileLists`, `ProfileLevel`, `VisibilityCard`, `HandleField`, `AudiencePicker`, `ProfileHeader`, `PublicProfile`, `MakerPage`, `HideTitleButton`, `PersonFollowButton`, `FollowRequests`, `BlockReportMenu`, `FollowingFeed`, `PeopleOnTitle`, `RecommendSheet`, `PublicList`, `PreviewLeaves` and `FindPeople`, with their props, types, api wrappers and store actions.
- One visibility setting: shared decision 15, 013/002 takeover, 013/003 old switch replacement, 013/004 route wording, 011/007 and 011/008 old settings, and 013/013 dependency list.
- Privacy rules: all PR-01 to PR-22 from the 013 research list, and the five rules in `feature-10.md:162-171` mapped to PR-01 to PR-05. Each rule has a named passing test in at least one phase. No missing rule test found.
- Online dependency: every phase before 013/010-hosted-copy-and-outbox in topics 004 to 013. No required online service or outbound call found. Local-only statements and `feature_off` gates are present, and 013/003 keeps the Public choice disabled.

## Findings

16 findings are in `specs/review/again-profile.json`: 3 blockers, 9 major, 4 minor.

Blockers:

1. `profile-audienceallows-signature`: two exported `AudienceAllows` signatures in 013/002 and 013/007.
2. `profile-titlefollowsvisible-duplicate`: `TitleFollowsVisible` declared twice in package `profiles` in 013/004.
3. `lists-of-person-missing`: `requests.ListsOfPerson` and `ListKey` used by 013/008, 010, 012 and 013 but defined nowhere in owner phase 007/004.

Major findings cover the old `profile_settings` visibility source left in 013/004 and 013/013, old edit visibility tests and helpers left after 013/003, screen part contract replacements for `PreviewLeaves`, `HideTitleButton`, `PublicProfile` and `ProfileHeader`, the missing `ref` column for recommendations, the duplicated preview builder and hash helpers, the missing `items` array in the canonical preview list shape, and the missing use of `CoverURLOf`.

## Commands

- `find specs -maxdepth 3 -type f | sort`
- `cat specs/011-f08-personal-profile/phases.json; cat specs/013-f10-public-profiles/phases.json`
- `python3` script reading every `phases.json` for topics 004 to 013 and printing tables, routes and screen counts
- `for d in specs/004-* ... specs/013-*; do grep -rhoE '(GET|POST|PUT|DELETE|PATCH) /api/v1/[A-Za-z0-9_{}/.:-]+' "$d" --include=spec.md --include=plan.md --include=tasks.md; done | sort | uniq -c | sort -k2`
- `grep -rnE 'profile_settings|show_favourites|/my/profile-settings|visibility' specs/004-* ... specs/013-* --include=spec.md --include=plan.md --include=tasks.md`
- `grep -rn "import_run_id" specs/004-* ... specs/013-* --include=spec.md --include=plan.md --include=tasks.md`
- `for sym in favouritesNow ... FindPeople; do grep -rl "\b$sym\b" specs/004-* ... specs/013-* --include=spec.md --include=plan.md --include=tasks.md; done`
- `for sym in PartVisible AudienceAllows OwnerSwitchOn CanSeePart ... QueueRefresh; do grep -rn "\b$sym\b" specs/004-* ... specs/013-* --include=spec.md --include=plan.md --include=tasks.md; done`
- `grep -rn "PR-[0-9][0-9]" specs/013-f10-public-profiles/*/spec.md`
- `grep -rn "PR-[0-9][0-9]" specs/013-f10-public-profiles --include=spec.md --include=plan.md --include=tasks.md | sed -E 's/.*(PR-[0-9][0-9]).*/\1/' | sort | uniq -c`
- `grep -rnEi "online service|hosted service|hosted copy|cross-server|another server|outbound|HOLYARRS_PROFILES_URL|http://|https://"` on topics 004 to 013 and on 013 phases 002 to 009
- `nl -ba <file> | sed -n '<range>p'` for every evidence line
- `python3 -m json.tool specs/review/again-profile.json > /dev/null` (VALID)
