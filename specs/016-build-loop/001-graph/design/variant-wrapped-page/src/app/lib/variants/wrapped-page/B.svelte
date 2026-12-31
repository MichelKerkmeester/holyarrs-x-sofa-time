<script lang="ts">
	// Variant B, "Written report": a letterhead, then the facts as large
	// sentences that share the whole height, ruled apart. The words around a
	// value are quiet and the value is bright, so the month reads at a glance.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import { busiestDayLabel } from '#lib/mediaservers/month.svelte.ts';
	import Shell from './Shell.svelte';
	import type { WrappedPageProps } from './types.ts';

	let { whose, heading, summary, estimated, actions, onclose, inline = false }: WrappedPageProps = $props();

	const hid = $props.id();
	const top = $derived(summary.top_show);

	// Translate with each value fenced, then cut at the fences: the odd pieces
	// are the values, in whatever order the language puts them. A count never
	// splits from its word; a title or a genre may wrap.
	const FENCE = '\u0001';
	function sentence(key: string, values: Record<string, string>): string[] {
		const fenced = Object.fromEntries(
			Object.entries(values).map(([k, v]) => [
				k,
				FENCE + (k === 'name' || k === 'genre' ? v : v.replace(/ /g, '\u00a0')) + FENCE
			])
		);
		return t(key, fenced).split(FENCE);
	}

	const lines = $derived.by(() => {
		const list: { words: string[]; note?: string }[] = [
			{
				words: sentence('mediaservers.month.variant.reportWatch', {
					episodes: tn('mediaservers.month.episodeCount', summary.episodes),
					movies: tn('mediaservers.month.movieCount', summary.movies),
					hours: t('mediaservers.month.wrapped.hours', { n: summary.about_hours })
				})
			}
		];
		if (top)
			list.push({
				words: sentence('mediaservers.month.variant.reportMost', {
					name: top.title || t('mediaservers.month.noTitle'),
					plays: tn('mediaservers.month.wrapped.topShowPlays', top.plays)
				}),
				note: top.title_id === 0 ? t('mediaservers.month.notOnServer') : undefined
			});
		if (summary.busiest_day)
			list.push({
				words: sentence('mediaservers.month.variant.reportDay', {
					date: busiestDayLabel(summary.busiest_day.date),
					plays: tn('mediaservers.month.wrapped.busiestPlays', summary.busiest_day.plays)
				})
			});
		if (summary.top_genre)
			list.push({ words: sentence('mediaservers.month.variant.reportGenre', { genre: summary.top_genre }) });
		return list;
	});
</script>

<Shell {inline} {onclose} {estimated} {actions} labelledby={hid}>
	<div class="letter">
		<div class="head">
			<div>
				<p class="whose">{whose}</p>
				<h2 id={hid}>{heading}</h2>
			</div>
			{#if top}<span class="art"><Poster src={top.poster || null} name={top.title} /></span>{/if}
		</div>
		<div class="report" class:few={lines.length < 3}>
			{#each lines as line, i (i)}
				<div class="line">
					<p>{#each line.words as piece, n (n)}{#if n % 2}<strong>{piece}</strong>{:else}{piece}{/if}{/each}</p>
					{#if line.note}<p class="note">{line.note}</p>{/if}
				</div>
			{/each}
		</div>
	</div>
</Shell>

<style>
	.letter {
		flex: 1 0 auto;
		display: flex;
		flex-direction: column;
		padding-inline: var(--s-5);
	}
	p,
	h2 {
		margin: 0;
	}
	.head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--s-4);
		padding-block: var(--s-2) var(--s-4);
		border-bottom: var(--s-1) solid var(--text);
	}
	.whose {
		color: var(--accent-text);
		font: var(--t-headline);
	}
	h2 {
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
		text-wrap-style: balance;
	}
	.art {
		flex: none;
		width: calc(var(--s-16) + var(--s-6));
	}
	.report {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.line {
		flex: 1 0 auto;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--s-1);
		padding-block: var(--s-3);
		border-bottom: var(--border-w) solid var(--line);
	}
	.line:last-child {
		border-bottom: 0;
	}
	/* One sentence alone stands at the top, not adrift in the middle. */
	.few .line {
		flex-grow: 0;
		padding-block: var(--s-6);
	}
	.line p {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text-muted);
		text-wrap-style: pretty;
	}
	.line strong {
		color: var(--text);
		font-weight: inherit;
	}
	.line .note {
		font: var(--t-subhead);
		letter-spacing: normal;
	}
</style>
