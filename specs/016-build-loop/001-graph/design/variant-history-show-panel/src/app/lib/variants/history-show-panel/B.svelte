<!--
	Variant B, art hero. The backdrop carries the whole summary: the name, the
	watched count, the next episode as a chip and the mark button on the scrim,
	with the bar at the bottom edge of the art. Below it every season hangs on
	a numbered rail, and the open season's episodes run along the same rail, so
	the open season stays tied to its row. The download link closes the panel.
-->
<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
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
		<ArtBackdrop backdrop={view.backdrop} min="200px">
			<span class="hsp-name">{view.name}</span>
			<div class="hsp-sum">
				<span class="hsp-count" class:hsp-plain={!view.backdrop}>{view.watchedWord}</span>
				{#if view.next}<span class="hsp-chip" class:hsp-plain={!view.backdrop}>{view.next.word}</span>{/if}
			</div>
			{#if view.next}
				<Button variant="primary" full onclick={view.markNext}>{view.next.markWord}</Button>
			{/if}
			<ProgressBar value={view.percent} label={view.watchedWord} size="sm" on={view.backdrop ? 'art' : 'surface'} />
		</ArtBackdrop>
		<div class="hsp-body">
			<div class="hsp-seasons">
				{#each view.seasons as s (s.number)}
					<div class="hsp-srow" class:hsp-open={s.open}>
						<div class="hsp-rail" aria-hidden="true"><span class="hsp-dot">{s.number}</span></div>
						<div class="hsp-sbody">
							<div class="hsp-sline">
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
					</div>
				{/each}
			</div>
		</div>
		{#if view.linkWord && view.linkHref}
			<div class="hsp-foot"><a class="hsp-dl" href={view.linkHref}>{view.linkWord}</a></div>
		{/if}
	{/if}
</PanelFrame>

<style>
	.hsp-load {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.hsp-name {
		font: var(--t-headline);
	}
	.hsp-sum {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.hsp-count {
		font: var(--t-footnote);
		color: var(--on-art-soft);
	}
	.hsp-count.hsp-plain {
		color: var(--text-muted);
	}
	.hsp-chip {
		margin-inline-start: auto;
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
	.hsp-body {
		padding: var(--s-4);
	}
	.hsp-seasons {
		display: flex;
		flex-direction: column;
	}
	.hsp-srow {
		display: grid;
		grid-template-columns: var(--s-6) 1fr;
	}
	.hsp-rail {
		position: relative;
		display: flex;
		justify-content: center;
		align-items: flex-start;
	}
	.hsp-rail::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: 50%;
		width: var(--border-w);
		margin-inline-start: calc(var(--border-w) / -2);
		background: var(--line);
	}
	.hsp-srow:first-child .hsp-rail::before {
		inset-block-start: var(--s-3);
	}
	.hsp-srow:last-child .hsp-rail::before {
		inset-block-end: auto;
		block-size: var(--s-3);
	}
	.hsp-dot {
		position: relative;
		display: grid;
		place-items: center;
		inline-size: var(--s-5);
		block-size: var(--s-5);
		margin-block-start: var(--s-1);
		border: var(--border-w) solid var(--line-strong);
		border-radius: var(--r-pill);
		background: var(--surface-1);
		color: var(--text-muted);
		font: var(--t-caption);
	}
	.hsp-open .hsp-dot {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--on-accent);
	}
	.hsp-sbody {
		min-width: 0;
		padding-inline-start: var(--s-2);
	}
	.hsp-sline {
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
		margin-block-start: var(--s-1);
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
	.hsp-foot {
		padding: var(--s-3) var(--s-4);
		border-top: var(--border-w) solid var(--line);
		text-align: center;
	}
	.hsp-dl {
		color: var(--accent-text);
		font: var(--t-callout);
		text-decoration: none;
	}
</style>
