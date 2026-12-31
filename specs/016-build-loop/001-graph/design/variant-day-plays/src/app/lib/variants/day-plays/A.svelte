<script lang="ts">
	// Form A, ledger: the day reads as a plain ledger. Hairline rows carry the
	// poster, the name and its facts, and an end column that holds the count words
	// aligned across every row; the play count sits in the head under the date.
	// A show's episodes stand as quiet sub-rows under its name, three at first.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { fullDateLabel } from '#lib/mediaservers/month.svelte.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Frame from './Frame.svelte';
	import Notes from './Notes.svelte';
	import HistoryLink from './HistoryLink.svelte';
	import { useDay, titleKey } from './shared.svelte.ts';
	import { titleHref, itemLine, movieWords, showWords } from './shared.ts';
	import type { DayPlaysProps } from './types.ts';

	let p: DayPlaysProps = $props();

	const day = useDay(p);
	const headTitle = $derived(p.date ? fullDateLabel(p.date) : '');
	// The count rides in the head, under the date, so it stays while the body scrolls.
	const headCount = $derived(day.answer ? tn('mediaservers.month.day.plays', day.total) : undefined);
</script>

<Frame open={!!p.date} title={headTitle} description={headCount} onclose={p.onclose} draw={p.draw ?? 'over'}>
	{#snippet footer()}
		<div class="foot">
			<Notes exactDays={p.exactDays} historyEnabled={p.historyEnabled} />
			<HistoryLink date={p.date} />
		</div>
	{/snippet}
	{#if p.date}
		{#if p.plays === 0}
			<p class="empty">{p.monthSource === 'stored' ? t('mediaservers.month.day.erased') : t('mediaservers.month.day.empty')}</p>
		{:else if day.loading}
			<p class="line muted">{t('mediaservers.month.day.loading')}</p>
			<div class="rows">
				{#each Array.from({ length: 3 }, (_, i) => i) as i (i)}
					<div class="row skel">
						<span class="art"><Skeleton shape="poster" /></span>
						<span class="skel-facts"><Skeleton lines={2} /></span>
						<span class="skel-count"><Skeleton width="var(--s-12)" /></span>
					</div>
				{/each}
			</div>
		{:else if day.failed}
			<LoadError hasData={false} message={t('mediaservers.month.day.failed')} onretry={day.retry} />
		{:else if day.answer}
			<ul class="rows">
				{#each day.answer.titles as title (titleKey(title))}
					{@const link = titleHref(title)}
					{@const key = titleKey(title)}
					{@const shown = day.expanded[key] ? title.items : title.items.slice(0, 3)}
					<li class="row">
						<span class="art"><Poster src={title.poster || null} name={title.title} /></span>
						<span class="facts">
							<span class="name-row">
								{#if link}<a class="name" href={link}>{title.title || t('mediaservers.month.noTitle')}</a>{:else}<span class="name">{title.title || t('mediaservers.month.noTitle')}</span>{/if}
								{#if title.title_id === 0}<span class="muted small">{t('mediaservers.month.notOnServer')}</span>{/if}
							</span>
							{#if title.kind === 'show'}
								<ul class="episodes">
									{#each shown as item (item.season + '-' + item.episode + '-' + item.watched_at)}
										<li>{itemLine(item)}</li>
									{/each}
								</ul>
								{#if title.items.length > 3 && !day.expanded[key]}
									<Button size="sm" variant="plain" icon="chevronDown" onclick={() => day.toggle(key)}>{t('mediaservers.month.day.showAll', { n: title.items.length })}</Button>
								{/if}
								{#if title.more_items > 0}<span class="muted small">{tn('mediaservers.month.day.moreEpisodes', title.more_items)}</span>{/if}
							{/if}
						</span>
						<span class="count">
							{#if title.kind === 'movie'}
								{#each movieWords(title) as w (w)}<span>{w}</span>{/each}
							{:else}
								<span>{showWords(title)}</span>
							{/if}
						</span>
					</li>
				{/each}
			</ul>
			{#if day.answer.more_titles > 0}<p class="line muted more">{tn('mediaservers.month.day.moreTitles', day.answer.more_titles)}</p>{/if}
		{/if}
	{/if}
</Frame>

<style>
	.rows {
		display: flex;
		flex-direction: column;
	}
	.row {
		display: grid;
		grid-template-columns: var(--s-10) minmax(0, 1fr) auto;
		gap: var(--s-3);
		align-items: start;
		padding: var(--s-3) var(--s-2);
		margin-inline: calc(-1 * var(--s-2));
		border-bottom: var(--border-w) solid var(--line);
		border-radius: var(--r-sm);
	}
	.row:last-child {
		border-bottom: 0;
	}
	@media (hover: hover) {
		.row:hover {
			background: color-mix(in srgb, var(--surface-2) 55%, transparent);
		}
	}
	.art {
		width: var(--s-10);
	}
	.facts {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.name-row {
		display: flex;
		align-items: baseline;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.name {
		font: var(--t-headline);
	}
	a.name:hover {
		text-decoration: underline;
	}
	/* The end column: the count words, aligned across rows, never cut. */
	.count {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--s-1);
		text-align: end;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
	}
	.episodes {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.line {
		margin-bottom: var(--s-3);
	}
	.more {
		margin-top: var(--s-3);
		margin-bottom: 0;
	}
	.empty {
		padding-block: var(--s-6);
	}
	.skel-facts {
		flex: 1;
		min-width: 0;
	}
	.skel-count {
		padding-top: var(--s-1);
	}
	.foot {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-2);
		width: 100%;
	}
</style>
