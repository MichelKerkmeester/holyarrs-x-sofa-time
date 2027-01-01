# Our part of this fork

Our tools for `skilled_app_holyarrs-x-sofatime`, a fork of [HolyArrs](https://github.com/HolyArrs/HolyArrs) that tracks what you watch. The idea comes from [this feature post in the HolyArrs community](https://community.holyarrs.com/t/holyarrs-x-sofa-time-track-what-you-watch-see-whats-next-and-download-whats-missing/585). [The concept](https://claude.ai/artifact/CMnhfv8HyPFdTMUd8ePmKj) shows every screen.

The code of HolyArrs keeps its place at the root of this repository. What is ours stands in folders of its own:

- `fork/`: our tools, such as `repin.sh`, which moves our work to a newer HolyArrs release
- `fork/check-skills.sh`: checks every skill against the standards for a skill, a feature catalog and a manual testing playbook. Run it as `bash fork/check-skills.sh` from the root. `fork/test-check-skills.sh` runs the tests of the checker
- `fork/check-agents-paths.sh`: checks that every path, command and link in `fork/AGENTS.md` still exists. Run it after a move to a new release. `fork/test-check-agents-paths.sh` tests it.
- `fork/build-image.sh`: builds a Docker image of the last commit for your own server, without publishing it
- `sk-code--holyarrs/` and `sk-git--holyarrs/`: skills with which an AI writes code for this fork and handles its Git work
- `sk-nas--holyarrs/`: a skill with which an AI checks, updates and repairs a Synology NAS that runs HolyArrs. Start at [its README](../sk-nas--holyarrs/README.md)
- `design-system/`: the design system of the fork. Start at [its README](../design-system/README.md)
- `specs/`: the plan, with a goal for every phase. Start at [its README](../specs/README.md)

No feature is built yet. Code, tools and specs stand in one public repository, `skilled_app_holyarrs-x-sofatime`, on the branch `sofa-time`.

## Repin

```bash
bash fork/repin.sh status    # current base, our commits, newest release
bash fork/repin.sh           # move to the newest release
bash fork/repin.sh 1.4.18    # move to one release
bash fork/repin.sh undo      # go back to before the last move
```

Commit your work first. A move is made only when the owner asks. When HolyArrs and we changed the same lines, the script names the files and puts everything back. It reads releases from a remote with the name `upstream`, which is only for fetching. Pushing there is switched off. Run `bash fork/check-agents-paths.sh` after every repin. It checks that every path, command and link in `fork/AGENTS.md` still resolves and that the code of HolyArrs has no open change.

## Rules

- Read `AGENTS.md` of HolyArrs and `fork/AGENTS.md` before changing code. Coding tools start in the root of the repository, where they load both files.
- Run `node fork/write-tool-rules.cjs` after every change of a rule file and after every repin. It writes the three generated root files again.
- Keep each feature in its own small commits, titled `Area: what changes`, with no footers or trailers. That makes a new release and a later contribution easier.
- Our own tables use a migration series of their own, in `migrations/fork/` once feature 1 builds it, so an update of HolyArrs never skips them.
- Never push to `upstream`, and post nothing at HolyArrs without a yes of the owner for that exact text. A push needs the word of the owner, and it first runs the check on private details.
- HolyArrs is AGPL-3.0, and so is this fork. Running a changed version for others means offering them its source code. The NAS skill is MIT.
