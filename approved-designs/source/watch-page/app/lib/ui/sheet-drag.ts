// Drag-to-close for bottom sheets: the sheet follows the finger down and shuts past
// 30% of its height or on a quick flick; otherwise it springs back.

/** Faster than this (px per ms) at the moment of letting go counts as a flick. */
const FLICK = 0.3;
/** A flick shorter than this (px) is a slip of the finger. */
const SLIP = 16;
/** Only the last moment (ms) of the drag counts for its speed. */
const RECENT = 100;

export type Spot = { y: number; t: number };

/** The speed in px per ms at the end of a drag. A finger that rested before it let go has none. */
export function dragSpeed(spots: Spot[], end: Spot): number {
	const first = spots.find((s) => end.t - s.t <= RECENT);
	return first && end.t > first.t ? (end.y - first.y) / (end.t - first.t) : 0;
}

/** Whether a drag of `dy` px on a sheet `height` px tall, let go at `speed`, closes it. A flick back up keeps it open. */
export function dragShuts(dy: number, height: number, speed: number): boolean {
	if (dy <= 0 || speed < -FLICK) return false;
	return dy > height * 0.3 || (dy > SLIP && speed > FLICK);
}

/** How far the sheet moves for a finger `dy` px from where it started: all the way down, a little up. */
export function dragOffset(dy: number): number {
	return dy >= 0 ? dy : -Math.min(16, Math.sqrt(-dy) * 1.5);
}

/** What a first move means. The content only gives way to a pull straight down from its very top. */
export function dragStarts(dx: number, dy: number, onHead: boolean, atTop: boolean): boolean {
	return Math.abs(dy) >= Math.abs(dx) && (onHead || (dy > 0 && atTop));
}
