<script lang="ts">
	// The variant part page: one poster-cell variant alone, chosen by ?v=now or
	// ?v=A to ?v=E. The box with data-part holds the component as people meet
	// it: three cells in a row, one cell on its own, and the states that
	// matter, each under a small label. The shoot tool crops to data-part.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import PosterCell from '#lib/mediafiles/PosterCell.svelte';
	import type { UpNextAnswer, UpNextShow } from '#lib/mediafiles/watch-view.ts';
	import A from '#lib/variants/poster-cell/A.svelte';
	import B from '#lib/variants/poster-cell/B.svelte';
	import C from '#lib/variants/poster-cell/C.svelte';
	import D from '#lib/variants/poster-cell/D.svelte';
	import E from '#lib/variants/poster-cell/E.svelte';
	import type { PosterCellProps } from '#lib/variants/poster-cell/types.ts';

	const variant = $derived(page.url.searchParams.get('v') ?? 'now');
	const Cell = $derived(
		variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : PosterCell
	);

	let shows = $state<UpNextShow[]>([]);
	let loading = $state(true);

	onMount(async () => {
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			shows = a.shows;
		} catch {
			// The state answers provide the data; a miss shows an empty box.
		} finally {
			loading = false;
		}
	});

	// The actions are no-ops here; the page only draws the cells.
	const noop = () => {};
	const base: Pick<PosterCellProps, 'ondownload' | 'ontick' | 'ondrop'> = { ondownload: noop, ontick: noop, ondrop: noop };

	const listShows = $derived(shows.slice(0, 3));
	const singleShow = $derived(shows[0] ?? null);

	interface StateExample {
		label: string;
		show: UpNextShow;
		props: Partial<PosterCellProps>;
	}

	const states = $derived<StateExample[]>([
		...(shows[3] ? [{ label: 'watch.cell.labelDone', show: { ...shows[3], watched: shows[3].total, left: 0 }, props: { ...base, canDownload: true } }] : []),
		...(shows[4] ? [{ label: 'watch.cell.labelBusy', show: shows[4], props: { ...base, canDownload: true, pending: true } }] : []),
		...(shows[5] ? [{ label: 'watch.cell.labelFailed', show: { ...shows[5], next: { ...shows[5].next, state: 'stalled' } }, props: { ...base, canDownload: true } }] : []),
		...(shows[6]
			? [
					{
						label: 'watch.cell.labelLongName',
						show: { ...shows[6], name: 'The Extraordinarily Long Show Name That Keeps Going and Going' },
						props: { ...base, canDownload: true }
					}
				]
			: []),
		...(shows[7] ? [{ label: 'watch.cell.labelMember', show: shows[7], props: { ontick: noop, ondrop: noop, canDownload: false } }] : []),
		...(shows[0]
			? [
					{
						label: 'watch.cell.labelKid',
						show: { ...shows[0], next: { ...shows[0].next, keep_up_to_date: false } },
						props: {}
					}
				]
			: [])
	]);
</script>

{#if loading}
	<div class="box" data-part aria-busy="true">
		<p class="loading">{t('frame.layout.loading')}</p>
	</div>
{:else}
	<div class="box" data-part>
		<h1 class="title">{t('watch.title')}</h1>
		<section class="group">
			<h2 class="label">{t('watch.cell.labelList')}</h2>
			<div class="stack">
				{#each listShows as show (show.title_id)}
					<Cell {show} canDownload={true} {...base} />
				{/each}
			</div>
		</section>
		{#if singleShow}
			<section class="group">
				<h2 class="label">{t('watch.cell.labelSingle')}</h2>
				<div class="single">
					<Cell show={singleShow} canDownload={true} {...base} />
				</div>
			</section>
		{/if}
		{#each states as state (state.label)}
			<section class="group">
				<h2 class="label">{t(state.label)}</h2>
				<div class="single">
					<Cell show={state.show} {...state.props} />
				</div>
			</section>
		{/each}
	</div>
{/if}

<style>
	.box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	.title {
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.label {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		align-items: stretch;
	}
	.stack > :global(*) {
		max-width: 420px;
	}
	.single {
		max-width: 420px;
	}
	.loading {
		color: var(--text-muted);
		font: var(--t-body);
	}
	@media (max-width: 767px) {
		.stack > :global(*) {
			max-width: none;
		}
		.single {
			max-width: none;
		}
	}
</style>
