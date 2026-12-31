---
title: "Recipe: Add a Kid Check"
description: "Copy-ready steps and code for a Kid age-rating check in the HolyArrs 1.4.26 Go backend. Covers KidMax, the View helpers, what KidGate already answers and how a /my/ route filters its own rows."
trigger_phrases:
  - "holyarrs add a kid check"
  - "holyarrs kid age rating recipe"
  - "holyarrs kid gate steps"
importance_tier: "normal"
contextType: "implementation"
version: 1.0.0.0
---

# Recipe: Add a Kid Check

The worked example filters a list route under `/my/`. Replace every example name with the names from your feature spec.

The rules behind the steps live in [Backend Accounts and Kids](../backend-accounts-and-kids.md), in its kid limits and KidGate sections. This recipe gives the order of work and the code. It does not repeat the rules.

One decision guides every step. The age limit decides what a Kid sees. A hidden part only hides the kinds of that part. Never use `view.Limited()` to mean Kid. [SOURCE: specs/context/decisions/shared-decisions.md:148]

---

## 1. OVERVIEW

### Purpose

A reader adds a Kid age-rating check to a route or query and filters list rows the way the backend expects.

### When to Use

- A new route or query must respect a Kid's age-rating limit or hidden Library parts.
- A list route under `/my/` must drop the rows a Kid may not see.
- A hidden row and a missing row must answer the same 404.

---

## 2. READ THE PERSON'S VIEW

`accounts.KidMax(r)` returns a `metadata.View` with the person's age-rating limit `Max` and hidden Library parts `Hidden`. Owners, admins, plugins and requests without sign-in get an empty view. [SOURCE: app/backend/internal/accounts/kid_max.go:11-24]

The `View` struct holds `Max` and `Hidden`. The zero view sees everything. [SOURCE: app/backend/internal/metadata/view.go:9-15]

```go
v := accounts.KidMax(r)
```

---

## 3. USE THE `View` HELPERS

- `v.Limited()` says the view holds anything back. [SOURCE: app/backend/internal/metadata/view.go:17-18]
- `v.Hides(kind)` says the kind sits in a part hidden from the person. [SOURCE: app/backend/internal/metadata/view.go:20-25]
- `v.Allows(kind, rating)` says the person may see a title of that kind and rating. [SOURCE: app/backend/internal/metadata/view.go:27-30]
- `v.NoMusic()` says music stays out, because a Kid has no music ratings or Music is hidden. [SOURCE: app/backend/internal/metadata/view.go:47-49]

Use `v.Max` with `v.Allows(kind, rating)` to decide what a Kid may see. Do not use `v.Limited()` alone as that check. A hidden part also makes `Limited()` true, and it hides kinds rather than ratings.

---

## 4. KNOW WHAT `KidGate` ALREADY ANSWERS

`KidGate` answers 404 for a `/titles/{id}` route of a title over the limit or missing, so the two look the same. It answers 404 for every album route under an age limit, because music has no ratings. [SOURCE: app/backend/internal/mediafiles/kid.go:388-393] [SOURCE: app/backend/internal/mediafiles/kid.go:411-413]

A person with hidden Library parts gets the same 404 on every route a hidden part owns. [SOURCE: app/backend/internal/mediafiles/kid.go:406-409]

Routes the person may not use pass on, so the permission gate still answers 403 first. [SOURCE: app/backend/internal/mediafiles/kid.go:402-405]

The 404 goes out as `webserver.Fail(w, http.StatusNotFound, "not found")`. [SOURCE: app/backend/internal/mediafiles/kid.go:411-413] [SOURCE: app/backend/internal/core/webserver/respond.go:28-31]

---

## 5. FILTER THE ROWS OF A `/my/` ROUTE YOURSELF

`KidGate` never filters the rows of a list. It only answers 404 for album routes, title routes and routes a hidden part owns. Every other route passes on to its handler. [SOURCE: app/backend/internal/mediafiles/kid.go:394-429]

So a new route under `/my/` filters its own rows:

1. Read `v := accounts.KidMax(r)` in the handler.
2. Drop every row whose title fails `v.Allows(kind, rating)`.
3. Answer 404 for a single row that is hidden, so a hidden row and a missing row look the same.

`AllowedTitleIDs` shows the per-title check, but it runs one query per id. A list route should filter inside its own query instead. [SOURCE: app/backend/internal/mediafiles/kid.go:371-386]

The signed-in caller comes from `webserver.From`. Its `UserID` field names the person. [SOURCE: app/backend/internal/core/webserver/caller.go:37-42]

```go
func (h *Handlers) handleListExampleLabels(w http.ResponseWriter, r *http.Request) {
	who, ok := webserver.From(r.Context())
	if !ok {
		webserver.Fail(w, http.StatusUnauthorized, "sign-in required")
		return
	}
	v := accounts.KidMax(r)
	rows, err := h.Store.ListExampleLabels(r.Context(), who.UserID)
	if err != nil {
		webserver.Internal(w, "api", err)
		return
	}
	kept := rows[:0]
	for _, row := range rows {
		if !v.Allows(row.Kind, row.Rating) {
			continue
		}
		kept = append(kept, row)
	}
	webserver.WriteJSON(w, http.StatusOK, map[string]any{"labels": kept})
}
```

The store reads every row with `WHERE user_id = ?` of the signed-in caller, never of an id from the request. `v.Allows` answers true for a person with no limit, so the same code serves every role.

---

## 6. KNOW THE KID ACCOUNT RULE

Only members can have an age-rating limit. [SOURCE: app/backend/internal/accounts/users.go:106-108] A limit is refused while sign-in is skipped on the local network. [SOURCE: app/backend/internal/accounts/users.go:109-111] A Kid may only hold ask-style permissions, because any other permission would open routes the limit does not cover. [SOURCE: app/backend/internal/accounts/users.go:112-120]

A Kid check therefore never needs to handle an owner or an admin. `KidMax` already returns an empty view for them.

---

## 7. HIDDEN PARTS

`parts.RouteOwner(pattern)` gives the part that owns a route pattern. [SOURCE: app/backend/internal/core/parts/lookup.go:16-18] KidGate answers 404 on every route a hidden part owns, and a `/my/` route is no exception when a hidden part owns it. [SOURCE: app/backend/internal/mediafiles/kid.go:406-409]

When your feature adds a part row for a new route, remember that hiding that part hides the route from those people too.

---

## 8. CHECKS

Run these from the repository root after the steps above.

```sh
go test ./app/backend/internal/accounts -run Kid
go build ./app/backend/...
```

---

## 9. SOURCES

- [SOURCE: specs/context/decisions/shared-decisions.md:148]
- [SOURCE: app/backend/internal/accounts/kid_max.go:11-24]
- [SOURCE: app/backend/internal/metadata/view.go:9-15]
- [SOURCE: app/backend/internal/metadata/view.go:17-18]
- [SOURCE: app/backend/internal/metadata/view.go:20-25]
- [SOURCE: app/backend/internal/metadata/view.go:27-30]
- [SOURCE: app/backend/internal/metadata/view.go:47-49]
- [SOURCE: app/backend/internal/mediafiles/kid.go:371-386]
- [SOURCE: app/backend/internal/mediafiles/kid.go:388-393]
- [SOURCE: app/backend/internal/mediafiles/kid.go:394-429]
- [SOURCE: app/backend/internal/mediafiles/kid.go:402-405]
- [SOURCE: app/backend/internal/mediafiles/kid.go:406-409]
- [SOURCE: app/backend/internal/mediafiles/kid.go:411-413]
- [SOURCE: app/backend/internal/core/webserver/respond.go:28-31]
- [SOURCE: app/backend/internal/core/webserver/caller.go:37-42]
- [SOURCE: app/backend/internal/accounts/users.go:106-108]
- [SOURCE: app/backend/internal/accounts/users.go:109-111]
- [SOURCE: app/backend/internal/accounts/users.go:112-120]
- [SOURCE: app/backend/internal/core/parts/lookup.go:16-18]
