# Mockup tool

A mockup is the real app with changed files on top. So every page, menu, font
and colour around the new thing is real. The tool takes four pictures of each
state: phone and desktop, light and dark.

```sh
node specs/016-build-loop/001-graph/design/preview/shoot.mjs <mockup folder> [state] [--keep]
# all states whose name starts with part-
node specs/016-build-loop/001-graph/design/preview/shoot.mjs <mockup folder> 'part-*'
```

`--keep` leaves the app open at the printed address until Ctrl+C.

## The files of a mockup

```
design/<mockup folder>/
  src/states.mjs        the states and how to reach them
  src/app/...           changed and new files, in the same place as under app/frontend/src/
  v1-<state>-phone-light.png and the three others
```

To change a page, copy its file from `app/frontend/src/` to the same place under
`src/app/` and edit the copy. New words go into a copy of the message file under
`src/app/lib/core/i18n/messages/en/`. The tool lays `src/app/` over a fresh copy
of the app, so nothing under `app/` changes.

## The states

`states.mjs` exports one entry per state. It may export a function that gets
`run`, the facts of the demo server. `run.samples` holds one address per route.

```js
export default (run) => ({
	filled: {
		path: new URL(run.samples['/library/[id]']).pathname,
		answers: {
			// An address the server does not have yet
			'GET /api/v1/my/plays': { plays: [{ title: 'Dune', at: '2026-12-20T20:10:00Z' }] },
			// A real answer with a change
			'GET /api/v1/auth/me': async ({ real }) => ({ ...(await real()), name: 'Demo Member' }),
			// An error
			'GET /api/v1/my/lists': { status: 500, json: { error: 'no' } }
		}
	},
	menu: {
		path: '/calendar',
		steps: async (page, view) => {
			await page.getByRole('button', { name: 'More' }).first().click();
			if (view.phone) await page.mouse.wheel(0, 200);
		}
	}
});
```

| Field | Meaning |
|-------|---------|
| `path` | The page to open |
| `answers` | `METHOD /path` to the answer, an answer with `status` and `json`, or a function that gets `real`, `url` and `body` |
| `steps` | Clicks and scrolls before the picture, with the Playwright page and the view (`phone`, `mode`) |
| `crop` | A selector. The picture shows only this part, at its full height |
| `loading` | `true` when the picture shows the loading marks |
| `notices` | `true` when the picture shows a notice at the edge. Else notices are removed |

The clock stands at 28 December 2026, 12:00 UTC.

## What fails

A state fails with its reason when the page throws, does not get still, calls an
address outside the machine, or writes something no `answers` entry takes. The
demo server is shared, so a write never reaches it.

## The demo server

`node app/tests/setups/design-system.mjs` starts it. It writes its address and
sign-in to `app/tests/.tmp-design-system/run.json`, where the tool reads them.
