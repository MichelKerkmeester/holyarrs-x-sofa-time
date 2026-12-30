# Our part of this fork

Our tools for `holyarrs-x-sofa-time`, a fork of [HolyArrs](https://github.com/HolyArrs/HolyArrs) that tracks what you watch. The idea comes from [this feature post in the HolyArrs community](https://community.holyarrs.com/t/holyarrs-x-sofa-time-track-what-you-watch-see-whats-next-and-download-whats-missing/585). [The concept](https://claude.ai/artifact/CMnhfv8HyPFdTMUd8ePmKj) shows every screen.

The code of HolyArrs keeps its place at the root of this repository. What is ours stands in folders of its own:

- `fork/`: our tools, such as `repin.sh`, which moves our work to a newer HolyArrs release
- `fork/sk-holyarrs-nas/`: a skill with which an AI checks, updates and repairs a Synology NAS that runs HolyArrs. Start at [its README](./sk-holyarrs-nas/README.md)
- `specs/`: the plan, with a goal for every phase. Start at [its README](../specs/README.md)

No feature is built yet.

## Repin

```bash
fork/repin.sh status    # current base, our commits, newest release
fork/repin.sh           # move to the newest release
fork/repin.sh 1.4.18    # move to one release
fork/repin.sh undo      # go back to before the last move
```

Commit your work first. When HolyArrs and we changed the same lines, the script names the files and puts everything back. It reads releases from a remote with the name `upstream`.

## Rules

- Read `AGENTS.md` of HolyArrs before changing code.
- Keep each feature in its own small commits. That makes a new release and a later contribution easier.
- Our own tables use a migration series of their own, so an update of HolyArrs never skips them.
- Nothing is posted at HolyArrs without a yes of the owner for that exact text.
- HolyArrs is AGPL-3.0, and so is this fork. Running a changed version for others means offering them its source code. The NAS skill is MIT.
