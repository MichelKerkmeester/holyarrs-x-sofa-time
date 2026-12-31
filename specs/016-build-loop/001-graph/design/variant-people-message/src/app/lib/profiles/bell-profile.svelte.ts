// Profile messages (feature 10) ride the same bell as the request messages:
// rows in the toasts list that leave when the server no longer returns them.
// The panel and the toasts store stay as they are. The full message of each row
// stays here too, so the panel can draw the row in the picked variant's form.
import { goto } from '$app/navigation';
import { api, ApiError } from '#lib/core/api.ts';
import { session } from '#lib/core/session.svelte.ts';
import { alertsPanel, toasts } from '#lib/core/toasts.svelte.ts';
import { pollVisible } from '#lib/core/loader.ts';
import { rowWords, type PeopleMessage } from '#lib/variants/people-message/types.ts';

const TOLD = 'holyarrs.bell.told.profiles';

// Message id to toast id, so a row the server drops leaves the list too.
const rows = new Map<number, number>();
// Toast id to the full message, for the panel's variant rows.
export const byToast = new Map<number, PeopleMessage>();
// The highest unread id, read on the server while the panel is open.
let unreadTop = $state(0);

function readTold(): Set<number> {
	try {
		return new Set((JSON.parse(localStorage.getItem(TOLD) ?? '[]') as number[]).slice(-200));
	} catch {
		return new Set();
	}
}

function saveTold(ids: Set<number>) {
	try {
		localStorage.setItem(TOLD, JSON.stringify([...ids].slice(-200)));
	} catch {
		// Private window: the next reload may show one again.
	}
}

function drop(ids: number[]) {
	for (const id of ids) {
		const toastId = rows.get(id);
		if (toastId === undefined) continue;
		toasts.dismiss(toastId);
		toasts.forget(toastId);
		byToast.delete(toastId);
		rows.delete(id);
	}
}

async function read(): Promise<void> {
	let answer: { messages: PeopleMessage[] };
	try {
		answer = await api.get<{ messages: PeopleMessage[] }>('/my/profile-messages');
	} catch (e) {
		// A 404 (the owner switch off) removes the rows. Any other failure keeps them.
		if (e instanceof ApiError && e.status === 404) drop([...rows.keys()]);
		return;
	}
	const seen = new Set(answer.messages.map((m) => m.id));
	drop([...rows.keys()].filter((id) => !seen.has(id)));
	const told = readTold();
	let changed = false;
	for (const m of answer.messages) {
		if (rows.has(m.id)) continue;
		const w = rowWords(m);
		const at = Date.parse(m.created_at);
		let id: number;
		if (!m.read_at && !told.has(m.id)) {
			// New here: a pop-up once, and a row that stays in the list.
			id = toasts.push(w.text, w.tone, { body: w.body, href: w.href, at, action: { label: w.label, run: () => void goto(w.href) } });
			told.add(m.id);
			changed = true;
		} else {
			id = toasts.record(w.text, w.tone, { body: w.body, href: w.href, at });
		}
		rows.set(m.id, id);
		byToast.set(id, m);
	}
	if (changed) saveTold(told);
	unreadTop = answer.messages.reduce((top, m) => (!m.read_at && m.id > top ? m.id : top), 0);
}

// While the panel is open, the unread rows are read on the server.
async function markRead() {
	if (!alertsPanel.open || !unreadTop) return;
	const upTo = unreadTop;
	unreadTop = 0;
	try {
		await api.post('/my/profile-messages/read', { up_to: upTo });
	} catch {
		// Not saved: the next open tries again.
		unreadTop = upTo;
	}
}

export function startProfileMessages(): () => void {
	// A Kid has no profile messages.
	if (session.kid) return () => {};
	void read();
	const stops: (() => void)[] = [pollVisible(read, 60_000)];
	stops.push(
		$effect.root(() => {
			$effect(() => {
				if (alertsPanel.open && unreadTop) void markRead();
			})
		})
	);
	return () => stops.forEach((s) => s());
}

export function forgetProfileMessages(): void {
	drop([...rows.keys()]);
	unreadTop = 0;
}
