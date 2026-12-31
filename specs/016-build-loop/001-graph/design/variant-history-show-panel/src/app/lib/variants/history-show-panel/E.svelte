<!--
	Variant E, next up first. The art carries the next episode: the Next up
	chip, the episode code big and the name under it. The mark button stands
	directly under the art, the natural next step, then a quiet line with the
	watched count beside the bar. The seasons are compact rows and the open
	season's episodes hang on a start rule under their row. The download link
	with its icon closes the panel.
-->
<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import SeasonTick from '#lib/mediafiles/SeasonTick.svelte';
	import PanelFrame from './PanelFrame.svelte';
	import PanelSkeleton from './PanelSkeleton.svelte';
	import ArtBackdrop from './ArtBackdrop.svelte';
	import type { PanelView } from './types.ts';

	let { view }: { view: PanelView } = $props();
</script>

<PanelFrame flush>
	{#if view.loading}
		<div class="hsp-load"><PanelSkeleton /></div>
	{:else}
		<ArtBackdrop backdrop={view.backdrop} min="180px">
			{#if view.next}
				<span class="hsp-chip" class:hsp-plain={!view.backdrop}>{view.nextUpWord}</span>
				<span class="hsp-code">{view.next.codeWord}</span>
				<span class="hsp-name" class:hsp-plain={!view.backdrop}>{view.name}</span>
			{:else}
				<span class="hsp-name hsp-alone">{view.name}</span>
			{/if}
		</ArtBackdrop>
		<div class="hsp-body">
			{#if view.next}
				<Button variant="primary" full onclick={view.markNext}>{view.next.markWord}</Button>
			{/if}
			<div class="hsp-sum">
				<span class="hsp-count">{view.watchedWord}</span>
				<div class="hsp-bar"><ProgressBar value={view.percent} label={view.watchedWord} size="sm" /></div>
			</div>
			<div class="hsp-seasons">
				{#each view.seasons as s (s.number)}
					<div class="hsp-season">
						<div class="hsp-srow">
							<button type="button" class="hsp-expander" onclick={() => view.toggleSeason(s.number)} aria-expanded={s.open}>
								<span class="hsp-sname">{s.word}</span>
								<span class="hsp-scount">{s.countWord}</span>
								{#if s.label}<span class="hsp-slabel" class:hsp-down={s.downloading}>{s.label}</span>{/if}
							</button>
							<SeasonTick target={view.target} season={s.number} episodes={view.episodes} seasonWord={s.word} name={view.name} poster={view.poster} watched={s.state ?? undefined} />
						</div>
						{#if s.open}
							<div class="hsp-eps">
								{#each s.episodes as e (e.episode)}
									<div class="hsp-ep" class:hsp-next={e.isNext}>
										<span class="hsp-enum">{e.word}</span>
										<span class="hsp-edate">{e.dateWord}</span>
										{#if e.isNext}<span class="hsp-nextup">{view.nextUpWord}</span>{/if}
										<PlayTick
											kind="show"
											target={view.target}
											season={e.season}
											episode={e.episode}
											name={view.name}
											poster={view.poster}
											episodes={view.seasonEpisodes(s.number)}
											pressed={e.watched}
											inrow
											ontick={(on, chosen) => void view.ontick(on, chosen, e)}
										/>
									</div>
								{/each}
							</div>
						{/if}
					</div>
				{/each}
			</div>
			{#if view.linkWord && view.linkHref}
				<a class="hsp-dl" href={view.linkHref}><Icon name="download" size={16} />{view.linkWord}</a>
			{/if}
		</div>
	{/if}
</PanelFrame>

<style>
	.hsp-load {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.hsp-chip {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		background: var(--on-art-fill);
		color: var(--on-art);
		height: var(--pill-h);
		padding: var(--pill-pad);
		border-radius: var(--pill-r);
		font: var(--pill-font);
	}
	.hsp-chip.hsp-plain {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.hsp-code {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
	}
	.hsp-name {
		font: var(--t-callout);
		color: var(--on-art-muted);
	}
	.hsp-name.hsp-plain {
		color: var(--text-muted);
	}
	.hsp-name.hsp-alone {
		font: var(--t-headline);
		color: inherit;
	}
	.hsp-body {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.hsp-sum {
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}
	.hsp-count {
		flex: none;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.hsp-bar {
		flex: 1;
		min-width: 0;
	}
	.hsp-seasons {
		display: flex;
		flex-direction: column;
	}
	.hsp-season {
		border-bottom: var(--border-w) solid var(--line);
	}
	.hsp-season:last-child {
		border-bottom: 0;
	}
	.hsp-srow {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.hsp-expander {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: baseline;
		gap: var(--s-2);
		padding: var(--s-2) var(--s-1);
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-callout);
		text-align: start;
		cursor: pointer;
	}
	.hsp-sname {
		font-weight: 600;
	}
	.hsp-scount {
		color: var(--text-muted);
	}
	.hsp-slabel {
		margin-inline-start: auto;
		color: var(--text-faint);
		font: var(--t-footnote);
	}
	.hsp-slabel.hsp-down {
		color: var(--accent-text);
	}
	.hsp-eps {
		margin-block: var(--s-1);
		margin-inline-start: var(--s-1);
		padding-inline-start: var(--s-2);
		border-inline-start: var(--border-w) solid var(--line-strong);
	}
	.hsp-ep {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-1) 0;
		border-bottom: var(--border-w) solid var(--line);
		font: var(--t-callout);
	}
	.hsp-ep:last-child {
		border-bottom: 0;
	}
	.hsp-ep.hsp-next .hsp-enum {
		font-weight: 600;
	}
	.hsp-enum {
		flex: 1;
		min-width: 0;
	}
	.hsp-edate {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.hsp-nextup {
		flex: none;
		display: inline-flex;
		align-items: center;
		background: var(--accent-soft);
		color: var(--accent-text);
		height: var(--tag-h);
		padding: var(--tag-pad);
		border-radius: var(--tag-r);
		font: var(--tag-font);
	}
	.hsp-dl {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--s-2);
		color: var(--accent-text);
		font: var(--t-callout);
		text-decoration: none;
	}
</style>
