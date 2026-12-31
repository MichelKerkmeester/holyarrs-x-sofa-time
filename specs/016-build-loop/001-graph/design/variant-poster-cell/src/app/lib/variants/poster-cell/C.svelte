<script lang="ts">
	// Variant C: the name and the episode code live on the artwork itself, over
	// a scrim at the poster's foot. The play tick sits centered on the poster.
	// One thin bar under the poster carries the progress, and a single line
	// under it holds the count, the state word and the actions. The eye sees
	// the poster with its name on it, then the bar.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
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
		<div class="scrim">
			<a class="name" href={f.href} aria-label={f.aria}>{show.name}</a>
			<p class="code">
				{f.code}{#if f.left > 0}<span class="left">{' '}{t('watch.left', { n: f.left })}</span>{/if}
				{#if f.again}<span class="again">{' · '}{t('watch.again')}</span>{/if}
			</p>
		</div>
		<span class="art-bar" aria-hidden="true"><i style="transform: translateX({f.percent - 100}%)"></i></span>
	</div>
	<div class="under">
		<p class="meta">
			<span class="count">{f.count}</span>
			{#if !f.download}<span class="word">{' · '}{f.word}</span>{/if}
		</p>
		<div class="actions">
			{#if f.download}
				<IconButton
					icon="download"
					label={t('watch.action.downloadAria', { name: show.name, code: f.code })}
					size="sm"
					variant="tinted"
					onclick={() => ondownload?.(show)}
				/>
			{/if}
			{#if ondrop}
				<DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
			{/if}
		</div>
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
	.scrim {
		position: absolute;
		inset-inline: 0;
		bottom: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		padding: var(--s-5) var(--s-3) var(--s-3);
		background: linear-gradient(to top, var(--on-art-scrim) 0%, var(--on-art-scrim-mid) 55%, var(--on-art-scrim-none) 100%);
		border-radius: 0 0 var(--r-sm) var(--r-sm);
		pointer-events: none;
	}
	.scrim > * {
		pointer-events: auto;
	}
	/* The thin progress line sits on the poster's bottom edge, inside the
	   rounded corner, under the scrim text. */
	.art-bar {
		position: absolute;
		inset-inline: 1px;
		bottom: 1px;
		height: 3px;
		border-radius: 0 0 var(--r-sm) var(--r-sm);
		background: var(--on-art-fill);
		overflow: hidden;
	}
	.art-bar i {
		position: absolute;
		inset: 0;
		background: var(--accent);
		transition: transform var(--dur-slow) var(--ease-out);
	}
	.name {
		color: var(--on-art);
		font: var(--t-subhead);
		font-weight: 600;
		text-decoration: none;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		text-shadow: 0 1px 3px var(--on-art-scrim-mid);
	}
	.name:hover {
		text-decoration: underline;
	}
	.code {
		color: var(--on-art-soft);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.left {
		color: var(--on-art-muted);
	}
	.again {
		color: var(--on-art-muted);
	}
	.under {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2);
		min-width: 0;
	}
	.meta {
		min-width: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.word {
		color: var(--text-faint);
	}
	.actions {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		flex: none;
	}
	@media (max-width: 767px) {
		.tick {
			display: none;
		}
		.scrim {
			padding: var(--s-4) var(--s-2) var(--s-2);
		}
	}
</style>
