<script lang="ts" module>
	// The first actions the part page draws, each the real control of the title
	// page with a made-up record, so every state shows real words.
	export type MainKind =
		| 'show-download'
		| 'show-download-long'
		| 'show-download-plain'
		| 'movie-download'
		| 'movie-when-released'
		| 'movie-on-server'
		| 'movie-downloading'
		| 'movie-failed';
</script>

<script lang="ts">
	// One meeting of the phone action bar on the part page: a frame that stands
	// for the bottom of a phone title page, with the bar of the chosen form
	// drawn inside it. The controls are the real ones of the title page, with
	// the same stores and the same sheets; the part page never writes. With
	// tabbar set, no bar is drawn and the usual tab bar stays instead, as on a
	// title page with no first action.
	import { onMount } from 'svelte';
	import type { Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import TitleDownloadButton from '#lib/discover/TitleDownloadButton.svelte';
	import TitleMovieDownloadButton from '#lib/discover/TitleMovieDownloadButton.svelte';
	import TitleWatchedButton from '#lib/discover/TitleWatchedButton.svelte';
	import TitleListButton from '#lib/discover/TitleListButton.svelte';
	import TitleFavouriteButton from '#lib/discover/TitleFavouriteButton.svelte';
	import { createTitleMarks } from '#lib/discover/title-marks.svelte.ts';
	import type { Favourites } from '#lib/mediafiles/favourites.svelte.ts';
	import TabBar, { type Tab } from '../(frame)/TabBar.svelte';
	import type { LookupMovie, TitleView } from '#lib/core/types.ts';
	import type { BarFace, PhoneActionBarProps } from '#lib/variants/phone-action-bar/types.ts';

	let {
		form: Form,
		kind,
		tmdb,
		name,
		poster = null,
		main,
		past = false,
		titleId,
		ownedId,
		percent = null,
		favourites,
		tabbar = false,
		tabs = []
	}: {
		form: Component<PhoneActionBarProps>;
		kind: 'movie' | 'show';
		tmdb: string;
		name: string;
		poster?: string | null;
		main: MainKind;
		past?: boolean;
		titleId?: number;
		ownedId?: number;
		percent?: number | null;
		favourites: Favourites;
		/** No first action: the frame keeps the usual tab bar instead of a bar. */
		tabbar?: boolean;
		tabs?: Tab[];
	} = $props();

	// The part page never writes: every press of a main action is a no-op here.
	const noop = () => {};

	const marks = createTitleMarks();
	let owned = $state<TitleView | null>(null);
	// The bar waits for the owned record, so a main never draws half loaded.
	const ready = $derived(tabbar || !ownedId || !!owned);

	onMount(() => {
		if (tabbar) return;
		void marks.load(kind, tmdb);
		if (ownedId) {
			api
				.get<TitleView>(`/titles/${ownedId}`)
				.then((r) => (owned = r))
				.catch(() => {});
		}
	});

	// The movie button outside the Library reads only the release dates. The
	// days are made up, as the rest of the mockup data is.
	const movieCast = $derived(
		(main === 'movie-download' ? { digital_date: '2026-06-01', physical_date: null } : { digital_date: null, physical_date: null }) as unknown as LookupMovie
	);

	// The long word comes from the real Download button and its real words.
	// Only the season facts it reads stand here: seasons 1, 2 and 4 missing.
	const longOwned = {
		id: 5,
		show: {
			seasons: [
				{ number: 1, aired: 10, in_library: 0, downloading: 0 },
				{ number: 2, aired: 10, in_library: 0, downloading: 0 },
				{ number: 3, aired: 10, in_library: 10, downloading: 0 },
				{ number: 4, aired: 10, in_library: 0, downloading: 0 },
				{ number: 5, aired: 10, in_library: 10, downloading: 0 },
				{ number: 6, aired: 10, in_library: 10, downloading: 0 }
			]
		}
	} as unknown as TitleView;
</script>

{#snippet mainFace()}
	{#if main === 'show-download' && owned}
		<TitleDownloadButton {owned} manage={true} neverAdd={false} ownState={{ kind: 'missing', label: '' }} getMissing={false} percent={null} onclick={noop} onreload={noop} testid="part-main" />
	{:else if main === 'show-download-long'}
		<TitleDownloadButton owned={longOwned} manage={true} neverAdd={false} ownState={{ kind: 'missing', label: '' }} getMissing={false} percent={null} onclick={noop} onreload={noop} testid="part-main" />
	{:else if main === 'show-download-plain'}
		<ActionButton icon="download" pill label={t('discover.titleDownload.download')} caption={t('discover.titleDownload.download')} class="title-download" onclick={noop} data-testid="part-main" />
	{:else if main === 'movie-download' || main === 'movie-when-released'}
		<TitleMovieDownloadButton owned={null} manage={true} movie={movieCast} now={Date.now()} onadd={noop} testSuffix="-part" />
	{:else if main === 'movie-on-server' && owned}
		<TitleMovieDownloadButton {owned} manage={true} ownState={{ kind: 'have', label: t('discover.titleOwned.inLibrary') }} now={Date.now()} onclick={noop} testSuffix="-part" />
	{:else if main === 'movie-downloading' && owned}
		<TitleMovieDownloadButton
			{owned}
			manage={true}
			ownState={{ kind: 'downloading', label: t('discover.titleOwned.downloadingPercent', { percent: percent ?? 0 }) }}
			progress={(percent ?? 0) / 100}
			now={Date.now()}
			onclick={noop}
			testSuffix="-part"
		/>
	{:else if main === 'movie-failed' && owned}
		<TitleMovieDownloadButton {owned} manage={true} ownState={{ kind: 'failed', label: t('discover.titleOwned.downloadFailed') }} now={Date.now()} onclick={noop} testSuffix="-part" />
	{/if}
{/snippet}

{#snippet watchedFace(face: BarFace = 'icon')}
	<TitleWatchedButton compact {face} {kind} {tmdb} {name} {poster} movie={null} {titleId} seasons={[]} />
{/snippet}

{#snippet listsFace(face: BarFace = 'icon')}
	<TitleListButton compact {face} {marks} {kind} {tmdb} {name} {poster} watched={false} />
{/snippet}

{#snippet favFace(face: BarFace = 'icon')}
	<TitleFavouriteButton compact {face} {favourites} {kind} {tmdb} />
{/snippet}

<div class="pab-frame">
	<!-- The page behind the bar: shapes only, no words of its own. -->
	<div class="pab-content" aria-hidden="true">
		<div class="pab-art"></div>
		<div class="pab-lines"><span></span><span></span><span></span></div>
	</div>
	{#if tabbar}
		<TabBar items={tabs} />
	{:else if ready}
		<Form titleKey={`${kind}:${tmdb}`} label={t('discover.phoneBar.label')} moreLabel={t('discover.titlePage.more')} {poster} {past} inline main={mainFace} watched={watchedFace} lists={listsFace} favourite={favFace} />
	{/if}
</div>

<style>
	/* The frame stands for the bottom of a phone title page. The bar floats
	   over the padding the content keeps clear for it, like the page does. */
	.pab-frame {
		position: relative; width: 100%; max-width: 390px; overflow: hidden;
		border: var(--border-w) solid var(--line); border-radius: var(--r-card); background: var(--bg);
	}
	.pab-content {
		display: flex; align-items: flex-start; gap: var(--s-3);
		padding: var(--s-4); padding-bottom: calc(var(--title-bar-h, var(--s-16)) + var(--s-4));
	}
	.pab-art { flex: none; width: var(--s-16); aspect-ratio: var(--poster-ratio); border-radius: var(--r-btn); background: var(--surface-2); }
	.pab-lines { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-2); padding-top: var(--s-1); }
	.pab-lines span { display: block; height: var(--s-2); border-radius: var(--r-sm); background: var(--surface-2); }
	.pab-lines span:nth-child(1) { width: 70%; }
	.pab-lines span:nth-child(2) { width: 45%; }
	.pab-lines span:nth-child(3) { width: 60%; }
	/* The tab bar of the no-action frame stands inside the frame, not fixed. */
	.pab-frame :global(.ui-tabbar) { position: absolute; display: flex; inset: auto 0 0; }
</style>
