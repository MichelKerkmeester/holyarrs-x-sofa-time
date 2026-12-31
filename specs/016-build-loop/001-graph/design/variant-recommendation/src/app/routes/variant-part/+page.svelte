<script lang="ts">
	// One form of the recommendation block alone, chosen by ?v=now or ?v=A to
	// ?v=E, inside one box with the page padding. The box holds the block as
	// people meet it, then the states that matter under small labels, all drawn
	// inline. now redraws the present block with the same data. The rows come
	// from the same answer every picture uses, so the facts agree everywhere.
	import { page } from '$app/state';
	import { onMount, type Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Now from '#lib/variants/recommendation/Now.svelte';
	import A from '#lib/variants/recommendation/A.svelte';
	import B from '#lib/variants/recommendation/B.svelte';
	import C from '#lib/variants/recommendation/C.svelte';
	import D from '#lib/variants/recommendation/D.svelte';
	import E from '#lib/variants/recommendation/E.svelte';
	import type { RecRow, RecommendationProps } from '#lib/variants/recommendation/types.ts';

	const forms: Record<string, Component<RecommendationProps>> = { now: Now, A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const Form = $derived(forms[key] ?? Now);

	let rows = $state<RecRow[]>([]);
	let nextCursor = $state('');
	let loaded = $state(false);

	onMount(() => {
		void (async () => {
			try {
				const r = await api.get<{ recommendations: RecRow[]; next_cursor: string }>('/my/recommendations');
				rows = r.recommendations;
				nextCursor = r.next_cursor;
			} catch {
				// The block stays out when the load fails.
				rows = [];
			}
			loaded = true;
		})();
	});

	const noop = () => {};

	// The Arrival row of the fetched set, the one the extra states change.
	const arrival = $derived(rows.find((r) => r.tmdb_id === '900004'));

	// Many senders of one title: River, Ada and Milo also sent Arrival, so the
	// byline reads "By Night Owl and 3 others".
	const manyRows = $derived(
		arrival
			? [
					...rows,
					...(['river', 'ada', 'milo'] as const).map((h, i) => ({
						id: 900 + i,
						from: { handle: h, display_name: h[0].toUpperCase() + h.slice(1), avatar_url: '' },
						kind: 'movie' as const,
						tmdb_id: arrival.tmdb_id,
						ref: arrival.ref,
						name: arrival.name,
						poster_path: arrival.poster_path,
						created_at: '2026-12-26T09:00:00Z',
						seen_at: '2026-12-26T10:00:00Z'
					}))
				]
			: rows
	);

	// Long names wrap: a long display name and a long real title from the demo
	// catalog, with its own poster next to the fetched ones.
	const longRows = $derived(
		arrival
			? rows.map((r) =>
					r.id === arrival.id
						? {
								...r,
								name: 'Everything Everywhere All at Once',
								tmdb_id: '900007',
								poster_path: r.poster_path.replace(/[^/]+$/, 'm545611-p.jpg'),
								from: { ...r.from, display_name: 'Night Owl Cassiopeia Longwood' }
							}
						: r
				)
			: rows
	);

	// All seen: the same rows with the unseen one marked seen.
	const seenRows = $derived(rows.map((r) => (r.seen_at ? r : { ...r, seen_at: '2026-12-28T10:00:00Z' })));

	// One title: only the first row, no more pages.
	const oneRows = $derived(rows.slice(0, 1).map((r) => ({ ...r, seen_at: r.seen_at ?? '2026-12-28T10:00:00Z' })));
</script>

<svelte:head><title>{t('variantrec.part.title')} · HolyArrs</title></svelte:head>

<div class="vr-page">
	<h1 class="vr-title">{t('variantrec.part.title')} <span class="vr-letter">{key === 'now' ? 'now' : key.toUpperCase()}</span></h1>

	{#if loaded && rows.length > 0}
		<div class="vr-box" class:now={key === 'now'} data-part>
			<Form {rows} {nextCursor} onloadmore={noop} />

			<section class="vr-state">
				<h2 class="vr-label">{t('variantrec.state.manySenders')}</h2>
				<Form rows={manyRows} {nextCursor} onloadmore={noop} />
			</section>

			<section class="vr-state">
				<h2 class="vr-label">{t('variantrec.state.longNames')}</h2>
				<Form rows={longRows} {nextCursor} onloadmore={noop} />
			</section>

			<section class="vr-state">
				<h2 class="vr-label">{t('variantrec.state.openList')}</h2>
				<Form {rows} {nextCursor} onloadmore={noop} listOpen />
			</section>

			<section class="vr-state">
				<h2 class="vr-label">{t('variantrec.state.allSeen')}</h2>
				<Form rows={seenRows} {nextCursor} onloadmore={noop} />
			</section>

			<section class="vr-state">
				<h2 class="vr-label">{t('variantrec.state.oneTitle')}</h2>
				<Form rows={oneRows} nextCursor="" onloadmore={noop} />
			</section>
		</div>
	{/if}
</div>

<style>
	/* The phone tab bar floats over the page and would paint across a drawn
	   state in a tall picture. This page is a preview, not a real page. */
	:global(.ui-tabbar) {
		display: none;
	}
	.vr-page {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		min-width: 0;
		padding: var(--s-4);
	}
	.vr-title { margin: 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.vr-letter { color: var(--text-muted); font-weight: 400; }
	/* On desktop the box is as wide as the component's place on the real page.
	   The five forms cap themselves at the feed column (720px, the feed's own
	   raw value); the present block spans the full main column, so the now box
	   stays full width. */
	.vr-box {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--bg);
	}
	@media (min-width: 768px) {
		.vr-box:not(.now) {
			max-width: calc(720px + 2 * var(--s-4));
		}
	}
	/* The present shelf bleeds into the page gutter on the real page; inside
	   the box the box edge takes that role. */
	.vr-box :global(.ui-shelf .row) {
		margin-inline: 0;
		padding-inline: var(--s-4);
		scroll-padding-inline: var(--s-4);
	}
	.vr-state { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; padding-block-start: var(--s-5); border-block-start: var(--border-w) solid var(--line); }
	.vr-label { margin: 0; color: var(--text-muted); font: var(--t-footnote); font-weight: 600; }
</style>
