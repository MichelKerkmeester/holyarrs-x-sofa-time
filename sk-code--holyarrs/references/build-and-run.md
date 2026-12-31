---
title: "Build and run"
description: "The make targets, the npm build steps, the go build command, the run flags and the held-back feature switch for a local HolyArrs."
trigger_phrases:
  - "holyarrs build web app"
  - "make build holyarrs"
  - "run holyarrs locally"
  - "held back feature switch"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Build and run

Open this file when the app is built or started on your own machine. Every command runs from the root of the repository.

---

## 1. OVERVIEW

### Purpose

The file gives the make targets and the hand commands that build HolyArrs 1.4.26 and run it locally, with the run flags, the dev server and the held-back feature switch. It holds rules and commands only. Copy-ready recipes stand in `references/recipes/`.

### When to Use

- The web app or the program is built.
- The program or the dev server is started.
- A held-back feature is turned on.

---

## 2. BUILD THE WEB APP

`make ui` installs the web packages and builds the web app into `app/frontend/dist` [SOURCE: Makefile:7-9]. The program embeds that folder. Rebuild the web app after a web change, or the program serves the old pages [SOURCE: docs/dev/setup.md:50-52].

The steps by hand are `npm --prefix app/frontend ci` [SOURCE: docs/dev/setup.md:23] and then `npm --prefix app/frontend run build` [SOURCE: docs/dev/setup.md:29]. The build script runs the vendor step, the language pack step, the build itself, the word check and the precompress step, in that order [SOURCE: app/frontend/package.json:9].

---

## 3. BUILD THE PROGRAM

`make build` runs `make ui` and then builds `bin/holyarrs` [SOURCE: Makefile:11-12]. By hand the command is `go build -o bin/holyarrs ./app/backend/cmd/holyarrs` [SOURCE: docs/dev/setup.md:37].

---

## 4. RUN THE PROGRAM

Run `./bin/holyarrs -config ./config` and open `http://localhost:6262` [SOURCE: docs/dev/setup.md:43-46]. The first run shows the wizard where you make the owner account [SOURCE: docs/dev/setup.md:48].

`-config` takes a folder on local disk and defaults to `/config`. `-addr` changes the listen address and defaults to `:6262` [SOURCE: docs/dev/setup.md:54]. The default port is 6262 [SOURCE: app/backend/cmd/holyarrs/config.go:70-72]. Both flags are declared in `parseFlags` [SOURCE: app/backend/cmd/holyarrs/config.go:115-116].

---

## 5. WORK ON THE WEB APP

Keep the program running and start the dev server in a second terminal with `npm --prefix app/frontend run dev` [SOURCE: docs/dev/setup.md:58-62]. The dev server reloads on save and sends API calls to the running program [SOURCE: docs/dev/setup.md:64]. The `dev` script packs the language files first and then starts vite [SOURCE: app/frontend/package.json:8].

---

## 6. TURN ON A HELD-BACK FEATURE

Some features are held back and stay off. Name them in `HOLYARRS_FLAGS`, comma separated [SOURCE: docs/dev/setup.md:81]. The example in the docs is `HOLYARRS_FLAGS=ai_apps,go_back ./bin/holyarrs -config ./config` [SOURCE: docs/dev/setup.md:84]. The pages hide a feature that is off, and its routes do not exist [SOURCE: docs/dev/setup.md:87]. A feature is off unless its name is listed in `HOLYARRS_FLAGS` [SOURCE: app/backend/internal/core/startup/feature.go:16].

---

## 7. THE PATH WITH A SPACE TRAP

Use a clone path without spaces. Two build scripts build their paths with `new URL(..., import.meta.url).pathname` [SOURCE: app/frontend/scripts/precompress.mjs:10] [SOURCE: app/frontend/scripts/server-words.mjs:13]. That property keeps a space percent-encoded. The script then reads a path that does not exist and the web build fails. Use a clone path without spaces until this is repaired.
