// The mockup's small stand-in for feature 02 phase 008's title-marks store
// (specs/007-f02-title-page-buttons/008-lists-and-favourite-buttons). One
// title's list membership, read through GET /api/v1/my/lists/for-title, with
// the picker writes. Feature 4 owns the real routes; this file only draws
// the screens of feature 02.
//
// A write updates the local answer instead of reading again: the picture
// tool shoots the four views of a state at the same time, so an answer that
// changed between reads would race them.
import { api } from '#lib/core/api.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { t } from '#lib/core/i18n/i18n.svelte.ts';

export type ListMembership = {
	list_id: number;
	name: string;
	kind: string;
	present: boolean;
	item_id: number | null;
	owner_id: number;
	owner_display_name: string;
};

export type ListSize = { count: number; allShows: boolean };

export function createTitleMarks() {
	let key = $state('');
	let lists = $state<ListMembership[] | null>(null);
	let loaded = $state(false);
	// The sizes of the lists, read when the picker opens.
	let sizes = $state<Record<number, ListSize>>({});
	// The rows ticked in this opening, with their new size.
	let justAdded = $state<Record<number, number>>({});

	async function load(kind: string, tmdb: string) {
		const k = `${kind}/${tmdb}`;
		if (k === key) return;
		key = k;
		loaded = false;
		lists = null;
		try {
			const r = await api.get<{ lists: ListMembership[] }>(`/my/lists/for-title?kind=${kind}&tmdb_id=${tmdb}&ref=`);
			lists = r.lists;
		} catch {
			// A 404 means no lists control shows, as the Kid rule says.
			lists = null;
		}
		loaded = true;
	}

	// The sizes and kinds of every list, read when the picker opens.
	async function openPicker() {
		justAdded = {};
		if (!lists) return;
		const out: Record<number, ListSize> = {};
		await Promise.all(
			lists.map(async (l) => {
				try {
					const r = await api.get<{ items: { kind: string }[] }>(`/my/lists/${l.list_id}`);
					const items = r.items ?? [];
					out[l.list_id] = { count: items.length, allShows: items.length > 0 && items.every((i) => i.kind === 'show') };
				} catch {
					out[l.list_id] = { count: 0, allShows: false };
				}
			})
		);
		sizes = out;
	}

	// The lists that count for the button and the facts card. A watched title
	// is hidden by the Watchlist read, so the Watchlist never counts for it.
	function counted(watched: boolean) {
		return (lists ?? []).filter((l) => l.present && !(watched && l.kind === 'watchlist'));
	}

	function onWatchlist(watched: boolean) {
		const w = (lists ?? []).find((l) => l.kind === 'watchlist');
		return !!w && w.present && !watched;
	}

	// A tick adds the title to the list. Own lists answer with an Undo toast,
	// shared lists without one, because only the owner removes titles.
	async function tick(list: ListMembership, kind: string, tmdb: string) {
		const r = await api.post<{ item_id: number }>(`/my/lists/${list.list_id}/items`, { kind, tmdb_id: tmdb, ref: '' });
		lists = (lists ?? []).map((l) => (l.list_id === list.list_id ? { ...l, present: true, item_id: r.item_id ?? l.item_id } : l));
		const size = (sizes[list.list_id]?.count ?? 0) + 1;
		sizes = { ...sizes, [list.list_id]: { count: size, allShows: sizes[list.list_id]?.allShows ?? false } };
		justAdded = { ...justAdded, [list.list_id]: size };
		const words = t('discover.titleLists.added', { name: list.kind === 'watchlist' ? t('discover.titleLists.watchlist') : list.name });
		if (list.owner_id > 0) {
			toasts.push(words, 'ok', { ms: 60_000 });
		} else {
			toasts.push(words, 'ok', {
				action: { label: t('mediafiles.delete.undo'), run: () => void untick({ ...list, present: true, item_id: r.item_id ?? null }, true) },
				ms: 60_000
			});
		}
	}

	// An untick removes the item. Undo adds it back with the position and
	// import run it had. The quiet flag skips the toast for an Undo run.
	async function untick(list: ListMembership, quiet = false) {
		if (!list.item_id) return;
		const itemId = list.item_id;
		await api.del(`/my/lists/${list.list_id}/items/${itemId}`);
		lists = (lists ?? []).map((l) => (l.list_id === list.list_id ? { ...l, present: false, item_id: null } : l));
		const size = Math.max((sizes[list.list_id]?.count ?? 1) - 1, 0);
		sizes = { ...sizes, [list.list_id]: { count: size, allShows: sizes[list.list_id]?.allShows ?? false } };
		const just = { ...justAdded };
		delete just[list.list_id];
		justAdded = just;
		if (quiet) return;
		toasts.push(t('discover.titleLists.removed', { name: list.kind === 'watchlist' ? t('discover.titleLists.watchlist') : list.name }), 'ok', {
			action: {
				label: t('mediafiles.delete.undo'),
				run: () =>
					void (async () => {
						await api.post(`/my/lists/${list.list_id}/items`, { kind: key.split('/')[0], tmdb_id: key.split('/')[1], ref: '', position: 0, import_run_id: null });
						lists = (lists ?? []).map((l) => (l.list_id === list.list_id ? { ...l, present: true, item_id: itemId } : l));
						sizes = { ...sizes, [list.list_id]: { count: size + 1, allShows: sizes[list.list_id]?.allShows ?? false } };
					})()
			},
			ms: 60_000
		});
	}

	// New list: create it, then add the title to it. The create route answers
	// the list itself.
	async function newList(name: string, kind: string, tmdb: string) {
		const created = await api.post<{ list_id: number; name: string; kind: string }>(`/my/lists`, { name });
		lists = [...(lists ?? []), { list_id: created.list_id, name: created.name, kind: created.kind ?? 'list', present: false, item_id: null, owner_id: 0, owner_display_name: '' }];
		sizes = { ...sizes, [created.list_id]: { count: 0, allShows: false } };
		const entry = (lists ?? []).find((l) => l.list_id === created.list_id)!;
		await tick(entry, kind, tmdb);
	}

	return {
		load,
		openPicker,
		tick,
		untick,
		newList,
		counted,
		onWatchlist,
		get loaded() {
			return loaded;
		},
		get lists() {
			return lists;
		},
		get sizes() {
			return sizes;
		},
		get justAdded() {
			return justAdded;
		}
	};
}

export type TitleMarks = ReturnType<typeof createTitleMarks>;
