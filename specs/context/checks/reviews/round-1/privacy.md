# Privacy and access review

Reviewed on 2026-12-29. No spec and no source file was changed. Wrote only `specs/review/privacy.json` and this file.

## What I read and how much

- Read `AGENTS.md`, `specs/context/decisions/shared-decisions.md`, `specs/context/decisions/review-notes.md` and `specs/context/holyarrs/concept/feature-10.md` in full. `feature-10.md` is 202 lines.
- Read the whole 013 research file (`001-research-public-profiles/research/research.md`, 463 lines), including the 22 privacy rules and the schema, route and risk sections.
- Read all 12 topic 013 child `spec.md` and `plan.md` files in full: 002 visibility-settings-api through 013 public-profile-and-find. That is 12 specs and 12 plans, 2,657 lines of spec and 3,010 lines of plan.
- Read topic 013 `tasks.md` in full for 002, 003, 004, 007 and 008; searched all 12 topic 013 `tasks.md` files for routes, tests, plugin entries and blocked text.
- Searched all 277 non-research `spec.md`, `plan.md` and `tasks.md` files in topics 004 to 013 for routes, permissions, scopes, Kid rules, owner/admin rules, person delete, sharing, blocks, hidden titles, favourites, ratings, handles and ids, and `plugin_scopes.json`. Opened in full the files cited in the findings, including feature 1 phases 003, 004, 007; feature 3 phase 002; feature 4 phases 002, 003, 004, 005, 008; feature 5 phase 002, 005; feature 7 phases 002, 003, 005; feature 8 phases 002, 004, 007, 009; feature 9 phase 006.
- Read the cited HolyArrs 1.4.22 source files to check real behavior: `accounts/scopes.go`, `accounts/scope_routes.go`, `accounts/avatars.go`, `accounts/store_avatars.go`, `accounts/plugin_scopes.go`, `accounts/plugin_scopes_test.go`, `accounts/plugin_tokens.go`, `accounts/store_delete_person.go`, `accounts/delete_person.go`, `accounts/routes_profile.go`, `core/webserver/caller.go`, `core/webserver/perms.go`, `core/outbound/offline.go`.

## Checks made

### Concept feature-10 compared with topic 013

- Checked every one of the 22 privacy rules PR-01 to PR-22 from the research against the child phases and their named tests. All 22 ids appear in at least one topic 013 phase with a named test.
- Checked private by default: 002 has `only_me` defaults and no row until a handle is saved; 003 keeps Private selected; 004 hides private profiles; 011 and 012 keep verification for preview. Found that audience narrowing after a public copy exists is not cleaned up, and that public list publishing ignores the global `lists` part audience, so private defaults can be bypassed after publication.
- Checked "an update never makes anything public": 010 and 012 require an explicit publish action and a preview hash; found that an update narrowing an audience never deletes the old public copy.
- Checked the missing concept sentence about the server operator being able to read the database for Only me parts. No phase includes it or a test for it.
- Checked the four blocked phases 010 to 013 for BLOCKED text in scope, risks and open questions. All four have it in the phase spec. `grep` found 9 BLOCKED lines across `01[0-3]-*/spec.md`. Checked that 002 to 009 make no outbound call and name no online service need, and checked that no real host is named in 010 to 013. The four blocked phases still define different hosted wire protocols, recorded in finding `privacy-001`.

### Access across all features

- Checked route permissions, scopes, part owners and Kid rules for new routes in topics 004 to 013. Found the missing `plugin_scopes.json` closed rows in topics 004, 006, 007, 008 and 013. Part owner and Kid rows were otherwise present.
- Checked owner and admin rights. Found `GET /api/v1/my/lists/people` exposes all active people to every signed-in person and Kid while `GET /api/v1/users` is admin only.
- Checked Kid and age limits. Found avatar access for Kid and private targets, and stored month summaries not rechecked after a Kid limit is lowered.
- Checked API keys and plugins. All app key route scopes checked through `ReadRoutes` and `RouteScopes`; the plugin closed list is the main failure.
- Checked deleted people. Every feature table named in `shared-decisions.md` has a delete row in `store_delete_person.go`; found the feature 10 hosted tombstone condition misses `sending` and `failed` publish rows.
- Checked lists shared with a person who lost access. Found blocking does not revoke shared list access, and deleted lists leave stale `public_list_audiences` and `public_copy` rows.
- Checked hidden titles. Found the feature 8 other-person profile route returns favourites without the feature 10 hidden-title filter.
- Checked favourites and ratings. Ratings notes stay private and `RatingsForProfile` omits `note`; found the hidden-title leak in favourites on the feature 8 profile route.
- Checked guessing of handles and ids. Found follow, report, recommend and block routes return different statuses for private existing handles or ids than for unknown ones.
- Checked the four phases' preview, publish, delete and public-list contracts between 010, 011, 012 and 013. Found local API shape conflicts and hosted protocol conflicts.

## Main commands run

```sh
cd /Users/Shared/holyarrs-lab
wc -l specs/013-f10-public-profiles/0{02,03,04,05,06,07,08,09,10,11,12,13}-*/spec.md specs/013-f10-public-profiles/0{02,03,04,05,06,07,08,09,10,11,12,13}-*/plan.md specs/013-f10-public-profiles/0{02,03,04,05,06,07,08,09,10,11,12,13}-*/tasks.md
grep -rn "PR-[0-9][0-9]" specs/013-f10-public-profiles/0*/spec.md specs/013-f10-public-profiles/0*/plan.md specs/013-f10-public-profiles/0*/tasks.md
python3 - <<'PY'
import re, pathlib
base=pathlib.Path('specs/013-f10-public-profiles')
phs=[p for p in sorted(base.iterdir()) if p.is_dir() and re.match(r'0(0[2-9]|1[0-3])-',p.name)]
prs={}
for p in phs:
    for f in ('spec.md','plan.md','tasks.md'):
        path=p/f
        if not path.exists(): continue
        for m in re.finditer(r'PR-(0[1-9]|1[0-9]|2[0-2])', path.read_text()):
            prs.setdefault(m.group(0),set()).add(p.name)
print(len(phs), len(prs), sorted(set(f'PR-{i:02d}' for i in range(1,23))-set(prs)))
PY
grep -rn "plugin_scopes\|PluginClosed" specs/013-f10-public-profiles/0[0-9][0-9]-*/spec.md specs/013-f10-public-profiles/0[0-9][0-9]-*/plan.md specs/013-f10-public-profiles/0[0-9][0-9]-*/tasks.md | grep -v research | wc -l
grep -rln "plugin_scopes\|PluginClosed" specs/0{04,05,06,07,08,09,10,11,12,13}-* --include=spec.md --include=plan.md --include=tasks.md
grep -rn "BLOCKED" specs/013-f10-public-profiles/01[0-3]-*/spec.md
grep -rnE "https?://|[a-z0-9.-]+\.(com|org|net|io|dev)" specs/013-f10-public-profiles/0{02,03,04,05,06,07,08,09,10,11,12,13}-*/spec.md specs/013-f10-public-profiles/0{02,03,04,05,06,07,08,09,10,11,12,13}-*/plan.md specs/013-f10-public-profiles/0{02,03,04,05,06,07,08,09,10,11,12,13}-*/tasks.md | grep -v research
python3 -m json.tool specs/review/privacy.json >/dev/null
```

The JSON check command printed no error. The schema count command printed 12 phases, 22 PR ids present and `[]` missing. The 013 plugin grep printed 0 lines. The blocked grep printed 9 lines. The URL grep found no `http` or `https` host or real service host in the 002 to 013 spec, plan and task files.

## Result

`privacy.json` holds 19 findings in worst first order: 2 blockers, 14 major and 3 minor. The two blockers are the incompatible hosted service messages and the incompatible local preview, publish, delete and public-list API shapes around the blocked hosted phases. The major findings cover private handle and id disclosure, hidden titles, list audience and deletion cleanup, block access revocation, public profile display name leakage, avatar privacy, the people directory, missing plugin closed entries, the missing list copy route, the hosted delete tombstone on a partial publish, and the pending follower audience contradiction. The minors cover the maker route owner switch, stored month summaries after a Kid limit change, and the missing database warning.
