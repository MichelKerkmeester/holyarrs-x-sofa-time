<script lang="ts">
	// The Up next page: every show with its next episode, sorted and split into
	// the two dated groups, with the Dropped section at the end. The cards carry
	// the dots menu with Drop show. The filter, the search field and the days
	// control of the groups phase stay out of this mockup to keep it small.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { api, message } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { searchBody } from '#lib/discover/index.ts';
	import VariantA from '#lib/variants/dropped-shows/A.svelte';
	import VariantB from '#lib/variants/dropped-shows/B.svelte';
	import VariantC from '#lib/variants/dropped-shows/C.svelte';
	import VariantD from '#lib/variants/dropped-shows/D.svelte';
	import VariantE from '#lib/variants/dropped-shows/E.svelte';
	import {
		DroppedShows,
		DropMenu,
		PosterCell,
		bringBack,
		dropTitle,
		loadDropped,
		saveWatchSort,
		sortShows,
		splitWatch,
		startSort,
		watchCode,
		type DroppedTitle,
		type DropTarget,
		type UpNextAnswer,
		type UpNextShow,
		type WatchSort
	} from '#lib/mediafiles/index.ts';

	let answer = $state<UpNextAnswer | null>(null);
	let rows = $state<UpNextShow[]>([]);
	let failed = $state(false);
	let loading = $state(true);
	let sort = $state<WatchSort>('last');
	let wide = $state(true);
	let dropping = $state<ReadonlySet<number>>(new Set());
	// Item ids whose Download press queued a search; their buttons read Searching until the next read.
	let pressed = $state<ReadonlySet<number>>(new Set());
	const canDownload = $derived(session.can('manage_library') && !session.kid);
	// The Dropped section: closed unless the address asks for it, read on first open.
	let droppedOpen = $state(false);
	let droppedTitles = $state<DroppedTitle[]>([]);
	let droppedLoading = $state(false);
	let droppedFailed = $state(false);
	let droppedLoaded = $state(false);

	const sortWord = $derived(sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => pickSort('last') },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => pickSort('name') }
	]);
	const split = $derived(splitWatch(rows, answer?.days ?? 30));
	const droppedCount = $derived(answer?.dropped ?? 0);
	// A design variant of the dropped state, chosen by ?variant=A to E. Empty
	// means the present components.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const Part = $derived(
		variant === 'A' ? VariantA : variant === 'B' ? VariantB : variant === 'C' ? VariantC : variant === 'D' ? VariantD : variant === 'E' ? VariantE : null
	);

	function pickSort(base: 'last' | 'name') {
		const round: WatchSort = base === 'last' ? 'last-asc' : 'name-desc';
		const next: WatchSort = sort === base ? round : base;
		sort = next;
		rows = sortShows(rows, next);
		saveWatchSort(next);
	}

	function applyFresh(a: UpNextAnswer) {
		answer = a;
		rows = sortShows(a.shows.map((s) => ({ ...s, pending: false })), sort);
		// The new states replace the Searching words of earlier presses.
		pressed = new Set();
	}

	async function read(): Promise<UpNextAnswer | null> {
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			applyFresh(a);
			// A folded variant still shows the dropped posters, so the list is
			// read whenever the count is above zero, not only on first open.
			if ((a.dropped ?? 0) > 0 && !droppedLoaded && !droppedLoading) void readDropped();
			failed = false;
			return a;
		} catch {
			failed = true;
			return null;
		} finally {
			loading = false;
		}
	}

	async function readDropped() {
		droppedLoading = true;
		droppedFailed = false;
		try {
			droppedTitles = await loadDropped();
			droppedLoaded = true;
		} catch {
			droppedFailed = true;
		} finally {
			droppedLoading = false;
		}
	}

	function toggleDropped() {
		droppedOpen = !droppedOpen;
		if (droppedOpen && !droppedLoaded) void readDropped();
	}

	onMount(() => {
		setTopCrumbs({ label: t('watch.title'), href: to('/watch') }, t('watch.upNext'));
		sort = startSort(page.url.searchParams.get('sort'));
		const mq = window.matchMedia('(min-width: 768px)');
		wide = mq.matches;
		const onWidth = () => (wide = mq.matches);
		mq.addEventListener('change', onWidth);
		if (page.url.searchParams.get('dropped') === '1') {
			droppedOpen = true;
			void readDropped();
		}
		void read();
		return () => mq.removeEventListener('change', onWidth);
	});

	function without(set: ReadonlySet<number>, id: number): ReadonlySet<number> {
		const next = new Set(set);
		next.delete(id);
		return next;
	}

	// The drop from a card menu: the card leaves at once, the toast offers Undo,
	// and a failed save puts the card back at its old place.
	async function runDrop(show: UpNextShow) {
		if (dropping.has(show.title_id)) return;
		const index = rows.findIndex((r) => r.title_id === show.title_id);
		if (index < 0) return;
		const target: DropTarget = { kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref };
		rows = rows.filter((r) => r.title_id !== show.title_id);
		dropping = new Set(dropping).add(show.title_id);
		await tick();
		const names = document.querySelectorAll<HTMLAnchorElement>('[data-testid="poster-cell"] .name');
		(names[index] ?? names[index - 1])?.focus();
		try {
			await dropTitle(target);
		} catch {
			rows = [...rows.slice(0, index), show, ...rows.slice(index)];
			dropping = without(dropping, show.title_id);
			toasts.push(t('watch.drop.failed', { name: show.name }), 'fail');
			return;
		}
		dropping = without(dropping, show.title_id);
		await read();
		toasts.push(t('watch.drop.done', { name: show.name }), 'ok', {
			action: { label: t('watch.tick.undo'), run: () => void runUndoDrop(show, target) }
		});
	}

	async function runUndoDrop(show: UpNextShow, target: DropTarget) {
		try {
			await bringBack(target);
		} catch {
			toasts.push(t('watch.dropped.backFailed', { name: show.name }), 'fail');
			return;
		}
		await read();
	}

	async function download(show: UpNextShow) {
		const code = watchCode(show);
		try {
			const r = await api.post<{ job_ids?: number[]; imports_again?: number }>(`/titles/${show.title_id}/search`, searchBody({ kind: 'episode', item_id: show.next.item_id }));
			if (!r?.job_ids?.length && !r?.imports_again) {
				toasts.push(t('watch.download.none', { name: show.name }), 'warn');
				return;
			}
			toasts.push(t('watch.download.started', { name: show.name, code }), 'info');
			pressed = new Set(pressed).add(show.next.item_id);
		} catch (e) {
			toasts.push(t('watch.download.failed', { name: show.name, code }), 'fail', { body: message(e) });
		}
	}

	// Bring back from the Dropped section: the row leaves at once, Up next is
	// read again and the toast offers Undo, which sends the old drop time back.
	async function runBack(title: DroppedTitle) {
		const index = droppedTitles.findIndex((d) => d.tmdb_id === title.tmdb_id && d.ref === title.ref);
		droppedTitles = droppedTitles.filter((d) => d !== title);
		try {
			await bringBack({ kind: title.kind, tmdb_id: title.tmdb_id, ref: title.ref });
		} catch {
			droppedTitles = [...droppedTitles.slice(0, index), title, ...droppedTitles.slice(index)];
			toasts.push(t('watch.dropped.backFailed', { name: title.name }), 'fail');
			return;
		}
		await read();
		toasts.push(t('watch.dropped.backDone', { name: title.name }), 'ok', {
			action: { label: t('watch.tick.undo'), run: () => void runUndoBack(title) }
		});
	}

	async function runUndoBack(title: DroppedTitle) {
		try {
			await dropTitle({ kind: title.kind, tmdb_id: title.tmdb_id, ref: title.ref }, { dropped_at: title.dropped_at, import_run_id: title.import_run_id });
		} catch {
			toasts.push(t('watch.dropped.undoFailed', { name: title.name }), 'fail');
			return;
		}
		await read();
		droppedLoaded = false;
		await readDropped();
	}
</script>

{#snippet dropSnippet(show: UpNextShow)}
	{#if Part}
		<Part home="drop" name={show.name} poster={show.poster} dropping={dropping.has(show.title_id)} ondrop={() => runDrop(show)} />
	{:else}
		<DropMenu name={show.name} busy={dropping.has(show.title_id)} ondrop={() => runDrop(show)} />
	{/if}
{/snippet}

<PageHeader title={t('watch.upNext')} subtitle={answer ? tn('watch.shows', rows.length) : undefined}>
	{#snippet actions()}
		{#if !wide}
			<IconButton icon="back" label={t('frame.top.back')} variant="tinted" onclick={() => history.length > 1 ? history.back() : (location.href = to('/watch'))} />
		{/if}
		<Menu label={`${t('watch.sortLabel')}: ${sortWord}`} variant="button" width={200} align="end" items={sortItems}>
			{#snippet trigger()}
				<span>{sortWord}</span>
				<Icon name="chevronDown" size={14} />
			{/snippet}
		</Menu>
	{/snippet}
</PageHeader>

{#if loading}
	<div class="grid" aria-hidden="true">
		{#each Array.from({ length: 8 }) as _, i (i)}
			<div class="sk-cell"><Skeleton shape="poster" /><Skeleton lines={2} /></div>
		{/each}
	</div>
{:else if failed && !answer}
	<LoadError hasData={false} message={t('watch.loadError')} onretry={() => void read()} busy={loading} />
{:else if answer}
	{#if failed}
		<LoadError hasData message={t('watch.loadError')} onretry={() => void read()} />
	{/if}
	{#if rows.length > 0}
		{#if wide}
			{#if split.recent.length > 0}
				<section class="group" data-testid="watch-group-recent">
					<h2 class="group-head">{t('watch.groups.recent')}<span class="n">{tn('watch.shows', split.recent.length)}</span></h2>
					<div class="grid">
						{#each split.recent as show (show.title_id)}
							<PosterCell {show} {canDownload} ondownload={download} ondrop={runDrop} dropping={dropping.has(show.title_id)} drop={dropSnippet} />
						{/each}
					</div>
				</section>
			{/if}
			{#if split.away.length > 0}
				<section class="group" data-testid="watch-group-away">
					<h2 class="group-head">{t('watch.groups.away')}<span class="n">{tn('watch.shows', split.away.length)}</span></h2>
					<div class="grid">
						{#each split.away as show (show.title_id)}
							<PosterCell {show} {canDownload} ondownload={download} ondrop={runDrop} dropping={dropping.has(show.title_id)} drop={dropSnippet} />
						{/each}
					</div>
				</section>
			{/if}
		{:else}
			<div class="grid">
				{#each rows as show (show.title_id)}
					<PosterCell {show} {canDownload} ondownload={download} ondrop={runDrop} dropping={dropping.has(show.title_id)} drop={dropSnippet} />
				{/each}
			</div>
		{/if}
	{:else if !answer.enabled}
		<EmptyState icon="watch" title={t('watch.watchHistoryOffTitle')} text={t('watch.watchHistoryOffText')} />
	{:else if !answer.linked}
		<EmptyState icon="watch" title={t('watch.notLinkedTitle')} text={t('watch.notLinkedText')} />
	{:else}
		<EmptyState icon="watch" title={t('watch.emptyTitle')} text={t('watch.emptyText')} />
	{/if}
	{#if Part}
		<Part
			home="section"
			count={droppedCount}
			open={droppedOpen}
			titles={droppedTitles}
			loading={droppedLoading}
			failed={droppedFailed}
			ontoggle={toggleDropped}
			onretry={() => void readDropped()}
			onback={(title) => void runBack(title)}
		/>
	{:else}
		<DroppedShows
			count={droppedCount}
			open={droppedOpen}
			titles={droppedTitles}
			loading={droppedLoading}
			failed={droppedFailed}
			ontoggle={toggleDropped}
			onretry={() => void readDropped()}
			onback={(title) => void runBack(title)}
		/>
	{/if}
{/if}

<style>
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 18px 16px; }
	.group { margin-top: 22px; }
	.group-head { display: flex; align-items: baseline; font: var(--t-title3); letter-spacing: var(--t-title3-track, normal); margin-bottom: 12px; }
	.n { margin-inline-start: 10px; color: var(--text-muted); font: var(--t-body); font-weight: 400; }
	.sk-cell { display: flex; flex-direction: column; gap: 8px; }
	@media (max-width: 767px) {
		.grid { grid-template-columns: repeat(3, 1fr); gap: 14px 10px; }
	}
</style>
