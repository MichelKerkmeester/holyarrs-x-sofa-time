---
title: "Backend modules and borders"
description: "The 25 module folders, the 13 core packages, the layer order between them, and the wiring that passes functions between modules. Read before any change under app/backend/internal."
trigger_phrases:
  - "holyarrs backend module"
  - "module layer order"
  - "which module owns this"
  - "core package rows"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Backend modules and borders

Open this file when a backend change must find its home on HolyArrs 1.4.26. All paths are from the root of the repository. All line numbers are for HolyArrs release 1.4.26.

---

## 1. OVERVIEW

### Purpose

The file says where a backend change belongs and what it may import, with the module folders, the layer order, the core packages and the wiring, so an import never crosses a border.

### When to Use

- A change under `app/backend/internal` must find its module.
- An import is checked against the layer order.
- A module or a route is added.
- A module edge check fails.

---

## 2. THE MODULE FOLDERS

The backend holds 25 module folders under `app/backend/internal/`. Count them from the repository root:

```sh
find app/backend/internal -mindepth 1 -maxdepth 1 -type d ! -name core | wc -l
```

This prints `25`. The folders are accounts, ai, alerts, arrapi, backups, discover, downloads, health, importer, library, mediafiles, mediaservers, metadata, migrate, movies, music, plugins, requests, setup, shows, sources, storage, subtitles, suggest and updates. The module table says what each one owns [SOURCE: docs/dev/modules.md:17-43].

---

## 3. THE LAYER ORDER

The layer map lives in `app/backend/tools/structurecheck/allow.go` [SOURCE: app/backend/tools/structurecheck/allow.go:13-39]. It is the source of truth [SOURCE: docs/dev/modules.md:47].

The rule is short. A module imports only modules on a lower layer. It imports only their root package [SOURCE: app/backend/tools/structurecheck/allow.go:10-12]. Nothing imports `discover` [SOURCE: docs/dev/modules.md:47]. The full layer table is in the module docs [SOURCE: docs/dev/modules.md:49-63].

If a module needs something from a higher layer, do not import it. Have the higher module pass plain data down. Or define a small interface in the lower module that `wiring.go` fills in [SOURCE: docs/dev/modules.md:65].

---

## 4. THE CORE PACKAGES

The backend holds 13 core packages under `app/backend/internal/core/`. Count them from the repository root:

```sh
find app/backend/internal/core -mindepth 1 -maxdepth 1 -type d | wc -l
```

This prints `13`. They are database, files, releasename, releasepolicy, outbound, secrets, logs, jobs, model, doctor, webserver, startup and parts.

Core packages sit in rows below layer 1. The row map is `coreRows` [SOURCE: app/backend/tools/structurecheck/allow.go:43-57]. A core package imports only core packages on its own row or a lower one [SOURCE: app/backend/tools/structurecheck/allow.go:41-42].

---

## 5. PACKAGE HOMES

A package under `internal/` that is not yet a module or a core package is judged by its future home. The map is `packageHome` [SOURCE: app/backend/tools/structurecheck/allow.go:63-74]. This makes an import that breaks the layer order show up before the move.

---

## 6. WIRING

`app/backend/cmd/holyarrs/wiring.go` hands core what the modules own. `registerHooks` registers the held features, the parts and a secrets rewriter [SOURCE: app/backend/cmd/holyarrs/wiring.go:18-25]. `routes` builds the handler that serves every route. Each module split out of this package adds one registration line there [SOURCE: app/backend/cmd/holyarrs/wiring.go:27-38].

The Kid limit shows the wiring pattern. The `mediafiles` module declares a `KidMax` function field in its `Deps` [SOURCE: app/backend/internal/mediafiles/routes.go:19-20]. It imports no package of `accounts`. Instead `cmd/holyarrs` fills the field. `mediafiles_wiring.go` defines `kidMax`, which calls `accounts.KidMax` [SOURCE: app/backend/cmd/holyarrs/mediafiles_wiring.go:26-28]. `routes.go` hands it to the mediafiles handlers as `KidMax: a.kidMax` [SOURCE: app/backend/cmd/holyarrs/routes.go:111]. The module receives what another module owns as a plain function field, filled in at wiring time.

---

## 7. ADD A ROUTE OR A MODULE

A new route is registered in the module's `routes.go` with its permission [SOURCE: docs/dev/modules.md:69-71]. Fit a change into the existing modules first. A new module needs an issue first, then its backend folder, a place in the layer order and a line in `wiring.go` [SOURCE: docs/dev/modules.md:73-75].

---

## 8. WHEN A CHECK FAILS

`TestModuleEdges` fails when a module imports one on the same or a higher layer. The fix is to pass plain data down from the higher module, or to add a small interface wired in `wiring.go` [SOURCE: docs/dev/modules.md:77-81].

---

## 9. SOURCES

- Module table and layer order: `docs/dev/modules.md` [SOURCE: docs/dev/modules.md:17-43] [SOURCE: docs/dev/modules.md:45-65]
- Layer map, core rows and package homes: `app/backend/tools/structurecheck/allow.go` [SOURCE: app/backend/tools/structurecheck/allow.go:10-12] [SOURCE: app/backend/tools/structurecheck/allow.go:13-39] [SOURCE: app/backend/tools/structurecheck/allow.go:41-57] [SOURCE: app/backend/tools/structurecheck/allow.go:63-74]
- Wiring: `app/backend/cmd/holyarrs/wiring.go` [SOURCE: app/backend/cmd/holyarrs/wiring.go:18-38]
- Kid wiring example: `app/backend/cmd/holyarrs/mediafiles_wiring.go` [SOURCE: app/backend/cmd/holyarrs/mediafiles_wiring.go:26-28], `app/backend/cmd/holyarrs/routes.go` [SOURCE: app/backend/cmd/holyarrs/routes.go:111], `app/backend/internal/mediafiles/routes.go` [SOURCE: app/backend/internal/mediafiles/routes.go:19-20]
- New route and module rules: `docs/dev/modules.md` [SOURCE: docs/dev/modules.md:67-81]
