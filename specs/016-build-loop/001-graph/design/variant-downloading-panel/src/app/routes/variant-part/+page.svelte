<script lang="ts">
	// The gallery of one variant of the downloading panel. ?v=A to ?v=E shows
	// one variant, ?v=now the present parts, with the same data. The box holds
	// the part as people meet it: the panel three times with different titles
	// and the pill once under a favourite card. Under those, inside the same
	// box so the pictures show them, the other states that matter, each with
	// a small label. The data comes from the same reads the real pages make,
	// answered by states.mjs.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import { DownloadingPanel } from '#lib/mediafiles/index.ts';
	import type { UpNextShow } from '#lib/mediafiles/watch-view.ts';
	import ProfileDownload from '#lib/profile/ProfileDownload.svelte';
	import A from '#lib/variants/downloading-panel/A.svelte';
	import B from '#lib/variants/downloading-panel/B.svelte';
	import C from '#lib/variants/downloading-panel/C.svelte';
	import D from '#lib/variants/downloading-panel/D.svelte';
	import E from '#lib/variants/downloading-panel/E.svelte';
	import type { DownloadRow } from '#lib/core/types.ts';
	import type { PanelShow } from '#lib/variants/downloading-panel/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'A');
	const Variant = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null);
	const now = $derived(v === 'now');

	let rows = $state<DownloadRow[]>([]);
	let shows = $state<PanelShow[]>([]);
	let fav = $state<{ kind: 'movie' | 'show'; tmdb_id: string; name?: string; year?: number; poster?: string } | null>(null);
	let ready = $state(false);

	onMount(async () => {
		try {
			const [d, u, f] = await Promise.all([
				api.get<{ downloads: DownloadRow[] }>('/downloads/view?limit=100&rest=0'),
				api.get<{ shows: PanelShow[] }>('/my/up-next'),
				api.get<{ favourites: { kind: 'movie' | 'show'; tmdb_id: string; name?: string; year?: number; poster?: string; on_server: boolean }[] }>('/my/favourites')
			]);
			rows = d.downloads ?? [];
			shows = u.shows ?? [];
			fav = (f.favourites ?? []).find((x) => !x.on_server) ?? null;
		} catch {
			// The gallery stays empty when a read fails. The pictures name it.
		}
		ready = true;
	});

	const of = (ids: number[]) => rows.filter((r) => ids.includes(r.title_id ?? -1));
	// The sheet the pill opens is the page's own. Here a click simply waits.
	const onopen = () => new Promise<void>((done) => setTimeout(done, 1500));
	const favName = $derived(fav?.name ?? '');
</script>

{#snippet panel(ids: number[])}
	{@const part = of(ids)}
	{#if now}
		<!-- The present panel reads only title_id and poster of each show. -->
		<DownloadingPanel rows={part} shows={shows as unknown as UpNextShow[]} />
	{:else if Variant}
		<Variant home="panel" rows={part} shows={shows} />
	{/if}
{/snippet}

{#snippet pill(busy = false)}
	{#if fav}
		<div class="fav">
			<div class="fav-card">
				<Poster src={fav.poster ?? null} name={favName} />
				<p class="fav-name">{favName}</p>
				{#if fav.year}<p class="fav-year">{fav.year}</p>{/if}
			</div>
			{#if now}
				<ProfileDownload kind={fav.kind} tmdbId={fav.tmdb_id} name={favName} year={fav.year} poster={fav.poster ?? null} quick={undefined} act="add" />
			{:else if Variant}
				<Variant home="pill" name={favName} act="add" {onopen} {busy} />
			{/if}
		</div>
	{/if}
{/snippet}

<svelte:head>
	<title>{t('variantpart.title')}</title>
</svelte:head>

<div class="page">
	<header class="head">
		<h1 class="title">{t('variantpart.title')}</h1>
		<p class="sub">{t('variantpart.subtitle')}</p>
	</header>

	{#if ready}
		<div class="box" data-part>
			{@render panel([101])}
			{@render panel([102, 103])}
			{@render panel([104])}
			{@render pill()}

			<section class="states" data-states aria-label={t('variantpart.states')}>
				<h2 class="states-title">{t('variantpart.states')}</h2>
				<div class="state">
					<p class="label">{t('variantpart.longName')}</p>
					{@render panel([105])}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.noPoster')}</p>
					{@render panel([106])}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.noEpisodes')}</p>
					{@render panel([107])}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.oneEpisode')}</p>
					{@render panel([108])}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.importing')}</p>
					{@render panel([109])}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.busy')}</p>
					{@render pill(true)}
				</div>
			</section>
		</div>
	{/if}
</div>

<style>
	/* The page padding sits around the box, as the brief asks. */
	.page { display: flex; flex-direction: column; gap: var(--s-5); padding: var(--s-4); }
	.head { display: flex; flex-direction: column; gap: var(--s-2); }
	.title { font: var(--t-title1); letter-spacing: var(--t-title1-track); }
	.sub { color: var(--text-muted); font: var(--t-callout); }
	/* The box is as wide as the part's place on the real page: the side column
	   on a wide screen, the full width under the list otherwise. */
	.box { display: flex; flex-direction: column; gap: var(--s-5); width: 100%; }
	.states { display: flex; flex-direction: column; gap: var(--s-5); }
	.states-title { font: var(--t-title3); letter-spacing: var(--t-title3-track, normal); }
	.state { display: flex; flex-direction: column; gap: var(--s-2); width: 100%; }
	.label { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; }
	.fav { display: flex; flex-direction: column; gap: var(--s-2); width: 140px; }
	.fav-card { display: flex; flex-direction: column; gap: var(--s-1); }
	.fav-name { font: var(--t-footnote); font-weight: 600; overflow-wrap: break-word; }
	.fav-year { color: var(--text-muted); font: var(--t-caption); font-weight: 500; }
	@media (min-width: 1024px) {
		.box, .state { width: 320px; }
	}
</style>
