// A tiny list of callbacks with no imports (phase 013). addPlay in plays.ts calls
// noteWatchSaved after a success, and BadgeNews waits eight seconds before it checks.
type Fn = () => void;

const listeners = new Set<Fn>();

export function noteWatchSaved(): void {
	for (const fn of listeners) fn();
}

export function onWatchSaved(fn: Fn): () => void {
	listeners.add(fn);
	return () => listeners.delete(fn);
}
