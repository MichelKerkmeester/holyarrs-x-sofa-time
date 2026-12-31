<script lang="ts">
	// The My TV shows page: every show in groups, with filter chips and a sort menu.
	// The chips and the sort write the choice into the address, so a reload keeps it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import { onMount, tick } from 'svelte';
	import FilterChips from '#lib/ui/FilterChips.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import QuickAsk from '#lib/requests/QuickAsk.svelte';
	import { session } from '#lib/core/session.svelte.ts';
	import { loadMyShows, type MyShow } from './profile-shows.ts';
	import { countGroups, filterAndSort, readGroup, readSort, type ShowGroup, type ShowSort } from './profile-shows-view.ts';
	import ProfileShowCard from './ProfileShowCard.svelte';

	let shows = $state<MyShow[] | null>(null);
	let enabled = $state(true);
	let linked = $state(true);
	let failed = $state(false);
	let wide = $state(false);
	let quickAsk: ReturnType<typeof QuickAsk> | undefined = $state();

	const group = $derived(readGroup(page.url.searchParams.get('group')));
	const sort = $derived(readSort(page.url.searchParams.get('sort')));
	const counts = $derived(countGroups(shows ?? []));
	const mayAct = $derived(session.can('manage_library') || session.can('ask'));
	// A manager adds, a member who may ask asks.
	const act = $derived<'add' | 'ask'>(session.can('manage_library') ? 'add' : 'ask');

	async function load() {
		failed = false;
		try {
			const r = await loadMyShows();
			shows = r.shows ?? [];
			enabled = r.enabled;
			linked = r.linked;
		} catch {
			failed = true;
		}
	}

	onMount(() => {
		void load();
		const mq = matchMedia('(min-width: 1200px)');
		wide = mq.matches;
		const change = () => (wide = mq.matches);
		mq.addEventListener('change', change);
		return () => mq.removeEventListener('change', change);
	});

	function write(key: string, value: string | null) {
		const url = new URL(page.url);
		if (value === null) url.searchParams.delete(key);
		else url.searchParams.set(key, value);
		replaceState(url, {});
	}

	function choose(g: ShowGroup, focus = false) {
		write('group', g === 'all' ? null : g);
		// View all moves focus to the chip it chose.
		if (focus) void tick().then(() => document.querySelector<HTMLElement>(`[data-testid="chip-${g}"]`)?.focus());
	}

	function chooseSort(s: ShowSort) {
		write('sort', s === 'last' ? null : s);
	}

	// The dropped chip stands only when a dropped show exists.
	const chipOptions = $derived(
		([
			{ value: 'all', word: t('profile.myShows.all') },
			{ value: 'in_progress', word: t('profile.myShows.inProgress') },
			{ value: 'waiting', word: t('profile.myShows.waiting') },
			{ value: 'finished', word: t('profile.myShows.finished') },
			{ value: 'dropped', word: t('profile.myShows.dropped') }
		] as { value: ShowGroup; word: string }[])
			.filter((o) => o.value !== 'dropped' || counts.dropped > 0)
			.map((o) => ({ value: o.value, label: `${o.word} ${counts[o.value]}`, testid: `chip-${o.value}` }))
	);

	const sortLabel = $derived(sort === 'name' ? t('profile.myShows.sortName') : sort === 'left' ? t('profile.myShows.sortLeft') : t('profile.myShows.sortLast'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('profile.myShows.sortLast'), checked: sort === 'last', onselect: () => chooseSort('last') },
		{ label: t('profile.myShows.sortName'), checked: sort === 'name', onselect: () => chooseSort('name') },
		{ label: t('profile.myShows.sortLeft'), checked: sort === 'left', onselect: () => chooseSort('left') }
	]);

	const inProgress = $derived(filterAndSort(shows ?? [], 'in_progress', sort));
	const waiting = $derived(filterAndSort(shows ?? [], 'waiting', sort));
	const finished = $derived(filterAndSort(shows ?? [], 'finished', sort));
	const dropped = $derived(filterAndSort(shows ?? [], 'dropped', sort));
	const oneGroup = $derived(group === 'all' ? [] : filterAndSort(shows ?? [], group, sort));

	// Under All, Finished and Dropped draw at most 6 tiles and offer View all.
	const CUT = 6;
	// On a wide screen a short Waiting row shares one row of 6 columns with Finished.
	const shared = $derived(wide && group === 'all' && waiting.length >= 1 && waiting.length <= 4 && finished.length >= 1);
	const finDraw = $derived(shared ? finished.slice(0, Math.max(1, CUT - waiting.length)) : finished.slice(0, CUT));
	const dropDraw = $derived(dropped.slice(0, CUT));

	// The subtitle counts every show. The empty text follows the read: history off, no account linked, else none yet.
	const countWords = $derived(shows === null ? '' : shows.length === 1 ? t('profile.myShows.countOne') : t('profile.myShows.count', { count: shows.length }));
	const emptyText = $derived(!enabled ? t('profile.empty.offText') : !linked ? t('profile.empty.linkText') : t('profile.myShows.emptyText'));
</script>

{#snippet tiles(list: MyShow[])}
	<div class="grid">
		{#each list as s (s.key)}
			<ProfileShowCard show={s} layout="tile" quick={quickAsk} {act} {mayAct} />
		{/each}
	</div>
{/snippet}

{#snippet head(title: string, count: number, more: boolean, g: ShowGroup)}
	<h2>
		{title}
		<span class="count">{count}</span>
		{#if more}
			<button class="viewall" type="button" onclick={() => choose(g, true)}>{t('profile.myShows.viewAll')}<Icon name="chevronRight" size={15} /><span class="sr-only"> {title}</span></button>
		{/if}
	</h2>
{/snippet}

<QuickAsk bind:this={quickAsk} />

<div class="page">
	<PageHeader title={t('profile.myShows.title')} subtitle={shows === null || failed ? undefined : countWords}>
	{#snippet actions()}
		<!-- With no show there is nothing to sort, so the button stays out. -->
		{#if !shows || shows.length > 0}
			<Menu label={t('profile.myShows.sort')} items={sortItems} variant="button" text={sortLabel} width={200} />
		{/if}
	{/snippet}
</PageHeader>

	{#if shows === null && !failed}
		<div aria-hidden="true"><Skeleton shape="block" height="32px" /></div>
		<div class="grid" aria-hidden="true">
			{#each Array(12) as _}<Skeleton shape="poster" />{/each}
		</div>
	{:else if failed}
		<LoadError hasData={false} onretry={load} />
	{:else if shows && shows.length === 0}
		<EmptyState icon="tv" title={t('profile.myShows.empty')} text={emptyText} action={{ label: t('frame.nav.library'), href: to('/library') }} page />
	{:else if shows}
		<div class="chiprow">
			<FilterChips options={chipOptions} value={group} label={t('profile.myShows.title')} onchange={(g) => choose(g)} />
		</div>

		{#if group !== 'all'}
			{#if oneGroup.length === 0}
				<p class="none">{t('profile.myShows.emptyGroup')}</p>
			{:else}
				{@render tiles(oneGroup)}
			{/if}
		{:else}
			{#if inProgress.length > 0}
				<section class="grp">
					{@render head(t('profile.myShows.inProgress'), inProgress.length, false, 'in_progress')}
					{@render tiles(inProgress)}
				</section>
			{/if}
			{#if shared}
				<!-- Waiting spans its own columns, Finished the rest of the row. -->
				<div class="shared">
					<section class="grp" style="grid-column: span {waiting.length}">
						{@render head(t('profile.myShows.waitingTitle'), waiting.length, false, 'waiting')}
						<div class="grid" style="grid-template-columns: repeat({waiting.length}, 1fr)">
							{#each waiting as s (s.key)}
								<ProfileShowCard show={s} layout="tile" quick={quickAsk} {act} {mayAct} />
							{/each}
						</div>
					</section>
					<section class="grp" style="grid-column: span {CUT - waiting.length}">
						{@render head(t('profile.myShows.finished'), finished.length, finished.length > finDraw.length, 'finished')}
						<div class="grid" style="grid-template-columns: repeat({CUT - waiting.length}, 1fr)">
							{#each finDraw as s (s.key)}
								<ProfileShowCard show={s} layout="tile" quick={quickAsk} {act} {mayAct} />
							{/each}
						</div>
					</section>
				</div>
			{:else}
				{#if waiting.length > 0}
					<section class="grp">
						{@render head(t('profile.myShows.waitingTitle'), waiting.length, false, 'waiting')}
						{@render tiles(waiting)}
					</section>
				{/if}
				{#if finished.length > 0}
					<section class="grp">
						{@render head(t('profile.myShows.finished'), finished.length, finished.length > CUT, 'finished')}
						{@render tiles(finished.slice(0, CUT))}
					</section>
				{/if}
			{/if}
			{#if dropped.length > 0}
				<section class="grp">
					{@render head(t('profile.myShows.dropped'), dropped.length, dropped.length > CUT, 'dropped')}
					{@render tiles(dropDraw)}
				</section>
			{/if}
		{/if}
	{/if}
</div>

<style>
	.page { display: flex; flex-direction: column; gap: var(--s-4); }
	/* The sort button stays on the title line in every state. The header row ends
	   aligned, which would drop it to the subtitle whenever one stands. */
	.page :global(.ui-head .row) { align-items: flex-start; }
	.chiprow { min-width: 0; }
	/* The chips start at the left edge, so the sideways scroll starts at All. */
	.chiprow :global(.chips), .chiprow :global(.group) { justify-content: flex-start; }
	.grp { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	h2 { display: flex; align-items: center; gap: var(--s-2); font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.count { color: var(--text-muted); font: var(--t-callout); font-weight: 500; letter-spacing: normal; }
	/* The same look the shelves give their See all link. */
	.viewall { display: inline-flex; align-items: center; gap: 2px; min-height: 44px; margin-inline-start: auto; color: var(--accent-text); font: var(--t-callout); font-weight: 500; border-radius: var(--r-sm); }
	.viewall:hover { text-decoration: underline; text-underline-offset: 3px; }
	.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--s-4) var(--s-3); }
	.shared { display: grid; grid-template-columns: repeat(6, 1fr); gap: var(--s-4) var(--s-3); }
	.none { color: var(--text-muted); font: var(--t-body); }
	@media (min-width: 768px) {
		.grid { grid-template-columns: repeat(4, 1fr); }
	}
	@media (min-width: 1200px) {
		.grid { grid-template-columns: repeat(6, 1fr); }
	}
	/* On a phone the chips scroll sideways in their own row and the page does not. */
	@media (max-width: 767px) {
		.chiprow { overflow-x: auto; scrollbar-width: none; }
		.chiprow :global(.chips), .chiprow :global(.group) { flex-wrap: nowrap; }
	}
</style>
