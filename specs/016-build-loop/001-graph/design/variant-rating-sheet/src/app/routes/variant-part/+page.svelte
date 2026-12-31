<!--
	The variant page for the rating sheet. ?v=now shows the present sheet, ?v=A to
	?v=E show one variant, each drawn inline in one box with the states that
	matter under it, not over the page. The data is made up and stays the same
	for every variant: a first score of a film, a saved score of a show with
	season rows, the question after a film, and a read that fails.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { loadDetails } from '#lib/metadata/index.ts';
	import Now from '#lib/variants/rating-sheet/Now.svelte';
	import A from '#lib/variants/rating-sheet/A.svelte';
	import B from '#lib/variants/rating-sheet/B.svelte';
	import C from '#lib/variants/rating-sheet/C.svelte';
	import D from '#lib/variants/rating-sheet/D.svelte';
	import E from '#lib/variants/rating-sheet/E.svelte';
	import type { RatingSheetProps } from '#lib/variants/rating-sheet/types.ts';

	const variants = { now: Now, A, B, C, D, E } as const;
	type VariantKey = keyof typeof variants;

	const v = $derived<VariantKey>((page.url.searchParams.get('v') ?? 'now') as VariantKey);
	const Part = $derived(variants[v] ?? Now);

	let mainOpen = $state(true);
	let editOpen = $state(true);
	let askOpen = $state(true);
	let failOpen = $state(true);

	// The question drawing carries the real poster of the film it asks about,
	// read the way the title page reads it.
	let poster = $state('');
	onMount(() => {
		void loadDetails(api.get, 'movie', '900015').then((d) => (poster = d?.poster ?? ''));
	});

	const askPrompt = $derived<RatingSheetProps['prompt']>(
		poster
			? {
					finished: t('requests.ratings.promptDoneMovie'),
					question: t('requests.ratings.promptWas', { name: 'Spirited Away' }),
					poster
				}
			: undefined
	);
</script>

<svelte:head><title>{t('requests.variantSheet.partTitle')} · HolyArrs</title></svelte:head>

<div class="page">
	<nav class="picker" aria-label={t('requests.variantSheet.pickLabel')}>
		{#each ['now', 'A', 'B', 'C', 'D', 'E'] as k (k)}
			<a href="?v={k}" class="pick" class:on={v === k} aria-current={v === k ? 'true' : undefined}>{t(`requests.variantSheet.${k}`)}</a>
		{/each}
	</nav>

	<div class="box" data-part>
		<section class="state">
			<p class="statelabel">{t('requests.variantSheet.mainLabel')}</p>
			<Part bind:open={mainOpen} inline kind="movie" tmdb="900021" />
		</section>

		<section class="state">
			<p class="statelabel">{t('requests.variantSheet.stateEditing')}</p>
			<Part bind:open={editOpen} inline kind="show" tmdb="800002" season={2} />
		</section>

		{#if askPrompt}
			<section class="state">
				<p class="statelabel">{t('requests.variantSheet.stateQuestion')}</p>
				<Part bind:open={askOpen} inline kind="movie" tmdb="900015" prompt={askPrompt} />
			</section>
		{/if}

		<section class="state">
			<p class="statelabel">{t('requests.variantSheet.stateLoadFailed')}</p>
			<Part bind:open={failOpen} inline kind="movie" tmdb="900002" />
		</section>
	</div>
</div>

<style>
	.page {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		align-items: flex-start;
	}
	.picker {
		display: flex;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.pick {
		display: inline-flex;
		align-items: center;
		min-block-size: var(--tap);
		padding: 0 var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
		text-decoration: none;
	}
	.pick.on {
		background: var(--text);
		color: var(--bg);
		border-color: var(--text);
	}
	.box {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		inline-size: 100%;
	}
	/* On desktop the box is as wide as the sheet on the real page. */
	@media (min-width: 768px) {
		.box {
			inline-size: 400px;
		}
	}
	.statelabel {
		margin: 0 0 var(--s-2);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
		text-transform: uppercase;
		letter-spacing: var(--t-title3-track);
	}
	.state {
		display: flex;
		flex-direction: column;
		align-items: stretch;
	}
</style>
