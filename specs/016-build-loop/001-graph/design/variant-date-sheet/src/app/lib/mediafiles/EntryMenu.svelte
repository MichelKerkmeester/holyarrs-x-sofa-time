<!--
	The dots menu of one history row: Change date, Watched again and Remove
	from my history. Change date opens the date sheet with the entry date.
	Every write goes through the plays helpers, updates the month state
	locally and offers one Undo. A synced entry says the play stays in its
	source.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import { pickDateSheet } from '#lib/variants/date-sheet/pick.ts';
	import { addPlay, hidePlay, playTarget, removePlay, type HistoryEntryView, type PlayTarget } from './plays.ts';
	import { addRewatch, historyNow, loadPlays, updatePlayDate } from './plays.svelte.ts';

	let {
		entry,
		poster,
		open = $bindable(false),
		onchanged
	}: {
		entry: HistoryEntryView;
		poster: string;
		open?: boolean;
		onchanged: () => void;
	} = $props();

	// The form of the date sheet the address asks for; none means the present one.
	const DateSheet = $derived(pickDateSheet(page.url.searchParams.get('variant')));

	const target = $derived.by<PlayTarget>(() => {
		if (entry.tmdb_id) return playTarget(entry.kind, { tmdb: entry.tmdb_id });
		const [via, rest] = entry.ref.split(':');
		return playTarget(entry.kind, { [via]: rest });
	});
	const sourceName = $derived(t(`mediafiles.history.sourceName.${entry.source}`));
	const line = $derived(
		entry.kind === 'movie' ? entry.name : `${entry.name}, ${t('mediafiles.history.episode', { season: entry.display_season, episode: entry.display_episode })}`
	);

	let dateOpen = $state(false);
	let busy = $state(false);

	const shortDate = (iso: string) =>
		new Intl.DateTimeFormat(appLocale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso));

	const same = (a: HistoryEntryView, b: HistoryEntryView) =>
		a.kind === b.kind && a.tmdb_id === b.tmdb_id && a.ref === b.ref && a.season === b.season && a.episode === b.episode && a.watched_at === b.watched_at;

	function dropEntry(): void {
		historyNow.entries = historyNow.entries.filter((e) => !same(e, entry));
	}

	// The old hidden time of the key, for the Undo of a write that hides.
	async function oldHidden(): Promise<string> {
		const state = await loadPlays(target);
		const row = state?.episodes.find((r) => (r.tmdb_season ?? r.season) === entry.season && (r.tmdb_episode ?? r.episode) === entry.episode);
		return row?.hidden_before || '1970-01-01T00:00:00Z';
	}

	function undoLabel(run: () => Promise<void> | void): { label: string; run: () => void } {
		return {
			label: t('mediafiles.history.undo'),
			run: () =>
				void (async () => {
					try {
						await run();
					} catch {
						toasts.push(t('mediafiles.history.failed'), 'fail');
					}
					onchanged();
				})()
		};
	}

	// Change date: an own play moves, a synced play gains an own play at the
	// chosen time and hides up to now, a merged entry does both.
	async function saveDate(iso: string): Promise<void> {
		if (busy) return;
		busy = true;
		try {
			const before = entry.watched_at;
			if (entry.own && entry.id !== undefined) {
				await updatePlayDate(entry.id, iso);
				if (entry.synced) await hidePlay(target, entry.season, entry.episode, new Date().toISOString());
				historyNow.entries = historyNow.entries.map((e) => (same(e, entry) ? { ...e, watched_at: iso } : e));
				toasts.push(t('mediafiles.history.dateChanged', { name: entry.name, date: shortDate(iso) }), 'ok', {
					action: undoLabel(async () => {
						await updatePlayDate(entry.id!, before);
						historyNow.entries = historyNow.entries.map((e) => (e.watched_at === iso && e.id === entry.id ? { ...e, watched_at: before } : e));
					})
				});
			} else {
				const hidden = await oldHidden();
				const result = await addPlay(target, entry.season, entry.episode, iso);
				await hidePlay(target, entry.season, entry.episode, new Date().toISOString());
				const id = result.ids?.[0];
				historyNow.entries = historyNow.entries.map((e) =>
					same(e, entry) ? { ...e, id, own: true, synced: false, watched_at: iso } : e
				);
				toasts.push(t('mediafiles.history.dateChanged', { name: entry.name, date: shortDate(iso) }), 'ok', {
					action: undoLabel(async () => {
						if (id !== undefined) await removePlay(id);
						await hidePlay(target, entry.season, entry.episode, hidden);
						historyNow.entries = historyNow.entries.map((e) => (e.id === id ? { ...e, id: undefined, own: false, synced: true, watched_at: before } : e));
					})
				});
			}
			onchanged();
		} catch {
			toasts.push(t('mediafiles.history.failed'), 'fail');
		} finally {
			busy = false;
		}
	}

	// Watched again only adds a play and keeps every earlier entry.
	async function rewatch(iso?: string): Promise<void> {
		if (busy) return;
		busy = true;
		try {
			const ids = await addRewatch(target, entry.season, entry.episode, iso);
			const id = ids?.[0];
			historyNow.entries = [
				{ ...entry, id, own: true, synced: false, source: 'own', rewatch: true, watched_at: iso ?? new Date().toISOString() },
				...historyNow.entries
			];
			toasts.push(t('mediafiles.history.rewatchAdded', { name: entry.name }), 'ok', {
				action: undoLabel(async () => {
					if (id !== undefined) await removePlay(id);
					historyNow.entries = historyNow.entries.filter((e) => e.id !== id);
				})
			});
			onchanged();
		} catch {
			toasts.push(t('mediafiles.history.failed'), 'fail');
		} finally {
			busy = false;
		}
	}

	// Remove takes the entry out; the Undo puts the play back with its date.
	async function remove(): Promise<void> {
		if (busy) return;
		busy = true;
		try {
			const hidden = entry.synced ? await oldHidden() : '';
			if (entry.own && entry.id !== undefined) await removePlay(entry.id);
			if (entry.synced) await hidePlay(target, entry.season, entry.episode, new Date().toISOString());
			dropEntry();
			const message = entry.synced
				? t('mediafiles.history.removedSynced', { name: entry.name, source: sourceName })
				: t('mediafiles.history.removedOwn', { name: entry.name });
			toasts.push(message, 'ok', {
				action: undoLabel(async () => {
					if (entry.own) {
						const result = await addPlay(target, entry.season, entry.episode, entry.watched_at, entry.import_run_id);
						historyNow.entries = [...historyNow.entries, { ...entry, id: result.ids?.[0] }];
					}
					if (entry.synced) await hidePlay(target, entry.season, entry.episode, hidden);
					if (!entry.own) historyNow.entries = [...historyNow.entries, entry];
				})
			});
			onchanged();
		} catch {
			toasts.push(t('mediafiles.history.failed'), 'fail');
		} finally {
			busy = false;
		}
	}

	const items = $derived<MenuItem[]>([
		{ label: t('mediafiles.history.changeDate'), icon: 'calendar', onselect: () => (dateOpen = true), testid: 'menu-change-date' },
		{ label: t('mediafiles.history.addRewatch'), icon: 'replay', onselect: () => void rewatch(), testid: 'menu-rewatch' },
		{
			label: t('mediafiles.history.remove'),
			icon: 'trash',
			destructive: true,
			sub: entry.synced ? t('mediafiles.history.staysIn', { source: sourceName }) : undefined,
			onselect: remove,
			testid: 'menu-remove'
		}
	]);
</script>

<span class="dots">
	<Menu label={t('mediafiles.history.entryActions', { name: entry.name })} {items} icon="more" variant="icon" bind:open portal width={264} />
</span>

<DateSheet
	bind:open={dateOpen}
	name={entry.name}
	{line}
	{poster}
	releaseDate={entry.release_date ?? null}
	value={entry.watched_at}
	keptDate={entry.watched_at}
	onpick={saveDate}
	onrewatch={(iso) => void rewatch(iso)}
/>

<style>
	.dots {
		flex: none;
		display: inline-flex;
	}
	/* The dots target is a full tap target, not the small default icon. */
	.dots :global(.trigger.icon) {
		width: var(--tap);
		height: var(--tap);
	}
</style>
