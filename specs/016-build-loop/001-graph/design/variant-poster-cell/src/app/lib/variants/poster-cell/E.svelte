<script lang="ts">
	// Variant E: a circular progress ring wraps the play tick at the center of
	// the poster. The ring is the only progress indicator; no linear bar appears
	// anywhere. The eye sees the ring first, then the poster, then the name.
	// One line under the name holds the code, the count and the state.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import { cellFacts, type PosterCellProps } from './types.ts';

	let { show, canDownload = false, ondownload, pending = false, ontick, ondrop, dropping = false }: PosterCellProps = $props();

	const f = $derived(cellFacts(show, canDownload));
	// Ring geometry: radius 33 on a 72 by 72 box, 3.5px stroke.
	const R = 33;
	const C = 2 * Math.PI * R;
</script>

<article class="cell" data-testid="poster-cell">
	<div class="art">
		<a class="link" href={f.href} tabindex="-1" aria-hidden="true">
			<Poster src={show.poster} name={show.name} />
		</a>
		{#if ontick}
			<span class="tick-ring">
				<svg class="ring" viewBox="0 0 72 72" aria-hidden="true">
					<circle cx="36" cy="36" r={R} fill="none" stroke="var(--on-art-fill)" stroke-width="3.5" />
					<circle
						cx="36"
						cy="36"
						r={R}
						fill="none"
						stroke="var(--accent)"
						stroke-width="3.5"
						stroke-linecap="round"
						stroke-dasharray={(f.percent / 100) * C} {C}
						transform="rotate(-90 36 36)"
					/>
				</svg>
				<span class="tick-slot">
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
			</span>
		{/if}
	</div>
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
	.tick-ring {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		pointer-events: none;
	}
	.ring {
		grid-area: 1 / 1;
		width: 72px;
		height: 72px;
		filter: drop-shadow(0 2px 6px var(--on-art-scrim-mid));
	}
	.ring circle {
		transition: stroke-dasharray var(--dur-slow) var(--ease-out);
	}
	.tick-slot {
		grid-area: 1 / 1;
		pointer-events: auto;
	}
	/* The tick button turns to frosted glass so it sits inside the ring as one
	   piece with it, instead of a solid disc floating over the art. */
	.tick-slot :global(.tick) {
		background: var(--on-art-fill);
		border-color: var(--on-art-ring);
		color: var(--on-art);
		-webkit-backdrop-filter: blur(12px) saturate(150%);
		backdrop-filter: blur(12px) saturate(150%);
	}
	.tick-slot :global(.tick:hover) {
		background: var(--on-art-fill-hover);
		border-color: var(--on-art);
		color: var(--on-art);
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
	@media (max-width: 767px) {
		.ring {
			width: 60px;
			height: 60px;
		}
	}
</style>
