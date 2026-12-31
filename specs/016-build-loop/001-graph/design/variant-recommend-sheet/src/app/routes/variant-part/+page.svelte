<!--
	The part page of the recommend sheet forms. One form alone, chosen by ?v=now
	or ?v=A to ?v=E, drawn inline in one box: the sheet as people meet it first,
	with two people picked, then the three other states that matter, each with a
	small label. Nothing here opens over the page. The data is the same in every
	form and in the present sheet: Dune, and the three made-up people who follow
	back, River, Ada and Milo.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount, type Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import A from '#lib/variants/recommend-sheet/A.svelte';
	import B from '#lib/variants/recommend-sheet/B.svelte';
	import C from '#lib/variants/recommend-sheet/C.svelte';
	import D from '#lib/variants/recommend-sheet/D.svelte';
	import E from '#lib/variants/recommend-sheet/E.svelte';
	import Now from '#lib/variants/recommend-sheet/Now.svelte';
	import type { RecommendFacts, RecommendSheetProps } from '#lib/variants/recommend-sheet/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'A');
	const forms: Record<string, Component<RecommendSheetProps>> = { now: Now, A, B, C, D, E };
	const Form = $derived(forms[v] ?? A);

	// The same facts in every form. The title comes from the demo server like on
	// the real page; the people are made up and stand here so no request is made.
	let facts = $state<RecommendFacts | null>(null);

	onMount(async () => {
		const people = [
			{ handle: 'river', name: 'River', avatarUrl: null, status: 'not_started' },
			{ handle: 'ada', name: 'Ada', avatarUrl: null, status: 'watchlist' },
			{ handle: 'milo', name: 'Milo', avatarUrl: null, status: 'watching' }
		];
		try {
			const meta = await api.get<{ name?: string; title?: string; artwork?: string[]; poster?: string }>('/metadata/movie/900016');
			facts = { titleName: meta.name || meta.title || '', poster: sized(meta.artwork?.[0] ?? meta.poster ?? null, 'poster', 92), people };
		} catch {
			facts = { titleName: '', poster: null, people };
		}
	});

	const base = $derived<RecommendSheetProps>({ kind: 'movie', tmdb: '900016', inline: true });
	// The states under the main drawing, each with the same facts.
	const states = $derived(
		facts
			? [
					{ key: 'nobody', label: t('variant.part.nobody'), props: { ...base, facts: { ...facts, people: [] } } },
					{ key: 'loading', label: t('variant.part.loading'), props: { ...base, facts, phase: 'loading' as const } },
					{ key: 'changed', label: t('variant.part.changed'), props: { ...base, facts, picked: ['river', 'ada'], changed: true } }
				]
			: []
	);
</script>

<svelte:head><title>{t('variant.part.title')} · HolyArrs</title></svelte:head>

<div class="page">
	<h1>{t('variant.part.title')} <span class="letter">{v === 'now' ? 'now' : v.toUpperCase()}</span></h1>

	{#if facts}
		<div class="part" class:wide={v === 'D'} data-part>
			<Form {...base} {facts} picked={['river', 'ada']} />
			{#each states as s (s.key)}
				<div class="state">
					<p class="label">{s.label}</p>
					<Form {...s.props} />
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	/* The review page carries no app chrome. The phone tab bar floats over the
	   page and would paint across a drawn sheet in a tall picture. */
	:global(.ui-tabbar) {
		display: none;
	}
	.page {
		padding: var(--s-4);
	}
	h1 {
		margin: 0 0 var(--s-4);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.letter {
		color: var(--text-muted);
		font-weight: 400;
	}
	.part {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		padding: var(--s-4);
		width: 100%;
	}
	/* On a wide screen the box is as wide as the place of the sheet on the
	   real page, plus the box padding around it. No token fits this width. */
	@media (min-width: 768px) {
		.part {
			width: calc(400px + 2 * var(--s-4));
			margin-inline: auto;
		}
		.part.wide {
			width: calc(820px + 2 * var(--s-4));
		}
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.label {
		margin: 0;
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--text-muted);
	}
</style>
