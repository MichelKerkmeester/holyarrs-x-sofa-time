// Stand-in for $app/state in the part preview. The real page object comes
// from the SvelteKit router. This one holds a fixed address so a part that
// reads page.url or page.state draws the same on every capture.

function currentUrl(): URL {
	return new URL(window.location.href);
}

export const page = {
	get url(): URL {
		return currentUrl();
	},
	params: {} as Record<string, string>,
	get state(): Record<string, unknown> {
		return (history.state ?? {}) as Record<string, unknown>;
	},
	data: {} as Record<string, unknown>,
	form: null as unknown,
	status: 200,
	error: null as unknown,
	route: { id: null as string | null }
};

export const updated = {
	check: () => Promise.resolve(false),
	track: (_fn: () => void) => () => {}
};
