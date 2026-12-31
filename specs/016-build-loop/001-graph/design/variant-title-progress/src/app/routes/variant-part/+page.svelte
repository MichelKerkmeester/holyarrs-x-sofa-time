<script lang="ts">
	// The part page: one form of the title progress panel alone, chosen with
	// ?v=now or ?v=A to ?v=E. The box carries data-part for the picture tool.
	// The first block shows the form in its real place, over the show's art;
	// under it the other states that matter, each with a small label above,
	// drawn inline on a dark stage because the panel always sits on art.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Now from '#lib/variants/title-progress/Now.svelte';
	import A from '#lib/variants/title-progress/A.svelte';
	import B from '#lib/variants/title-progress/B.svelte';
	import C from '#lib/variants/title-progress/C.svelte';
	import D from '#lib/variants/title-progress/D.svelte';
	import E from '#lib/variants/title-progress/E.svelte';
	import type { ProgressSeason, TitleProgressProps } from '#lib/variants/title-progress/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const Form = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : Now);

	// The art of the demo show, for the block that shows the real place.
	let art = $state('');
	onMount(async () => {
		try {
			const r = await api.get<{ backdrop?: string }>('/metadata/show/800004');
			art = r?.backdrop ?? '';
		} catch {
			art = '';
		}
	});

	// One dataset for every form and every picture: the demo show with 13 of
	// 55 aired episodes watched, next S2 E4, and 22 of 55 on the server with
	// season 3 downloading at 62 percent.
	const season = (number: number, aired: number, inLibrary: number, downloading = 0): ProgressSeason => ({
		number,
		aired,
		aired_in_library: Math.min(inLibrary, aired),
		in_library: inLibrary,
		downloading
	});
	const cells = (number: number, aired: number, watchedUpTo = 0) => ({
		number,
		episodes: Array.from({ length: aired }, (_, i) => ({ episode: i + 1, watched: i < watchedUpTo }))
	});

	const serverSeasons = [season(1, 10, 10), season(2, 10, 10), season(3, 10, 0, 10), season(4, 10, 0), season(5, 10, 0), season(6, 5, 2)];
	const serverDownloading = { have: 22, aired: 55, seasons: serverSeasons, downloading: { season: 3, percent: 62 } };
	const serverQuiet = {
		have: 20,
		aired: 55,
		seasons: [season(1, 10, 10), season(2, 10, 10), season(3, 10, 0), season(4, 10, 0), season(5, 10, 0), season(6, 5, 0)],
		downloading: null
	};
	const serverFull = {
		have: 55,
		aired: 55,
		seasons: [season(1, 10, 10), season(2, 10, 10), season(3, 10, 10), season(4, 10, 10), season(5, 10, 10), season(6, 5, 5)],
		downloading: null
	};
	const watchedSome = {
		seen: 13,
		aired: 55,
		next: { season: 2, episode: 4 },
		seasons: [cells(1, 10, 10), cells(2, 10, 3), cells(3, 10, 0), cells(4, 10, 0), cells(5, 10, 0), cells(6, 5, 0)]
	};
	const watchedAll = {
		seen: 55,
		aired: 55,
		next: null,
		seasons: [cells(1, 10, 10), cells(2, 10, 10), cells(3, 10, 10), cells(4, 10, 10), cells(5, 10, 10), cells(6, 5, 5)]
	};

	const inPlace: TitleProgressProps = { watched: watchedSome, loading: false, server: serverDownloading };
	const states: { label: string; props: TitleProgressProps }[] = [
		{ label: 'discover.variantPart.watchedOnly', props: { watched: watchedSome, loading: false, server: null } },
		{ label: 'discover.variantPart.serverOnly', props: { watched: null, loading: false, server: serverQuiet } },
		{ label: 'discover.variantPart.downloading', props: { watched: null, loading: false, server: serverDownloading } },
		{ label: 'discover.variantPart.allWatched', props: { watched: watchedAll, loading: false, server: serverFull } },
		{ label: 'discover.variantPart.loading', props: { watched: null, loading: true, server: serverDownloading } }
	];
</script>

<div class="page">
	<h1 class="heading">{t('discover.variantPart.heading')}</h1>
	<div class="box" data-part>
		<div class="stage">
			{#if art}<img src={art} alt="" />{/if}
			<span class="stage-scrim" aria-hidden="true"></span>
			<div class="stage-part"><Form {...inPlace} /></div>
		</div>
		{#each states as s (s.label)}
			<section class="state">
				<h2 class="label">{t(s.label)}</h2>
				<div class="solid"><Form {...s.props} /></div>
			</section>
		{/each}
	</div>
</div>

<style>
	.page { display: flex; flex-direction: column; align-items: flex-start; gap: var(--s-4); }
	.heading { margin: 0; color: var(--text); font: var(--t-title2); }
	/* On desktop the box is as wide as the component's place on the real page. */
	.box { display: flex; flex-direction: column; gap: var(--s-4); width: 100%; min-width: 0; padding: var(--s-4); }
	@media (min-width: 768px) {
		.box { width: calc(var(--s-16) * 6); }
	}
	/* The real place: the form over the show's art, darkened like the hero. */
	.stage { position: relative; display: flex; min-height: calc(var(--s-16) * 4); border-radius: var(--r-card); overflow: hidden; background: var(--on-art-scrim); }
	.stage img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.stage-scrim { position: absolute; inset: 0; background: var(--on-art-scrim-mid); }
	.stage-part { position: relative; display: flex; flex: 1; min-width: 0; padding: var(--s-4); align-items: flex-end; }
	@media (min-width: 768px) {
		.stage-part { align-items: flex-start; }
	}
	/* The other states sit inline on a dark stage, the ground the panel knows.
	   The stage stays a shade lighter than the panel's own scrim, so a form
	   without a card still reads as an object on the ground. */
	.state { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.label { margin: 0; color: var(--text-muted); font: var(--t-footnote); font-weight: var(--weight-medium); }
	.solid { display: flex; min-width: 0; padding: var(--s-2); border-radius: var(--r-card); background: color-mix(in srgb, var(--on-art) 10%, var(--on-art-scrim)); }
</style>
