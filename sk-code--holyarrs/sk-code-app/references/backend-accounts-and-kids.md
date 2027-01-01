---
title: "Backend Accounts and Kids"
description: "Roles, permissions, kid limits, KidGate, person removal and held features for the HolyArrs 1.4.26 Go backend."
trigger_phrases:
  - "holyarrs accounts"
  - "holyarrs kid account"
  - "holyarrs permissions"
  - "holyarrs remove person"
importance_tier: important
contextType: implementation
version: 1.0.0.0
---

# Backend Accounts and Kids

Open this file when the accounts backend changes on HolyArrs 1.4.26.

---

## 1. OVERVIEW

### Purpose

The file states the roles, the permission grants, the kid limits, KidGate, the saved views, the person removal, the held features and the part screens, so an accounts change keeps every gate intact.

### When to Use

- Roles or permissions change.
- A kid limit or KidGate changes.
- A person is removed.
- A held feature switch is added.
- A page must belong to a part.

---

## 2. ROLES AND PERMISSIONS

Three roles exist: `owner`, `admin` and `member`. The owner may do everything. [SOURCE: app/backend/internal/core/webserver/perms.go:8-13]

A `Perm` is one thing a person may do. Permissions include `ask`, `ask_four_k`, `auto_approve`, `approve` and `manage_library` among others. [SOURCE: app/backend/internal/core/webserver/perms.go:15-20]

`DefaultPerms` returns what a new person of a role starts with. An admin gets ask, ask in 4K, auto approve, auto approve shows, approve and manage library. A member gets only ask. Any other role gets every permission. [SOURCE: app/backend/internal/core/webserver/perms.go:61-70]

---

## 3. GRANTING PERMISSIONS

`mayGrant` checks the permissions an owner or admin hands out. The owner may grant anything. An admin may only give what they hold, and only to members. [SOURCE: app/backend/internal/accounts/users.go:177-191]

---

## 4. KID LIMITS

`kidLimit` checks an age-rating limit asked for a person. A limit is refused while sign-in is skipped on the local network for someone who is not a Kid. Only members can have an age-rating limit. A Kid may only hold ask-style permissions. Any other permission would open routes the limit does not cover. [SOURCE: app/backend/internal/accounts/users.go:93-120]

`KidMax` is what the signed-in person may see: their age-rating limit and the Library parts hidden from them. Owners, admins, plugins and requests without sign-in get no limit. [SOURCE: app/backend/internal/accounts/kid_max.go:11-22]

---

## 5. KIDGATE

`KidGate` answers 404 to a Kid for any `/titles/{id}` route of a title above their limit or not there at all. The two look the same on purpose. It also answers 404 for every album route, because music has no ratings. [SOURCE: app/backend/internal/mediafiles/kid.go:388-396]

A person with hidden Library parts gets the same 404 on every route a hidden part owns, and on title routes of a title in one. Routes the person may not use pass on, so the permission gate still answers 403 first. [SOURCE: app/backend/internal/mediafiles/kid.go:388-429]

`KidGate` never filters the rows of a list. A new `/my/*` route filters its own rows.

---

## 6. SAVED VIEWS

`user_views` holds the picks a page may save per person. The allowed names are a fixed map: Library view per kind, Import view, Calendar view, follows, movie date, Plugins view and sort, and the Home welcome flag. The longest value kept is 256 bytes of compact JSON. [SOURCE: app/backend/internal/accounts/saved_views.go:17-32]

---

## 7. PERSON REMOVAL

`removePersonRow` deletes every row that points at a person across about 30 tables. It covers backup codes, profiles, avatars, Trakt, Simkl and WeTrakr sign-ins and tokens, watch states, invites, follows, favourites and explore rows. [SOURCE: app/backend/internal/accounts/store_delete_person.go:25-72]

Removing a person renames the `users` row and keeps it. The row is marked disabled with an empty password hash and permission list. Because the `users` row stays, `ON DELETE CASCADE` on `users(id)` never fires. Every person table needs its own `DELETE` in `removePersonRow`. [SOURCE: app/backend/internal/accounts/store_delete_person.go:65-72]

Some tables do hold `ON DELETE CASCADE` on `users(id)`. They are a backup for rows the explicit deletes miss, not a replacement for them. [SOURCE: app/backend/internal/core/database/migrations/main/0048_explore.sql:6]

---

## 8. HELD FEATURES

Held-back features are switches that ship off. Their names live in `core/startup/held_features.go`. Current ones include `unpack_space`, `ai_apps`, `row_title_stats`, `go_back`, `process_files`, `plugin_lists` and `downloader_plugins`. [SOURCE: app/backend/internal/core/startup/held_features.go:7-26]

`FeatureOn` reports whether a switch is listed in the `HOLYARRS_FLAGS` environment variable. [SOURCE: app/backend/internal/core/startup/feature.go:33-41]

A new feature that ships switched off registers a held-back switch. See the setup guide for how to turn one on.

---

## 9. PART SCREENS

Every frontend page must belong to a part or be marked core in the parts table. `TestEveryScreenHasAPart` walks all `+page.svelte` files and fails when a page has no part. [SOURCE: app/backend/internal/core/parts/screens_test.go:17-40]

---

## 10. SOURCES

- [SOURCE: app/backend/internal/core/webserver/perms.go:8-13]
- [SOURCE: app/backend/internal/core/webserver/perms.go:15-20]
- [SOURCE: app/backend/internal/core/webserver/perms.go:61-70]
- [SOURCE: app/backend/internal/accounts/users.go:93-120]
- [SOURCE: app/backend/internal/accounts/users.go:177-191]
- [SOURCE: app/backend/internal/accounts/kid_max.go:11-22]
- [SOURCE: app/backend/internal/mediafiles/kid.go:388-396]
- [SOURCE: app/backend/internal/mediafiles/kid.go:388-429]
- [SOURCE: app/backend/internal/accounts/saved_views.go:17-32]
- [SOURCE: app/backend/internal/accounts/store_delete_person.go:25-72]
- [SOURCE: app/backend/internal/accounts/store_delete_person.go:65-72]
- [SOURCE: app/backend/internal/core/database/migrations/main/0048_explore.sql:6]
- [SOURCE: app/backend/internal/core/startup/held_features.go:7-26]
- [SOURCE: app/backend/internal/core/startup/feature.go:33-41]
- [SOURCE: app/backend/internal/core/parts/screens_test.go:17-40]
