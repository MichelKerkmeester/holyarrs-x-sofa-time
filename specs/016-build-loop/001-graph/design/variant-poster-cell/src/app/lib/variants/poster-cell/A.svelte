<script lang="ts">
	// Variant A: the count rides on the artwork as a frosted badge, the play
	// tick sits centered on the poster, and one thin bar under the poster
	// carries the progress. The eye sees the poster and its badge first, then
	// the name. Two text lines below hold every remaining fact.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ArtPill from '#lib/ui/ArtPill.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import { cellFacts, type PosterCellProps } from './types.ts';

	let { show, canDownload = false, ondownload, pending = false, ontick, ondrop, dropping = false }: PosterCellProps = $props();

	const f = $derived(cellFacts(show, canDownload));
</script>

<article class="cell" data-testid="poster-cell">
	<div class="art">
		<a class="link" href={f.href} tabindex="-1" aria-hidden="true">
			<Poster src={show.poster} name={show.name} />
		</a>
		<span class="badge">
			<ArtPill text={t('watch.cell.percent', { n: Math.round(f.percent) })} label={f.count} compact={false} />
		</span>
		{#if ontick}
			<span class="tick">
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
			</span>
		{/if}
	</div>
	<ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" />
	<div class="name-line">
		<a class="name" href={f.href} aria-label={f.aria}>{show.name}</a>
		{#if ondrop}
			<DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
		{/if}
	</div>
	{#if f.again}<p class="again">{t('watch.again')}</p>{/if}
	<p class="code">
		{f.code}{#if f.left > 0}<span class="left">{' '}{t('watch.left', { n: f.left })}</span>{/if}
	</p>
	<div class="facts">
		<p class="count">{f.count}</p>
		{#if f.download}
			<IconButton
				icon="download"
				label={t('watch.action.downloadAria', { name: show.name, code: f.code })}
				size="sm"
				variant="tinted"
				onclick={() => ondownload?.(show)}
			/>
		{:else}
			<p class="word">{f.word}</p>
		{/if}
	</div>
</article>

<style>
	.cell {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
		content-visibility: auto;
	}
	.art {
		position: relative;
	}
	.link {
		display: block;
		color: inherit;
		text-decoration: none;
		min-width: 0;
	}
	.badge {
		position: absolute;
		top: var(--s-2);
		inset-inline-start: var(--s-2);
		max-width: calc(100% - var(--s-4));
	}
	.tick {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		pointer-events: none;
	}
	.tick > :global(*) {
		pointer-events: auto;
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
	.again {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.code {
		min-width: 0;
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
	.facts {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2);
		min-width: 0;
	}
	.count {
		min-width: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.word {
		flex: none;
		color: var(--text-muted);
		font: var(--t-footnote);
		white-space: nowrap;
	}
	.cell :global(.ui-progress) {
		width: 100%;
	}
	@media (max-width: 767px) {
		.badge :global(.ui-art-pill) {
			height: var(--tag-h);
			padding: var(--tag-pad);
			font: var(--tag-font);
		}
		.tick {
			display: none;
		}
	}
</style>
