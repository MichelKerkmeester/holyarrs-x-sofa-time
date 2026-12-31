<!--
	The present panel behind the same view type, for the ?v=now picture. Art
	header, the summary line, the bar, one row per season with its tick, the
	episodes of the open season in their own box, the mark button and the
	download link. Every word and action is the present one.
-->
<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import SeasonTick from '#lib/mediafiles/SeasonTick.svelte';
	import PanelFrame from './PanelFrame.svelte';
	import PanelSkeleton from './PanelSkeleton.svelte';
	import type { PanelView } from './types.ts';

	let { view }: { view: PanelView } = $props();
</script>

<PanelFrame>
	{#if view.loading}
		<PanelSkeleton />
	{:else}
		<div class="hsp-art">
			{#if view.backdrop}<img class="hsp-back" src={view.backdrop} alt="" />{/if}
			<div class="hsp-over">
				{#if view.poster}<img class="hsp-poster" src={view.poster} alt="" />{/if}
				<span class="hsp-name">{view.name}</span>
			</div>
		</div>
		<div class="hsp-sum">
			<span class="hsp-big">{view.watchedWord}</span>
			{#if view.next}<span class="hsp-next">{view.next.word}</span>{/if}
		</div>
		<ProgressBar value={view.percent} label={view.watchedWord} />
		{#each view.seasons as s (s.number)}
			<div class="hsp-season">
				<div class="hsp-season-row">
					<button type="button" class="hsp-expander" onclick={() => view.toggleSeason(s.number)} aria-expanded={s.open}>
						<span class="hsp-sname">{s.word}</span>
						<span class="hsp-scount">{s.countWord}</span>
						{#if s.label}<span class="hsp-slabel" class:hsp-down={s.downloading}>{s.label}</span>{/if}
					</button>
					<SeasonTick
						target={view.target}
						season={s.number}
						episodes={view.episodes}
						seasonWord={s.word}
						name={view.name}
						poster={view.poster}
						watched={s.state ?? undefined}
					/>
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
		{#if view.next}
			<Button variant="primary" full onclick={view.markNext}>{view.next.markWord}</Button>
		{/if}
		{#if view.linkWord && view.linkHref}
			<a class="hsp-dl" href={view.linkHref}>{view.linkWord}</a>
		{/if}
	{/if}
</PanelFrame>

<style>
	.hsp-art {
		position: relative;
		border-radius: var(--r-btn);
		overflow: hidden;
		aspect-ratio: var(--wide-ratio);
		background: var(--surface-2);
	}
	.hsp-art .hsp-back {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.hsp-over {
		position: absolute;
		inset: auto 0 0 0;
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-2) var(--s-3);
		background: linear-gradient(to top, var(--on-art-scrim), var(--on-art-scrim-none));
		color: var(--on-art);
	}
	.hsp-over .hsp-poster {
		width: 40px;
		aspect-ratio: var(--poster-ratio);
		object-fit: cover;
		border-radius: var(--r-sm);
		display: block;
	}
	.hsp-over .hsp-name {
		font: var(--t-headline);
	}
	.hsp-sum {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--s-2);
	}
	.hsp-big {
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.hsp-next {
		font: var(--t-callout);
		font-weight: 600;
	}
	.hsp-season-row {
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
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		overflow: hidden;
		margin: var(--s-1) 0 var(--s-2);
	}
	.hsp-ep {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-1) var(--s-2);
		border-bottom: var(--border-w) solid var(--line);
		font: var(--t-callout);
	}
	.hsp-ep:last-child {
		border-bottom: 0;
	}
	.hsp-ep.hsp-next {
		background: var(--surface-2);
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
		text-align: center;
		color: var(--accent-text);
		font: var(--t-callout);
		text-decoration: none;
	}
</style>
