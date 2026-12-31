<script lang="ts">
	// Variant B: a wide row. A landscape thumbnail stands at the start, and
	// every fact sits beside it in three short lines. Three rows fit in the
	// height one poster card takes. The eye sees the thumbnail and the name as
	// one row, then scans the lines under the name. In a narrow cell the row
	// folds to a stacked card, so the same form serves a grid and a list.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import { cellFacts, type PosterCellProps } from './types.ts';

	let { show, canDownload = false, ondownload, pending = false, ontick, ondrop, dropping = false }: PosterCellProps = $props();

	const f = $derived(cellFacts(show, canDownload));
	const art = $derived(show.backdrop ?? show.poster);
</script>

<article class="cell" data-testid="poster-cell">
	<div class="inner">
		<a class="thumb" href={f.href} tabindex="-1" aria-hidden="true">
			<Poster src={art} name={show.name} />
			<span class="thumb-bar" aria-hidden="true"><i style="transform: translateX({f.percent - 100}%)"></i></span>
		</a>
		<div class="main">
			<div class="name-line">
				<a class="name" href={f.href} aria-label={f.aria}>{show.name}</a>
				{#if ondrop}
					<DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
				{/if}
			</div>
			<p class="code">
				{f.code}{#if f.left > 0}<span class="left">{' '}{t('watch.left', { n: f.left })}</span>{/if}
				{#if f.again}<span class="again">{' · '}{t('watch.again')}</span>{/if}
			</p>
			<div class="progress">
				<ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" />
				<span class="count">{f.count}</span>
			</div>
		</div>
		<div class="end">
			{#if f.download}
				<Button
					size="sm"
					variant="secondary"
					icon="download"
					aria-label={t('watch.action.downloadAria', { name: show.name, code: f.code })}
					onclick={() => ondownload?.(show)}
				>
					{t('watch.action.download')}
				</Button>
			{:else}
				<span class="word">{f.word}</span>
			{/if}
			{#if ontick}
				<PlayTick
					kind="show"
					target={f.target}
					season={f.raw.season}
					episode={f.raw.episode}
					displaySeason={show.next.season}
					displayEpisode={show.next.episode}
					name={show.name}
					pressed={false}
					{pending}
					ontick={(episodes) => ontick(show, episodes)}
				/>
			{/if}
		</div>
	</div>
</article>

<style>
	.cell {
		container-type: inline-size;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		min-width: 0;
		content-visibility: auto;
	}
	.inner {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: 'thumb main end';
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2);
		min-width: 0;
	}
	.thumb {
		grid-area: thumb;
		position: relative;
		display: block;
		width: 112px;
		flex: none;
		color: inherit;
		text-decoration: none;
	}
	.thumb :global(.poster) {
		aspect-ratio: var(--wide-ratio);
	}
	.thumb-bar {
		position: absolute;
		inset-inline: 1px;
		bottom: 1px;
		height: 3px;
		border-radius: 0 0 var(--r-sm) var(--r-sm);
		background: var(--on-art-fill);
		overflow: hidden;
	}
	.thumb-bar i {
		position: absolute;
		inset: 0;
		background: var(--accent);
	}
	.main {
		grid-area: main;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.name-line {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		min-width: 0;
	}
	.name {
		flex: 1;
		min-width: 0;
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.name:hover {
		text-decoration: underline;
	}
	.code {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.left {
		color: var(--text-faint);
	}
	.again {
		color: var(--text-faint);
	}
	.progress {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		min-width: 0;
	}
	.progress :global(.ui-progress) {
		flex: 1;
		min-width: 0;
	}
	.count {
		flex: none;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.end {
		grid-area: end;
		display: flex;
		align-items: center;
		gap: var(--s-2);
		flex: none;
	}
	.word {
		color: var(--text-muted);
		font: var(--t-footnote);
		white-space: nowrap;
	}
	/* Below 340px of cell width the row folds to a wide card: the landscape
	   thumb takes the full width on top, the text and actions stack under it.
	   The form stays a wide-art card, never a portrait poster card. */
	@container (max-width: 340px) {
		.inner {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: var(--s-2);
		}
		.thumb {
			width: 100%;
		}
		.end {
			justify-content: flex-start;
			flex-wrap: wrap;
		}
		.word {
			white-space: normal;
		}
	}
</style>
