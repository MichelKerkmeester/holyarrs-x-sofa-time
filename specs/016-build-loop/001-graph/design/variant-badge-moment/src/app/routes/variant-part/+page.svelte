<!--
	The part page of the badge moment forms. One form alone, chosen by ?v=now or
	?v=A to ?v=E, drawn inline in one box: the message as people meet it first,
	then the three other states that matter, each with a small label. Nothing
	here opens over the page. The data is the same in every form and in the
	present message: one new badge with its day, a new level with its rank, three
	badges at once with one date unknown, and one summary after an import. All
	made up, all the same across the forms.
-->
<script lang="ts">
	import { page } from '$app/state';
	import type { Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Now from '#lib/variants/badge-moment/Now.svelte';
	import A from '#lib/variants/badge-moment/A.svelte';
	import B from '#lib/variants/badge-moment/B.svelte';
	import C from '#lib/variants/badge-moment/C.svelte';
	import D from '#lib/variants/badge-moment/D.svelte';
	import E from '#lib/variants/badge-moment/E.svelte';
	import type { BadgeMomentNews, BadgeMomentProps } from '#lib/variants/badge-moment/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'A');
	const forms: Record<string, Component<BadgeMomentProps>> = { now: Now, A, B, C, D, E };
	const Form = $derived(forms[v] ?? A);
	// C draws a wide stage on a wide screen, so its box is wider too.
	const wide = $derived(v === 'C');

	// One new badge, with the day it was reached.
	const oneBadge: BadgeMomentNews = { summary: false, badges: [{ id: 'again.10', reached_on: '2026-12-20T20:00:00Z' }], level: null, count: 1 };
	// A new level, with the rank sign and the rank name.
	const levelNews: BadgeMomentNews = { summary: false, badges: [], level: 8, count: 0 };
	// Three new badges at once, the last with no date to know.
	const manyNews: BadgeMomentNews = {
		summary: false,
		badges: [
			{ id: 'episodes.100', reached_on: '2026-12-01T20:00:00Z' },
			{ id: 'movies.100', reached_on: '2026-12-08T20:00:00Z' },
			{ id: 'lists.1', reached_on: '' }
		],
		level: null,
		count: 3
	};
	// One summary after an import: the count and the level.
	const summaryNews: BadgeMomentNews = { summary: true, badges: [], level: 8, count: 23 };

	const states = $derived([
		{ key: 'level', label: t('variant.part.level'), news: levelNews },
		{ key: 'many', label: t('variant.part.many'), news: manyNews },
		{ key: 'summary', label: t('variant.part.summary'), news: summaryNews }
	]);
</script>

<svelte:head><title>{t('variant.part.title')} · HolyArrs</title></svelte:head>

<div class="bm-page">
	<h1>{t('variant.part.title')} <span class="bm-letter">{v === 'now' ? 'now' : v.toUpperCase()}</span></h1>

	<div class="bm-part" class:wide data-part>
		<Form news={oneBadge} inline />
		{#each states as s (s.key)}
			<div class="bm-state">
				<p class="bm-label">{s.label}</p>
				<Form news={s.news} inline />
			</div>
		{/each}
	</div>
</div>

<style>
	/* The review page carries no app chrome. The phone tab bar floats over the
	   page and would paint across a drawn message in a tall picture. */
	:global(.ui-tabbar) {
		display: none;
	}
	.bm-page {
		padding: var(--s-4);
	}
	h1 {
		margin: 0 0 var(--s-4);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.bm-letter {
		color: var(--text-muted);
		font-weight: 400;
	}
	.bm-part {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		padding: var(--s-4);
		width: 100%;
	}
	/* On a wide screen the box is as wide as the place of the message on the
	   real page, plus the box padding around it. No token fits this width. */
	@media (min-width: 768px) {
		.bm-part {
			width: calc(400px + 2 * var(--s-4));
			margin-inline: auto;
		}
		.bm-part.wide {
			width: calc(820px + 2 * var(--s-4));
		}
	}
	.bm-state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.bm-label {
		margin: 0;
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--text-muted);
	}
</style>
