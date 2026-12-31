<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { views } from '#lib/core/views.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import FeaturedList from '#lib/requests/FeaturedList.svelte';
	import ListCard from '#lib/requests/ListCard.svelte';
	import ListSection from '#lib/requests/ListSection.svelte';
	import NewListSheet from '#lib/requests/NewListSheet.svelte';
	import WatchlistShelves from '#lib/requests/WatchlistShelves.svelte';
	import { all, walk } from '#lib/requests/ListDownload.svelte';
	import A from '#lib/variants/list-card/A.svelte';
	import B from '#lib/variants/list-card/B.svelte';
	import C from '#lib/variants/list-card/C.svelte';
	import D from '#lib/variants/list-card/D.svelte';
	import E from '#lib/variants/list-card/E.svelte';
	import type { ListCardProps } from '#lib/variants/list-card/types.ts';
	import {
		coverTiles,
		createDisplayResolver,
		featuredList,
		fetchList,
		fetchLists,
		listCountText,
		ownWatchlist,
		sideCards,
		type ListDetail,
		type PersonalList
	} from '#lib/requests/personal-lists.ts';

	type View = 'rows' | 'covers';

	// The variant switch: ?variant=A to E puts that form in the place of the list card.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const isNow = $derived(variant === '');
	const Variant = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null) as Component<ListCardProps> | null;
	// Posters of the first titles per side list, for the stack and collage forms.
	let sidePosters = $state<Map<number, string[]>>(new Map());

	let mounted = $state(false);
	let phone = $state(false);
	let view = $state<View>('rows');
	let lists = $state<PersonalList[] | null>(null);
	let listsFailed = $state(false);
	let watch = $state<ListDetail | null>(null);
	let watchFailed = $state(false);
	let watchPending = $state(false);
	let feat = $state<ListDetail | null>(null);
	let featFailed = $state(false);
	let featPending = $state(false);
	let watchOpen = $state(true);
	let personalOpen = $state(true);
	let newOpen = $state(false);
	const resolver = createDisplayResolver();

	const kid = $derived(!!session.s.maxRating);
	const canManage = $derived(session.can('manage_library'));
	const canAsk = $derived(session.can('ask'));

	const own = $derived(lists ? ownWatchlist(lists) : null);
	const featured = $derived(lists ? featuredList(lists) : null);
	const sides = $derived(lists ? sideCards(lists, featured) : []);
	const tiles = $derived(lists ? coverTiles(lists) : []);
	// "{n} lists" counts every card of the section.
	const cardCount = $derived(sides.length + (featured ? 1 : 0));

	onMount(() => {
		mounted = true;
		const mq = matchMedia('(max-width: 767px)');
		phone = mq.matches;
		const changed = () => (phone = mq.matches);
		mq.addEventListener('change', changed);
		view = views.get('lists.view') === 'covers' ? 'covers' : 'rows';
		void load();
		return () => mq.removeEventListener('change', changed);
	});

	async function load() {
		listsFailed = false;
		let ls: PersonalList[];
		try {
			ls = await fetchLists();
		} catch {
			listsFailed = true;
			return;
		}
		// The cards draw with their covers ready; the two detail reads follow on their own.
		await resolver.resolveCovers(ls);
		const wl = ownWatchlist(ls);
		const fl = featuredList(ls);
		// Resolve the first posters of each side list for the stack and collage forms,
		// before the page draws, so the picture never catches a half-filled card.
		if (!isNow) {
			const sc = sideCards(ls, fl);
			for (const l of sc) {
				try {
					const d = await fetchList(l.id);
					await resolver.resolve(d.items.slice(0, 4));
					sidePosters.set(l.id, d.items.slice(0, 4).map((it) => resolver.get(it)?.poster ?? '').filter(Boolean));
				} catch {}
			}
			sidePosters = new Map(sidePosters);
		}
		lists = ls;
		if (wl) void readWatch(wl.id);
		if (fl) void readFeatured(fl.id);
	}

	async function readWatch(id: number) {
		watchPending = true;
		watchFailed = false;
		try {
			const d = await fetchList(id);
			await resolver.resolve(d.items);
			watch = d;
		} catch {
			watchFailed = true;
		} finally {
			watchPending = false;
		}
	}

	async function readFeatured(id: number) {
		featPending = true;
		featFailed = false;
		try {
			const d = await fetchList(id);
			await resolver.resolve(d.items);
			feat = d;
		} catch {
			featFailed = true;
		} finally {
			featPending = false;
		}
	}

	function pickView(v: View) {
		view = v;
		views.set('lists.view', v);
	}
</script>

<svelte:head><title>{t('requests.personalLists.title')} · HolyArrs</title></svelte:head>

{#if mounted}
	<div class="page">
		<PageHeader title={t('requests.personalLists.title')}>
			{#snippet actions()}
				{#if phone}
					<IconButton
						icon={view === 'rows' ? 'grid' : 'list'}
						label={view === 'rows' ? t('requests.personalLists.covers') : t('requests.personalLists.rows')}
						variant="tinted"
						size="lg"
						tooltip={false}
						onclick={() => pickView(view === 'rows' ? 'covers' : 'rows')}
					/>
					<IconButton icon="plus" label={t('requests.personalLists.newList')} variant="tinted" size="lg" tooltip={false} onclick={() => (newOpen = true)} />
				{:else}
					<SegmentedControl
						label={t('requests.personalLists.title')}
						options={[
							{ value: 'rows', label: t('requests.personalLists.rows'), icon: 'list' },
							{ value: 'covers', label: t('requests.personalLists.covers'), icon: 'grid' }
						]}
						value={view}
						onchange={(v) => pickView(v as View)}
					/>
					<Button variant="secondary" icon="plus" onclick={() => (newOpen = true)}>{t('requests.personalLists.newList')}</Button>
				{/if}
			{/snippet}
		</PageHeader>

		{#if listsFailed}
			<LoadError hasData={false} message={t('requests.personalLists.loadFailed')} onretry={() => void load()} />
		{:else if !lists}
			<div class="sk-lines" aria-hidden="true"><Skeleton shape="line" lines={3} /></div>
		{:else}
			<ListSection title={t('requests.personalLists.watchlist')} foldable={phone} bind:open={watchOpen}>
				{#if watch?.list.history_off}
					<p class="note" role="status"><Icon name="info" size={16} />{t('requests.personalLists.historyOff')}</p>
				{/if}
				{#if watchFailed}
					<LoadError hasData={!!watch} message={t('requests.personalLists.watchlistFailed')} onretry={() => own && void readWatch(own.id)} />
				{:else if watchPending || !watch}
					<div class="sk-shelf" aria-hidden="true">
						<Skeleton shape="line" width="45%" />
						<div class="sk-row">{#each Array(6) as i}<div class="sk-cell"><Skeleton shape="poster" /></div>{/each}</div>
					</div>
				{:else if !watch.items.length}
					<EmptyState icon="wish" title={t('requests.personalLists.watchlistEmpty')} compact />
				{:else}
					<WatchlistShelves
						list={watch.list}
						items={watch.items.filter((it) => !it.watched)}
						{resolver}
						{view}
						{phone}
						{kid}
						ondownload={(kind, items) => (kind === 'show' ? walk(items) : all(t('requests.personalLists.watchlist'), items))}
					/>
				{/if}
			</ListSection>

			<div id="personal">
				<ListSection title={t('requests.personalLists.sectionPersonal')} count={listCountText(cardCount)} foldable={phone} bind:open={personalOpen}>
					{#if !featured && !sides.length}
						<EmptyState
							icon="list"
							title={t('requests.personalLists.emptyTitle')}
							text={t('requests.personalLists.emptyText')}
							action={{ label: t('requests.personalLists.newList'), icon: 'plus', onclick: () => (newOpen = true) }}
							compact
						/>
					{:else if view === 'rows'}
						<div class="personal">
							{#if featured}
								<div class="feat">
									{#if featFailed}
										<LoadError hasData={!!feat} message={t('requests.personalLists.loadFailed')} onretry={() => featured && void readFeatured(featured.id)} />
									{:else if featPending || !feat}
										<div class="sk-feat" aria-hidden="true"><Skeleton shape="block" /><div class="sk-row">{#each Array(5) as i}<div class="sk-cell"><Skeleton shape="poster" /></div>{/each}</div></div>
									{:else}
										<FeaturedList list={featured} items={feat.items} {resolver} {kid} canSend={canManage || canAsk} ondownload={(it) => all(featured!.name, [it])} />
									{/if}
								</div>
							{/if}
							<div class="sides">
								{#each sides as l (l.id)}
									{#if isNow}
										<ListCard list={l} display={resolver.cover(l)} view="rows" />
									{:else if Variant}
										<Variant list={l} display={resolver.cover(l)} posters={sidePosters.get(l.id) ?? []} />
									{/if}
								{/each}
							</div>
						</div>
					{:else}
						<div class="tiles">
							{#each tiles as l (l.id)}
								{#if isNow}
									<ListCard list={l} display={resolver.cover(l)} view="covers" />
								{:else if Variant}
									<Variant list={l} display={resolver.cover(l)} posters={sidePosters.get(l.id) ?? []} />
								{/if}
							{/each}
						</div>
					{/if}
				</ListSection>
			</div>
		{/if}
	</div>
	<NewListSheet bind:open={newOpen} />
{/if}

<style>
	.page {
		container: lists / inline-size;
		display: flex;
		flex-direction: column;
		gap: 28px;
		min-width: 0;
		padding: 0 var(--gutter) var(--s-6);
		--wl-item: calc((100cqi - 4 * var(--shelf-gap)) / 5);
	}
	/* The shell already pads main on phone, gutter and tab bar included. */
	@media (max-width: 767px) {
		.page { padding: 0 0 var(--s-4); gap: 20px; --wl-item: calc((100cqi - var(--shelf-gap)) / 2.4 / 0.78); }
	}
	.note { display: flex; align-items: flex-start; gap: 8px; margin: 0 0 12px; color: var(--text-muted); font: var(--t-callout); }
	.note :global(.icon) { flex: none; margin-top: 2px; }
	.personal { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: var(--shelf-gap); align-items: start; min-width: 0; }
	.feat { min-width: 0; }
	.sides { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
	.tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--shelf-gap); min-width: 0; }
	@media (max-width: 1119px) {
		.tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	.sk-lines { padding: 24px 0; }
	.sk-shelf { display: flex; flex-direction: column; gap: 14px; }
	.sk-row { display: grid; grid-auto-flow: column; grid-auto-columns: var(--wl-item); gap: var(--shelf-gap); overflow: hidden; }
	.sk-cell { min-width: 0; }
	.sk-feat { display: flex; flex-direction: column; gap: 14px; padding: 16px; border: 1px solid var(--line); border-radius: var(--r-card); }
	@media (max-width: 767px) {
		.personal { grid-template-columns: minmax(0, 1fr); }
		.tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
</style>
