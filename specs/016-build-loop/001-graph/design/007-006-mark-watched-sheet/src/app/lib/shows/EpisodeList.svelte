<script lang="ts" module>
	// Episode rows with a still, meta line and optional slots per row.
	export interface EpisodeRow {
		key: string | number;
		number: string;
		name: string;
		still?: string | null;
		runtime?: number;
		when?: string;
		overview?: string;
		here?: boolean;
		// Points column: the file's points against good enough ("42/60").
		points?: string;
		pointsLabel?: string;
		// The watched day of the row ("Watched Dec 26, 2026"), after the status.
		note?: string;
		// A small label beside the name, like the Next up chip.
		chip?: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { runtimeWords } from '#lib/ui/TitleHero.svelte';
	import { sized } from '../core/tmdb-image.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let {
		rows,
		fallback,
		status,
		action,
		after,
		tick,
		compact = false
	}: {
		rows: EpisodeRow[];
		fallback?: string | null;
		status?: Snippet<[number]>;
		action?: Snippet<[number]>;
		after?: Snippet<[number]>;
		/** The watched tick of the row, rendered at the row end. */
		tick?: Snippet<[number]>;
		/** One line per row: number, name, date, status, action and tick. */
		compact?: boolean;
	} = $props();

	// Stills that errored, so the placeholder shows instead of a broken image.
	let failed = $state<Record<string, boolean>>({});
	const withPoints = $derived(rows.some((r) => r.points));
</script>

<ol class="eps" class:pts-on={withPoints}>
	{#each rows as r, i (r.key)}
		{@const src = r.still || fallback}
		{#if compact}
			<li class="ep compact" data-testid="episode">
				<span class="num" aria-hidden="true">{r.number}</span>
				<span class="c-name">{r.name}{#if r.chip}<span class="c-chip">{r.chip}</span>{/if}</span>
				<span class="c-meta">{r.when ?? ''}{#if status || r.note}<span class="c-st">{#if status}<span class="c-stword">{@render status(i)}</span>{/if}{#if r.note}<span class="c-note">{r.note}</span>{/if}</span>{/if}</span>
				{#if action}<span class="c-act">{@render action(i)}</span>{/if}
				{#if tick}<span class="c-tick">{@render tick(i)}</span>{/if}
				{#if after}<div class="c-after">{@render after(i)}</div>{/if}
			</li>
		{:else}
		<li class="ep" data-testid="episode">
			<span class="num" aria-hidden="true">{r.number}</span>
			<div class="still">
				{#if src && !failed[r.key]}<img src={sized(src, 'backdrop', 240)} alt="" loading="lazy" decoding="async" onerror={() => (failed[r.key] = true)} />{:else}<span class="ph"><Icon name="tv" size={20} /></span>{/if}
				{#if r.here}<span class="here" title={t('shows.list.inLibrary')}><Icon name="check" size={14} /><span class="sr-only">{t('shows.list.inLibrary')}</span></span>{/if}
			</div>
			<div class="body">
				<div class="top">
					<h3 class="name"><span class="sr-only">{t('shows.list.episodeNumber', { number: r.number })} </span>{r.name}{#if r.chip}<span class="c-chip">{r.chip}</span>{/if}</h3>
					{#if action}<span class="end">{@render action(i)}</span>{/if}
				</div>
				<p class="meta">{[runtimeWords(r.runtime), r.when].filter(Boolean).join(' · ')}{#if r.points}<span class="pts-meta" title={r.pointsLabel}><span class="sr-only">{t('shows.list.points')}: </span>{r.points}</span>{/if}{#if status}{' '}{@render status(i)}{/if}{#if r.note}<span class="c-note">{r.note}</span>{/if}</p>
				{#if r.overview}<p class="syn">{r.overview}</p>{/if}
				{#if after}{@render after(i)}{/if}
			</div>
			{#if withPoints}<span class="pts" data-testid="episode-points" title={r.pointsLabel}>{#if r.points}<span class="pts-k">{t('shows.list.points')}</span>{r.points}{/if}</span>{/if}
		</li>
		{/if}
	{:else}
		<li class="small muted">{t('shows.list.none')}</li>
	{/each}
</ol>

<style>
	.eps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
	.ep { display: grid; grid-template-columns: 2.2em minmax(120px, 200px) minmax(0, 1fr); gap: 16px; align-items: center; padding: 16px 0; min-width: 0; }
	.pts-on .ep { grid-template-columns: 2.2em minmax(120px, 200px) minmax(0, 1fr) 5.5em; }
	.pts { align-self: start; display: flex; flex-direction: column; align-items: flex-end; gap: 2px; font: 600 15px/1.2 var(--font-ui); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.pts-k { color: var(--text-muted); font: var(--t-footnote); font-weight: 400; }
	.pts-meta { display: none; font-variant-numeric: tabular-nums; }
	.ep + .ep { border-top: 1px solid var(--line); }
	.num { color: var(--text-muted); font: 600 22px/1 var(--font-display); text-align: center; font-variant-numeric: tabular-nums; }
	.still { position: relative; aspect-ratio: 16 / 9; border-radius: calc(8px * var(--radius-scale, 1)); overflow: hidden; background: var(--surface-2); }
	.still img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.ph { position: absolute; inset: 0; display: grid; place-items: center; color: var(--text-muted); }
	.here { position: absolute; top: 6px; right: 6px; display: grid; place-items: center; width: 22px; height: 22px; border-radius: var(--r-pill); background: var(--on-art-scrim-mid, rgb(0 0 0 / 50%)); color: var(--on-art, #fff); }
	.body { display: flex; flex-direction: column; gap: 4px; min-width: 0; align-self: start; }
	.top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; min-width: 0; }
	.name { margin: 0; font: 600 16px/1.3 var(--font-ui); overflow-wrap: anywhere; display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--s-2); row-gap: var(--s-1); }
	.end { flex: none; margin: -6px -6px 0 0; }
	.meta { margin: 0; color: var(--text-muted); font: var(--t-footnote); display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
	.syn { margin: 2px 0 0; color: var(--text-muted); font: var(--t-subhead); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; max-width: 75ch; }
	/* Compact rows: one line with the number, name, date, status, action and
	   tick. On a phone the date drops under the name and the number stays. */
	.ep.compact { display: grid; grid-template-columns: 2.2em minmax(0, 1fr) auto auto auto; gap: 4px 12px; align-items: center; padding: 10px 0; }
	.compact .num { font-size: 15px; }
	/* The name and its chip wrap as flex items, so the chip sits behind the
	   name when there is room and at the left edge when it wraps. */
	.c-name { display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--s-2); row-gap: var(--s-1); font: 600 15px/1.3 var(--font-ui); overflow-wrap: anywhere; min-width: 0; }
	.c-meta { color: var(--text-muted); font: var(--t-footnote); white-space: nowrap; }
	/* The status word carries its own separator inline, and none when it
	   stands on a line of its own on a phone. The watched day rides in the
	   same block, with its own separator, so the two share the line. */
	.c-st { white-space: nowrap; }
	.c-st::before { content: ' · '; }
	/* The watched day takes its separator from the status word before
	   it, so a row with no status word starts the day clean. */
	.c-stword + .c-note::before { content: ' · '; }
	/* The chip beside a name: the tag metrics of the design tokens, in the accent. */
	.c-chip { display: inline-flex; align-items: center; height: var(--tag-h); padding: var(--tag-pad); border-radius: var(--tag-r); background: var(--accent-fill); color: var(--text-on-red); font: var(--tag-font); white-space: nowrap; }
	.c-act, .c-tick { flex: none; display: inline-flex; align-items: center; }
	/* What a row carries under it, like the earlier-episode question: a full
	   width block on the row's own grid line. */
	.c-after { grid-column: 1 / -1; min-width: 0; }
	@media (max-width: 600px) {
		.ep.compact { grid-template-columns: 2.2em minmax(0, 1fr) auto auto; }
		.compact .num { grid-row: 1 / span 2; display: block; }
		.c-name { grid-column: 2; grid-row: 1; }
		/* The meta line takes the full row width on a phone: the date keeps
		   its own line and the status with the watched day shares the next,
		   and the pair is longer than the narrow name column. The action and
		   the tick stay centred at the right, clear of the words. */
		.c-meta { grid-column: 2 / -1; grid-row: 2; white-space: normal; }
		/* The status stands on a line of its own under the date, so a long
		   date never breaks beside the status word. The watched day shares
		   that line, and the block may wrap inside rather than spill over
		   the row's action. */
		.c-st { display: block; white-space: normal; }
		.c-st::before { content: none; }
		.c-act { grid-column: 3; grid-row: 1 / span 2; }
		.c-tick { grid-column: 4; grid-row: 1 / span 2; }
	}
	@media (max-width: 600px) {
		.ep, .pts-on .ep { grid-template-columns: minmax(0, 132px) minmax(0, 1fr); gap: 8px 12px; }
		.pts { display: none; }
		.pts-meta { display: inline; }
		.num { display: none; }
		.syn { grid-column: 1 / -1; }
	}
</style>
