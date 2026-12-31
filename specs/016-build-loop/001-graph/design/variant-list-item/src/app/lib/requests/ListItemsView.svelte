<script lang="ts">
	// The body of a list page: the hero, the rows in their groups, the owner menu and the
	// tick wiring. A tick saves a play and moves the row to the Watched group; a pressed tick
	// asks first. Both toasts offer one Undo. A row also shows where its title is, or the one
	// press that sends it, and the menu offers the one press for every missing movie.
	import { type Component } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { ask } from '#lib/ui/ask.svelte.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import ListHero from './ListHero.svelte';
	import ListRow from './ListRow.svelte';
	import ListMenu from './ListMenu.svelte';
	import ListDownload from './ListDownload.svelte';
	import ShareSheet from './ShareSheet.svelte';
	import CoverSheet from './CoverSheet.svelte';
	import WatchlistSuggestions from './WatchlistSuggestions.svelte';
	import A from '#lib/variants/list-item/A.svelte';
	import B from '#lib/variants/list-item/B.svelte';
	import C from '#lib/variants/list-item/C.svelte';
	import D from '#lib/variants/list-item/D.svelte';
	import E from '#lib/variants/list-item/E.svelte';
	import type { ListItemProps } from '#lib/variants/list-item/types.ts';
	import { actionFor, bulkPlan, fetchPeople, splitItems, stateWord, watchlistSuggestions, type ListAnswer, type ListItem, type ListPeople } from './personal-lists.ts';

	let { list, watchlist = null }: { list: ListAnswer; watchlist?: ListAnswer | null } = $props();

	// The variant switch: ?variant=A to E puts that form in the place of the list row.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const isNow = $derived(variant === '');
	const RowVariant = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null) as Component<ListItemProps> | null;

	// The rows are held here so a tick shows at once; the page reloads the list when it is left and opened again.
	let items = $state<ListItem[]>(list.items.map((i) => ({ ...i })));
	let order = $state<'not_watched' | 'list'>('not_watched');
	let busyId = $state<number | null>(null);
	let justId = $state<number | null>(null);
	let menuOpen = $state(false);
	let shareOpen = $state(false);
	let coverOpen = $state(false);
	let download: ReturnType<typeof ListDownload> | undefined = $state();
	let people = $state<ListPeople>({ people: [], kids: [] });
	// What the sheets changed here shows at once; the page reloads when it is opened again.
	let sharedNow = $state(list.shared);
	let coverNow = $state(list.cover_backdrop);

	const kid = $derived(session.kid);
	const canManage = $derived(session.can('manage_library'));
	const canAsk = $derived(session.can('ask'));
	const watched = $derived(items.filter((i) => i.watched).length);
	const total = $derived(items.length);
	const groups = $derived(splitItems(items, order));
	const addHref = $derived(to(`/lists/${list.id}/add`));
	const shown = $derived<ListAnswer>({ ...list, shared: sharedNow, cover_backdrop: coverNow });
	// The one press takes every missing movie, watched ones included; the menu counts them.
	const missing = $derived(bulkPlan(items));
	// An empty list offers the first titles of the own Watchlist that are not on it yet.
	const suggestions = $derived(total === 0 ? watchlistSuggestions(watchlist, list.id, items) : []);

	// A row press marks the row sent in place in this mockup; the real build opens the one-tap sheet.
	function onsent(item: ListItem, word: 'search' | 'request') {
		patch(item.id, { sent: word });
	}

	async function openShare() {
		try {
			people = await fetchPeople();
		} catch {
			people = { people: [], kids: [] };
		}
		shareOpen = true;
	}

	function patch(id: number, change: Partial<ListItem>) {
		items = items.map((i) => (i.id === id ? { ...i, ...change } : i));
	}

	async function ontick(item: ListItem) {
		if (busyId !== null) return;
		if (item.watched) {
			// A pressed tick asks first; the answer removes the marks and one Undo brings them back with their dates.
			const said = await ask(`${t('requests.personalLists.untickQuestion', { name: item.name })}\n${t('requests.personalLists.untickBody')}`, {
				yes: t('requests.personalLists.untick'),
				no: t('requests.personalLists.keepWatched')
			});
			if (!said) return;
			busyId = item.id;
			try {
				await api.put('/my/unwatched', { kind: item.kind, tmdb_id: item.tmdb_id, ref: item.ref, season: 0, episode: 0, hidden_before: '1970-01-01T00:00:00Z' });
				const before = { watched: item.watched, last_watched_at: item.last_watched_at, seen_episodes: item.seen_episodes };
				patch(item.id, { watched: false, last_watched_at: undefined });
				toasts.push(t('requests.personalLists.unticked', { name: item.name }), 'ok', {
					action: {
						label: t('requests.personalLists.undo'),
						run: () => {
							patch(item.id, before);
							void api.post('/my/plays', { kind: item.kind, tmdb_id: item.tmdb_id, ref: item.ref, episodes: [] }).catch(() => {});
						}
					}
				});
			} catch {
				toasts.push(t('requests.personalLists.tickFailed'), 'fail');
			} finally {
				busyId = null;
			}
			return;
		}
		busyId = item.id;
		try {
			// The real build sends the aired episodes through the shared marking helpers; the mockup answers this one call.
			const saved = await api.post<{ ids: number[] }>('/my/plays', { kind: item.kind, tmdb_id: item.tmdb_id, ref: item.ref, episodes: [] });
			const before = { watched: item.watched, last_watched_at: item.last_watched_at, seen_episodes: item.seen_episodes };
			patch(item.id, { watched: true, last_watched_at: new Date().toISOString(), seen_episodes: item.kind === 'show' ? item.aired_episodes : item.seen_episodes });
			justId = item.id;
			const phone = window.innerWidth < 768;
			const word =
				list.kind === 'watchlist' || phone
					? t('requests.personalLists.tickedShort', { name: item.name })
					: t('requests.personalLists.tickedCount', { name: item.name, done: watched, total });
			toasts.push(word, 'ok', {
				action: {
					label: t('requests.personalLists.undo'),
					run: () => {
						patch(item.id, before);
						for (const id of saved.ids ?? []) void api.del(`/my/plays/${id}`).catch(() => {});
					}
				}
			});
		} catch {
			// A failed write leaves the tick as it was and says so.
			toasts.push(t('requests.personalLists.tickFailed'), 'fail');
		} finally {
			busyId = null;
		}
	}
</script>

<ListHero list={shown} {watched} {total} {order} onorder={(o) => (order = o)} onmenu={() => (menuOpen = true)} />

{#if list.history_off}
	<p class="note">{t('requests.personalLists.historyOff')}</p>
{/if}

{#if total === 0}
	<EmptyState
		icon="list"
		title={t('requests.personalLists.emptyTitle')}
		text={t('requests.personalLists.emptyBody')}
		action={{ label: t('requests.personalLists.addTitlesButton'), href: addHref }}
	/>
		<WatchlistSuggestions title={t('requests.personalLists.startWatchlist')} {list} items={suggestions} />
	{:else}
	<div class="rows" class:tiles={variant === 'E'}>
		{#each groups.open as item (item.id)}
			{#if isNow}
				<ListRow {item} {kid} busy={busyId === item.id} justTicked={justId === item.id} word={stateWord(item, t)} action={actionFor(item, canManage, canAsk)} ontick={ontick} onaction={(i) => download?.one(i)} />
			{:else if RowVariant}
				<RowVariant {item} {kid} busy={busyId === item.id} justTicked={justId === item.id} word={stateWord(item, t)} action={actionFor(item, canManage, canAsk)} ontick={ontick} onaction={(i) => download?.one(i)} />
			{/if}
		{/each}
	</div>
	{#if groups.watched.length > 0}
		<h2 class="group">{t('requests.personalLists.watchedGroup', { n: groups.watched.length })}</h2>
		<div class="rows" class:tiles={variant === 'E'}>
			{#each groups.watched as item (item.id)}
				{#if isNow}
					<ListRow {item} {kid} busy={busyId === item.id} justTicked={justId === item.id} word={stateWord(item, t)} action={actionFor(item, canManage, canAsk)} ontick={ontick} onaction={(i) => download?.one(i)} />
				{:else if RowVariant}
					<RowVariant {item} {kid} busy={busyId === item.id} justTicked={justId === item.id} word={stateWord(item, t)} action={actionFor(item, canManage, canAsk)} ontick={ontick} onaction={(i) => download?.one(i)} />
				{/if}
			{/each}
		</div>
	{/if}
	<a class="add-row" href={addHref}>
		<span class="plus" aria-hidden="true"><Icon name="plus" size={18} /></span>
		<span>{t('requests.personalLists.addTitles')}</span>
	</a>
{/if}

<ListMenu bind:open={menuOpen} list={shown} missingCount={missing.send.length} onmissing={() => download?.all(list.name, items)} onshare={openShare} oncover={() => (coverOpen = true)} />
<ListDownload bind:this={download} {onsent} />
<ShareSheet bind:open={shareOpen} list={shown} people={people.people} kids={people.kids} onsaved={(s) => (sharedNow = s)} />
<CoverSheet bind:open={coverOpen} list={shown} onsaved={(item) => (coverNow = item.backdrop ?? coverNow)} />

<style>
	.note {
		margin: var(--s-3) 0 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-3);
	}
	/* The poster tile form sets its titles side by side. */
	.rows.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: var(--s-5) var(--s-3);
	}
	.group {
		margin: var(--s-5) 0 0;
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.add-row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		margin-top: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border: 1px dashed var(--line-strong);
		border-radius: var(--r-card);
		color: var(--text-muted);
		font: var(--t-subhead);
		text-decoration: none;
	}
	.add-row:hover {
		color: var(--text);
		border-color: var(--text-muted);
	}
	.plus {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: var(--r-sm);
		background: var(--surface-2);
	}
</style>
