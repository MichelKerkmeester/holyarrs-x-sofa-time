---
title: "Context for the plan"
description: "Where the mockups, examples, decisions and checks behind the specs stand."
---

# Context for the plan

Start at [`holyarrs/`](./holyarrs/README.md). It has a folder per page, per feature and per part of a screen. Each holds our own mockups and notes on how other apps solve the same thing.

## What is where

- [`holyarrs/`](./holyarrs/README.md): `pages/`, `features/` and `parts/`, and in [`concept/`](./holyarrs/concept/concept.md) the concept with a text per feature and every mockup
- `decisions/`: [`shared-decisions.md`](./decisions/shared-decisions.md) wins over every spec. [`review-notes.md`](./decisions/review-notes.md) says what the research had wrong. [`ideas.md`](./decisions/ideas.md) lists what is not in a spec
- `checks/`: [`baseline-1.4.22/`](./checks/baseline-1.4.22/README.md) holds the test results of an untouched HolyArrs, `reviews/` the reports on the specs
- `library/`: screens of other apps. They belong to others, so git ignores them. The notes in `holyarrs/` name the app and the flow, and their picture links work only on a machine that has the library
- [`design-systems/`](./design-systems/README.md): links to open source component libraries, for the look and the code of our parts
- `private/`: working notes, ignored by git

What belongs to one topic stands in the `context/` folder of that topic, such as the [format of a Sofa Time export](../010-f05-import-history/context/sofa-time-format.md) and the [study of profiles on other servers](../015-f10-public-profiles/context/online-service.md). There `context/inspiration/` links the examples a phase uses.
