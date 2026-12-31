<!--
	The part page of the date sheet forms. One form alone, chosen by ?v=now or
	?v=A to ?v=E, drawn inline in one box: the sheet as people meet it first,
	then the other states that matter, each with a small label. Nothing here
	opens over the page. The posters come from the metadata read, like the rows
	of the history page.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount, type Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import A from '#lib/variants/date-sheet/A.svelte';
	import B from '#lib/variants/date-sheet/B.svelte';
	import C from '#lib/variants/date-sheet/C.svelte';
	import D from '#lib/variants/date-sheet/D.svelte';
	import E from '#lib/variants/date-sheet/E.svelte';
	import now from '#lib/variants/date-sheet/now.svelte';
	import type { DateSheetProps } from '#lib/variants/date-sheet/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'A');
	const forms: Record<string, Component<DateSheetProps>> = { now, A, B, C, D, E };
	const Form = $derived(forms[v] ?? A);
	// D opens as a wider dialog on the real page, so its box is wider too.
	const wide = $derived(v === 'D');

	// Posters through the metadata read, the same read the history rows use.
	let posters = $state<Record<string, string>>({});
	onMount(() => {
		void (async () => {
			for (const id of ['800001', '800003', '800004']) {
				try {
					const m = await api.get<{ poster?: string }>(`/metadata/show/${id}`);
					posters[id] = m.poster ?? '';
				} catch {
					posters[id] = '';
				}
			}
		})();
	});

	// The same data in every form and in the present sheet.
	const severance = $derived({
		name: 'Severance',
		line: `Severance, ${t('mediafiles.history.episode', { season: 2, episode: 7 })}`,
		poster: posters['800001'] || null,
		releaseDate: '2025-02-28',
		value: '2026-12-27T21:00:00Z',
		keptDate: '2026-12-27T21:00:00Z'
	});
	const chernobyl = $derived({
		name: 'Chernobyl',
		line: `Chernobyl, ${t('mediafiles.history.episode', { season: 1, episode: 2 })}`,
		poster: posters['800003'] || null,
		releaseDate: null,
		value: '',
		keptDate: ''
	});
	const murders = $derived({
		name: 'Only Murders in the Building',
		line: `Only Murders in the Building, ${t('mediafiles.history.episode', { season: 6, episode: 2 })}`,
		poster: posters['800004'] || null,
		releaseDate: '2026-12-08',
		value: '2026-12-09T21:15:00Z',
		keptDate: '2026-12-09T21:15:00Z'
	});

	const noop = () => {};
</script>

<svelte:head><title>{t('variant.part.title')} · HolyArrs</title></svelte:head>

<div class="page">
	<h1>{t('variant.part.title')} <span class="letter">{v === 'now' ? 'now' : v.toUpperCase()}</span></h1>

	<div class="part" class:wide data-part>
		<div class="state">
			<Form {...severance} inline onpick={noop} onrewatch={noop} />
		</div>
		<div class="state">
			<p class="label">{t('variant.part.noDay')}</p>
			<Form {...chernobyl} inline onpick={noop} onrewatch={noop} />
		</div>
		<div class="state">
			<p class="label">{t('variant.part.longName')}</p>
			<Form {...murders} inline onpick={noop} onrewatch={noop} />
		</div>
		<div class="state">
			<p class="label">{t('variant.part.nowPicked')}</p>
			<Form {...severance} value={null} inline section="answers" onpick={noop} onrewatch={noop} />
		</div>
		<div class="state">
			<p class="label">{t('variant.part.saving')}</p>
			<Form {...severance} inline section="footer" busy={true} onpick={noop} onrewatch={noop} />
		</div>
		<div class="state">
			<p class="label">{t('variant.part.noRelease')}</p>
			<Form {...severance} value={null} releaseDate={null} inline section="answers" onpick={noop} onrewatch={noop} />
		</div>
	</div>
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
	/* On a phone the box takes the full width, so the drawn sheet keeps the
	   room the real bottom sheet has. The padding around the box is the box's
	   own, below. */
	@media (max-width: 767px) {
		.page {
			padding: 0;
		}
		h1 {
			padding-inline: var(--s-4);
		}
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
	   real page, plus the page padding around it. No token fits these widths. */
	@media (min-width: 768px) {
		.part {
			width: calc(400px + 2 * var(--s-4));
			margin-inline: auto;
		}
		.part.wide {
			width: calc(560px + 2 * var(--s-4));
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
