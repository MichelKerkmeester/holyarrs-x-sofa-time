// Profile messages (feature 10) ride the same bell as the request messages:
// rows in the toasts list that leave when the server no longer returns them.
// The panel and the toasts store stay as they are.
import { goto } from '$app/navigation';
import { api, ApiError } from '#lib/core/api.ts';
import { session } from '#lib/core/session.svelte.ts';
import { alertsPanel, toasts } from '#lib/core/toasts.svelte.ts';
import { pollVisible } from '#lib/core/loader.ts';
import { to } from '#lib/core/paths.ts';
import { t } from '#lib/core/i18n/i18n.svelte.ts';

type ProfileMessage = {
	id: number;
	kind: 'follow_request' | 'follow_accepted' | 'recommended';
	from: { handle: string; display_name: string };
	title: { kind: string; tmdb_id: string; ref: string; name: string } | null;
	created_at: string;
	read_at: string | null;
};

const TOLD = 'holyarrs.bell.told.profiles';

// Message id to toast id, so a row the server drops leaves the list too.
const rows = new Map<number, number>();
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

function who(m: ProfileMessage) {
	return m.from.display_name || m.from.handle || t('profiles.messages.someone');
}

// The words of each kind, with the one button and where it goes. An accepted
// request draws the ok check, like the app's own bell words do for an
// approved one. The other two kinds stay neutral.
function words(m: ProfileMessage): { text: string; body: string; label: string; href: string; tone: 'ok' | 'info' } {
	const name = who(m);
	if (m.kind === 'follow_request') {
		return { text: t('profiles.messages.wantsFollow', { name }), body: t('profiles.messages.answerUnder'), label: t('profiles.messages.followersButton'), href: to('/settings/profile-visibility/requests'), tone: 'info' };
	}
	if (m.kind === 'follow_accepted') {
		return { text: t('profiles.messages.acceptedYour', { name }), body: t('profiles.messages.nowSee'), label: t('profiles.messages.open'), href: to(`/profiles/${m.from.handle}`), tone: 'ok' };
	}
	const title = m.title?.name ?? '';
	return {
		text: title ? t('profiles.messages.recommends', { name, title }) : t('profiles.messages.recommendsTitle', { name }),
		body: t('profiles.messages.underRecommended'),
		label: t('profiles.messages.open'),
		href: m.title?.tmdb_id ? to(`/title/${m.title.kind}/${m.title.tmdb_id}`) : to('/profiles/following'),
		tone: 'info'
	};
}

function drop(ids: number[]) {
	for (const id of ids) {
		const toastId = rows.get(id);
		if (toastId === undefined) continue;
		toasts.dismiss(toastId);
		toasts.forget(toastId);
		rows.delete(id);
	}
}

async function read(): Promise<void> {
	let answer: { messages: ProfileMessage[] };
	try {
		answer = await api.get<{ messages: ProfileMessage[] }>('/my/profile-messages');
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
		const w = words(m);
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
			});
		})
	);
	return () => stops.forEach((s) => s());
}

export function forgetProfileMessages(): void {
	drop([...rows.keys()]);
	unreadTop = 0;
}
