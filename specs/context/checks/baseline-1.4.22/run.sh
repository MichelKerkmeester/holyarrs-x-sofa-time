#!/bin/bash
# Baseline of the HolyArrs checks on the fork. Failures are recorded, nothing is fixed.
B="specs/context/baseline-1.4.22"
cd "fork/holyarrs" || exit 1
: > "$B"/result
step() { n=$1; shift; "$@" > "$B"/$n.log 2>&1; echo "$n $?" >> "$B"/result; }
step ci npm --prefix app/frontend ci
step build npm --prefix app/frontend run build
step check npm --prefix app/frontend run check & step lint npm --prefix app/frontend run lint & step vitest npm --prefix app/frontend run test & wait
step vet go vet ./...
step structure go test -tags structure ./app/backend/tools/structurecheck
step gotest go test ./...
cat "$B"/result; echo "changed files:"; git status --short | head
