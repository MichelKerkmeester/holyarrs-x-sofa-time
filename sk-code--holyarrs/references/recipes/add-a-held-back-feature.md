---
title: "Add a held-back feature"
description: "Copy-ready steps for a switch-only feature in the HolyArrs fork at release 1.4.26: the switch constant, the registry, the HOLYARRS_FLAGS check, the off-by-default route and page behavior, and the default-off test."
trigger_phrases:
  - "holyarrs held back feature recipe"
  - "holyarrs feature switch HOLYARRS_FLAGS"
  - "holyarrs feature off by default"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Add a held-back feature

A held-back feature is off by default, on the server and in the web app. Every command runs from the root of the repository. The rules behind these steps stand in [the build reference](../build-and-run.md). This recipe only assembles them.

---

## 1. OVERVIEW

### Purpose

A reader ships a feature switched off, with its switch, routes, pages and tests in place.

### When to Use

- A feature must ship switched off.
- A switch constant or name is missing from the registry.
- A held-back feature must be turned on for one run.

---

## 2. ADD THE SWITCH CONSTANT

Add the constant to the switch block in `app/backend/internal/core/startup/held_features.go`. The block holds one constant per held-back feature, with the switch name as its value [SOURCE: app/backend/internal/core/startup/held_features.go:8-16].

---

## 3. REGISTER THE NAME

Add the constant to the name list inside `RegisterHeldFeatures` in the same file [SOURCE: app/backend/internal/core/startup/held_features.go:20-26]. A new switch needs both its constant and its name in that list. Without the name in the list, the web app is never told that the feature is off. `RegisterFeature` adds a name to the registry and keeps one copy [SOURCE: app/backend/internal/core/startup/feature.go:15-18].

---

## 4. KNOW HOW THE SWITCH IS READ

`FeatureOn(name)` reports whether the name is listed in `HOLYARRS_FLAGS`, comma separated [SOURCE: app/backend/internal/core/startup/feature.go:33-35]. `FeaturesOff()` lists the registered features that are off right now. The web app gets that list with the signed-in person's details [SOURCE: app/backend/internal/core/startup/feature.go:43-45].

---

## 5. GUARD THE ROUTES

Wrap the routes in the switch, as the accounts module does for its AI routes [SOURCE: app/backend/internal/accounts/routes.go:48-50]:

```go
if startup.FeatureOn(startup.YourSwitch) {
	a.yourRoutes(m)
}
```

While the switch is off, the routes do not exist and the pages hide the feature [SOURCE: docs/dev/setup.md:87].

---

## 6. HIDE THE WEB SIDE

The web app learns which features are off through the session. The session stores the off list and passes it to the settings module [SOURCE: app/frontend/src/lib/core/session.svelte.ts:227-229]. Two patterns hide a held-back feature:

- Give a settings row its `feature` name. A row may carry `feature?: string` [SOURCE: app/frontend/src/lib/core/settings.ts:19], as the AI settings row does [SOURCE: app/frontend/src/lib/core/settings.ts:75]. The session says which features are held through `setHeld`, and `isHeld` answers for a row [SOURCE: app/frontend/src/lib/core/settings.ts:96-101].
- Ask `session.held(name)` in a page. It is true while the feature is off [SOURCE: app/frontend/src/lib/core/session.svelte.ts:440-441]. The updates page hides its GoBack part this way [SOURCE: app/frontend/src/lib/updates/Updates.svelte:123].

---

## 7. ADD THE DEFAULT-OFF TEST

`TestHeldFeaturesAreOffByDefault` registers every held feature, sets `HOLYARRS_FLAGS` empty and fails when any feature is on [SOURCE: app/backend/internal/core/startup/held_features_test.go:8-19]. Your new switch takes part in it through the registry. Run the package tests:

```sh
go test ./app/backend/internal/core/startup
```

---

## 8. TURN THE FEATURE ON FOR A RUN

Name the switches in `HOLYARRS_FLAGS`, comma separated [SOURCE: docs/dev/setup.md:81]:

```sh
HOLYARRS_FLAGS=ai_apps,go_back ./bin/holyarrs -config ./config
```

That example stands in the setup docs [SOURCE: docs/dev/setup.md:83-85]. A feature is off unless its name is listed.

---

## 9. REGISTER THE PARTS THE FEATURE ADDS

A new screen or job also needs its part owner:

- A new screen takes a row in `screenOwners` in `app/backend/internal/core/parts/table_screens.go` [SOURCE: app/backend/internal/core/parts/table_screens.go:10-13]. `table.go` stands at the 800-line cap [SOURCE: app/backend/tools/structurecheck/structure_test.go:324-325] and the allow list stays empty [SOURCE: app/backend/tools/structurecheck/allow.go:3], so put a fork-owned row in a new file of the parts package. Check with `go test ./app/backend/internal/core/parts`.
- A new job kind takes a pool in `app/backend/internal/core/jobs/pools.go` [SOURCE: app/backend/internal/core/jobs/pools.go:9-21].
- A new route is listed in `app/backend/internal/accounts/plugin_scopes.json`. That file is the one list of plugin scopes [SOURCE: app/backend/internal/accounts/plugin_scopes.go:13-15]. A test fails for a route that stands in both or neither of the scope map and the closed list [SOURCE: app/backend/internal/accounts/plugin_scopes_test.go:18-22].
