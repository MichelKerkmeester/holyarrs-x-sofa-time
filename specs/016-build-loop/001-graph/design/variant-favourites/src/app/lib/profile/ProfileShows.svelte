<script lang="ts">
	// The My TV shows section of /profile: the first 6 shows that are not dropped,
	// rows in one card on desktop, a scrolling row of cards on a phone.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import QuickAsk from '#lib/requests/QuickAsk.svelte';
	import { onMount } from 'svelte';
	import { loadMyShows, type MyShow } from './profile-shows.ts';
	import ProfileShowCard from './ProfileShowCard.svelte';

	let shows = $state<MyShow[] | null>(null);
	let failed = $state(false);
	let phone = $state(false);
	// One QuickAsk for the whole row, not one per card.
	let quickAsk: ReturnType<typeof QuickAsk> | undefined = $state();

	// Dropped shows leave the section and its count. The order of the answer stands.
	const listed = $derived((shows ?? []).filter((s) => s.group !== 'dropped'));
	const drawn = $derived(listed.slice(0, 6));
	const mayAct = $derived(session.can('manage_library') || session.can('ask'));
	// A manager adds, a member who may ask asks.
	const act = $derived<'add' | 'ask'>(session.can('manage_library') ? 'add' : 'ask');

	async function load() {
		failed = false;
		try {
			const r = await loadMyShows();
			shows = r.shows ?? [];
		} catch {
			failed = true;
		}
	}

	onMount(() => {
		void load();
		const mq = matchMedia('(max-width: 767px)');
		phone = mq.matches;
		const change = () => (phone = mq.matches);
		mq.addEventListener('change', change);
		return () => mq.removeEventListener('change', change);
	});
</script>

<QuickAsk bind:this={quickAsk} />

<!-- No watched show hides the section. With only dropped shows the heading stays with 0. -->
{#if shows === null && !failed}
	<section class="shows" aria-label={t('profile.shows.title')}>
		<h2>{t('profile.shows.title')}</h2>
		{#if phone}
			<div class="cards" aria-hidden="true">
				{#each Array(3) as _}<div class="sk-cell"><Skeleton shape="poster" /></div>{/each}
			</div>
		{:else}
			<div class="rows" aria-hidden="true">
				{#each Array(4) as _}<Skeleton shape="block" height="66px" />{/each}
			</div>
		{/if}
	</section>
{:else if failed}
	<section class="shows" aria-label={t('profile.shows.title')}>
		<h2>{t('profile.shows.title')}</h2>
		<LoadError hasData={false} onretry={load} />
	</section>
{:else if shows && shows.length > 0}
	<section class="shows" aria-label={t('profile.shows.title')}>
		<h2>
			{t('profile.shows.title')}
			<span class="count">{t('profile.shows.count', { count: listed.length })}</span>
			{#if listed.length > drawn.length}
				<a class="viewall" href={to('/profile/shows')}>{t('profile.myShows.viewAll')} ({listed.length})<Icon name="chevronRight" size={15} /><span class="sr-only"> {t('profile.shows.title')}</span></a>
			{/if}
		</h2>
		{#if drawn.length > 0}
			{#if phone}
				<div class="cards">
					{#each drawn as s (s.key)}
						<ProfileShowCard show={s} layout="card" quick={quickAsk} {act} {mayAct} />
					{/each}
				</div>
			{:else}
				<div class="rows">
					{#each drawn as s (s.key)}
						<ProfileShowCard show={s} layout="row" quick={quickAsk} {act} {mayAct} />
					{/each}
				</div>
			{/if}
		{/if}
	</section>
{/if}

<style>
	.shows { --show-cell: calc(150px * 0.78); display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	h2 { display: flex; align-items: center; gap: var(--s-2); font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.count { color: var(--text-muted); font: var(--t-callout); font-weight: 500; letter-spacing: normal; }
	/* The same look the shelves give their See all link. */
	.viewall { display: inline-flex; align-items: center; gap: 2px; min-height: 44px; margin-inline-start: auto; color: var(--accent-text); font: var(--t-callout); font-weight: 500; border-radius: var(--r-sm); }
	.viewall:hover { text-decoration: underline; text-underline-offset: 3px; }
	.rows { display: flex; flex-direction: column; gap: var(--s-1); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); padding: var(--s-2) 0; }
	/* The same full-bleed scroller the shelves use, so the rows line up with them.
	   The scroll padding keeps the snap from pulling the row sideways. */
	.cards { display: flex; gap: var(--shelf-gap); overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scroll-padding-inline: var(--gutter); scrollbar-width: none; margin-inline: calc(var(--gutter) * -1); padding: 6px var(--gutter) 14px; }
	.cards::-webkit-scrollbar { display: none; }
	.sk-cell { flex: none; width: var(--show-cell); scroll-snap-align: start; }
</style>
