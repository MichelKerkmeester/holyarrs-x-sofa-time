---
title: "Testing"
description: "The test order, the go vet and make test commands, the web checks, the browser tests, the phone audit and the stand-in services."
trigger_phrases:
  - "holyarrs run tests"
  - "make test timeout"
  - "web checks npm"
  - "stand-in fakes testing"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Testing

Open this file when a test run is planned or a check fails on HolyArrs 1.4.26. Every command runs from the root of the repository.

---

## 1. OVERVIEW

### Purpose

The file gives the order and the commands for the Go tests, the web checks, the browser tests, the phone audit and the stand-in services, so a run finishes without a preventable failure. It holds rules and commands only. Copy-ready recipes stand in `references/recipes/`.

### When to Use

- A Go test, a web check or a browser test must be run.
- A check fails and the cause is not yet known.
- A release is prepared and the full suite must run.

---

## 2. ORDER MATTERS

Build the web app before the Go tests. The Go tests serve the built web app [SOURCE: docs/dev/testing.md:12]. Rebuild the embedded web app before running Go checks that serve it [SOURCE: AGENTS.md:37]. Go tests that fail on missing pages mean the web app is not built. The fix is `npm --prefix app/frontend run build` [SOURCE: docs/dev/testing.md:108-110].

---

## 3. GO BUILD AND VET

Run `go build ./...` and `go vet ./...` [SOURCE: docs/dev/testing.md:24-25]. `make vet` runs `go vet ./...` [SOURCE: Makefile:17-18].

---

## 4. FULL GO TESTS

Never write the full run as a plain `go test ./...`. Use `make test`. It runs `go test -timeout 25m ./...` [SOURCE: Makefile:14-15]. The api package alone runs past the 10 minute default of Go [SOURCE: Makefile:15]. The docs give the same rule [SOURCE: docs/dev/testing.md:51].

---

## 5. STRUCTURE TESTS

Run `go test -tags structure ./app/backend/tools/structurecheck` [SOURCE: docs/dev/testing.md:45]. The same command stands in the root `AGENTS.md` [SOURCE: AGENTS.md:45]. See `structure-checks.md` for the rules these tests hold and for the snapshot update command.

In this release no file in `app/backend/tools/structurecheck` opens with a build tag. Every file starts with its package clause, for example `modules_test.go` [SOURCE: app/backend/tools/structurecheck/modules_test.go:1]. A plain `go test ./...` therefore also compiles and runs these tests. The docs still list a `structure` tag for them [SOURCE: docs/dev/testing.md:118-120]. Keep writing the command with `-tags structure` either way.

---

## 6. WEB CHECKS

Run `npm --prefix app/frontend run check`. It runs `svelte-kit sync` and then `svelte-check` on the app and on the tests [SOURCE: app/frontend/package.json:12]. Then run `npm --prefix app/frontend run lint` [SOURCE: app/frontend/package.json:11] and `npm --prefix app/frontend run test` for the unit tests [SOURCE: app/frontend/package.json:13]. The usual checks list them in this order [SOURCE: AGENTS.md:46-48].

---

## 7. BROWSER TESTS

Install the test browser once with `npx --prefix app/frontend playwright install chromium` [SOURCE: docs/dev/testing.md:16]. Run the project for the area you changed, for example `npm --prefix app/frontend run e2e -- --project=movies` [SOURCE: docs/dev/testing.md:59]. The `setup` project makes the owner first, and most other projects wait for it [SOURCE: docs/dev/testing.md:62]. Run the full suite with no `--project` before a release [SOURCE: docs/dev/testing.md:62]. See `browser-tests.md` for the projects, the setup servers and the helpers.

---

## 8. PHONE AUDIT

After a page layout change, also run `npm --prefix app/frontend run test:e2e:phone-audit` [SOURCE: docs/dev/testing.md:83]. The command builds the web app first [SOURCE: app/frontend/package.json:16]. A new page goes in the list in `app/tests/whole-app/phone-audit.spec.ts`, or in its `notAudited` list with the reason. The audit fails until it is in one of them [SOURCE: docs/dev/testing.md:86].

---

## 9. CI

CI does not run these tests. It builds and scans the image and compiles for arm64 and arm/v7, so run them yourself [SOURCE: docs/dev/testing.md:48].

---

## 10. STAND-INS

Never call a real outside service. Add a stand-in under `app/tests/fakes`. A test that passes only on your machine is broken [SOURCE: docs/dev/testing.md:96].
