// Stand-in for $app/navigation in the part preview. The real module needs the
// SvelteKit router, which no server runs here. Each export keeps the shape of
// the real one so a part that imports it draws the same.

// Navigation never happens in the preview. The promise resolves so a part
// that awaits goto does not hang.
export function goto(_url: string | URL, _opts?: Record<string, unknown>): Promise<void> {
	return Promise.resolve();
}

// Navigation callbacks never fire: the preview stays on one address.
export function beforeNavigate(_callback: (navigation: unknown) => void): void {}
export function afterNavigate(_callback: (navigation: unknown) => void): void {}

// History state works for real, so a part that pushes a step and reads it
// back sees the same entry. The address does not change the mounted part.
export function pushState(url: string | URL, state: Record<string, unknown>): void {
	history.pushState(state, '', url);
}

export function replaceState(url: string | URL, state: Record<string, unknown>): void {
	history.replaceState(state, '', url);
}
