# Approved designs

This folder keeps each design exactly as the owner approved it. A folder changes only when the owner approves a new part of that page. Git keeps the earlier states.

## When to use it

Open a design here before you build its page. Compare your result with the pictures, side by side.

## Designs

| Design | Last approval | Page | Source |
| --- | --- | --- | --- |
| Watch page with its large card, the list of shows with a button for each state, the shared parts and their colours | 2026-12-31 | [Page as presented](watch-page/index.html) | [Source](watch-page/source/) |

## What each folder holds

- `index.html` is the page the owner looked at. Screens of other apps are left out, because they belong to others.
- The pictures are the same files as on that page, in light and dark, on desktop and phone.
- `source/` holds the changed app files and the sample data behind the pictures.
- `SHA256SUMS` proves that no file changed since the approval.

## Rules

- Never edit a file here by hand. After an approval, replace the page, the pictures, the source and the checksums together.
- Check a folder with `shasum -a 256 -c SHA256SUMS`, run inside it.
- The commit that adds a folder also holds the app it was drawn on.
