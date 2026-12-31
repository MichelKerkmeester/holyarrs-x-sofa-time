# Routes

How an address maps to a page file, and how the design-system folder mirrors the route tree.

## How routes are found

`check-pages.mjs` walks every `+page.svelte` under `app/frontend/src/routes`. It compares the walk with `design-system/pages/pages.json`.

- A folder in parentheses is a route group. It stays out of the address.
- The root route maps to the folder `home`.
- Dynamic segments keep their brackets, such as `[id]` and `[...rest]`.
- The script prints `routes <R> pages <P> ok` when both sides match.
- The `--write` flag fills or updates the manifest from the walk.

## The 89 routes

The app has 89 routes in all. 47 sit outside Settings and 42 sit under it.

- Each route is one `+page.svelte` file. There are 89 of them.
- Eight `+page.ts` files also stand in the tree. They load data or send a redirect.
- Four `+layout.svelte` files wrap groups of pages: the root, Settings, Sources and Downloads.
- `/plugins/[...rest]` holds only a `+page.ts`. It sends a 308 redirect to `/add-ons` and keeps the rest of the address.
- That redirect is not one of the 89 routes. It has no page file of its own.

## The 42 Settings route files

42 page files stand under `routes/settings`. Some of them never appear in the menu.

- `schedules` and `title-defaults` are `hidden: true` in `lib/core/settings.ts`. They still have an address.
- `settings/[group]` renders a landing page for each section of the Settings menu.
- The eight sections are libraries, downloads, quality, access, apps, notifications, system and profile.
- `settings/+layout.svelte` guards the whole area. `settings/sources/+layout.svelte` adds source warnings.

## Route groups and dynamic segments

- Parentheses hide a folder from the address, such as `(frame)` and `(home)`.
- Brackets mark a dynamic part, such as `[id]`, `[group]` or `[...rest]`.
- A rest segment takes the whole remaining path.
- `groupAt` in `lib/core/settings.ts` maps a section address to its group. An unknown name gets a 404.

## Page folder map

`design-system/pages` mirrors the route tree. Each route gets one folder.

- A page folder holds a `README.md`, a `code` link and a `screenshots` folder.
- The root route lives in `pages/home`.
- A dynamic route keeps its brackets in the folder name, such as `pages/settings/sources/[id]`.

## pages.json

The manifest sits at `design-system/pages/pages.json`.

- It holds a description, the version `1.4.26` and a `pages` list of 89 entries.
- Each entry names the folder, the route name, the code patterns and the four picture names.
- The code patterns must match real files under the route folder.
- `check-pages.mjs --write` rewrites the manifest after a route change.

## Add or remove a route

1. Add or remove the `+page.svelte` file under `app/frontend/src/routes`.
2. Run `node design-system/scripts/check-pages.mjs --write` to update the manifest.
3. Run `node design-system/scripts/component-links.mjs --apply` to wire the folder links.
4. Capture the pictures with `capture-screenshots.mjs --apply --only <folder>`.
5. Run `node design-system/scripts/check.mjs` to check everything.
