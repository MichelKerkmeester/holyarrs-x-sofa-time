REPAIR

17 findings: 3 blockers, 11 major, 3 minor. Details in sonnet-013.json.

Synthesis: mostly sound where I opened the code (watch history off, soft person delete, title page seam).
It misses that /library/[id] renders TitlePage too. Its "imported rows never appear" goes further than PR-03.

Specs: detailed, but phases do not close each other's gaps. Privacy rules added late (block, follow,
going private) are not wired into older reads. Four phases add pages without screen owner rows.
The title, feed and recommend screens fall short of the pictures.

Biggest risk: privacy that looks done but is not. Going private reopens the profile after the next page load (S013-02),
and followers survive it (S013-04). Separately, the planned routes stop the server from starting (S013-01).

Not checked:
- Nothing was built or tested. Only the ServeMux conflict was run, as a scratch program outside the repo.
- Pictures opened: desktop s-title, s-reqs, s-pub, s-priv, s-hide, s-feed, s-off, s-reco. No phone pictures,
  and not s-lvl, s-on, s-setp, s-prev, s-lists, s-plist, s-find, s-plug.
- Code behind the maker pages (plugin and theme lists), the outbound and vault calls, structure layers,
  and frontend imports between modules.
- Exact forms of other topics were read in their plans by search only, and not all of them.
- Whether s-pub extras (Watching now, counts, bio, verified mark) were dropped on purpose.
