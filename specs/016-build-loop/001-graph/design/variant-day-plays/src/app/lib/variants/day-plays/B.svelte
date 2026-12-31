<script lang="ts">
	// Form B, poster cards: every title stands as a soft card with a large poster,
	// the name beside it and calm fact lines under the name, the way a watch
	// history row reads on a phone. A show's episodes hang under a hairline rail,
	// three at first, so the card still reads as one block.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { fullDateLabel } from '#lib/mediaservers/month.svelte.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Frame from './Frame.svelte';
	import Notes from './Notes.svelte';
	import HistoryLink from './HistoryLink.svelte';
	import { useDay, titleKey } from './shared.svelte.ts';
	import { titleHref, itemLine, movieWords, showWords } from './shared.ts';
	import type { DayPlaysProps } from './types.ts';

	let p: DayPlaysProps = $props();

	const day = useDay(p);
	const headTitle = $derived(p.date ? fullDateLabel(p.date) : '');
</script>

<Frame open={!!p.date} title={headTitle} onclose={p.onclose} draw={p.draw ?? 'over'}>
	{#if p.date}
		{#if p.plays === 0}
			<p class="empty">{p.monthSource === 'stored' ? t('mediaservers.month.day.erased') : t('mediaservers.month.day.empty')}</p>
		{:else if day.loading}
			<p class="line muted">{t('mediaservers.month.day.loading')}</p>
			<div class="cards">
				{#each Array.from({ length: 2 }, (_, i) => i) as i (i)}
					<div class="card skel">
						<span class="art"><Skeleton shape="poster" /></span>
						<span class="skel-facts"><Skeleton lines={3} /></span>
					</div>
				{/each}
			</div>
		{:else if day.failed}
			<LoadError hasData={false} message={t('mediaservers.month.day.failed')} onretry={day.retry} />
		{:else if day.answer}
			<p class="line muted">{tn('mediaservers.month.day.plays', day.total)}</p>
			<ul class="cards">
				{#each day.answer.titles as title (titleKey(title))}
					{@const link = titleHref(title)}
					{@const key = titleKey(title)}
					{@const shown = day.expanded[key] ? title.items : title.items.slice(0, 3)}
					<li class="card">
						<span class="art"><Poster src={title.poster || null} name={title.title} /></span>
						<span class="facts">
							<span class="name-row">
								{#if link}<a class="name" href={link}>{title.title || t('mediaservers.month.noTitle')}</a>{:else}<span class="name">{title.title || t('mediaservers.month.noTitle')}</span>{/if}
								{#if title.title_id === 0}<span class="muted small">{t('mediaservers.month.notOnServer')}</span>{/if}
							</span>
							{#if title.kind === 'movie'}
								{#each movieWords(title) as w (w)}<span class="fact muted">{w}</span>{/each}
							{:else}
								<span class="fact muted">{showWords(title)}</span>
								<ul class="episodes">
									{#each shown as item (item.season + '-' + item.episode + '-' + item.watched_at)}
										<li>{itemLine(item)}</li>
									{/each}
								</ul>
								{#if title.items.length > 3 && !day.expanded[key]}
									<Button size="sm" variant="plain" icon="chevronDown" onclick={() => day.toggle(key)}>{t('mediaservers.month.day.showAll', { n: title.items.length })}</Button>
								{/if}
								{#if title.more_items > 0}<span class="fact muted">{tn('mediaservers.month.day.moreEpisodes', title.more_items)}</span>{/if}
							{/if}
						</span>
					</li>
				{/each}
			</ul>
			{#if day.answer.more_titles > 0}<p class="line muted more">{tn('mediaservers.month.day.moreTitles', day.answer.more_titles)}</p>{/if}
		{/if}
		{#if p.draw !== 'body'}
		<footer class="foot">
			<div class="noteblock">
				<Icon name="info" size={16} />
				<div class="notes">
					<Notes exactDays={p.exactDays} historyEnabled={p.historyEnabled} />
				</div>
			</div>
			<HistoryLink date={p.date} />
		</footer>
		{/if}
	{/if}
</Frame>

<style>
	.cards {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.card {
		display: grid;
		grid-template-columns: var(--s-16) minmax(0, 1fr);
		gap: var(--s-3);
		align-items: start;
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: var(--surface-2);
	}
	@media (hover: hover) {
		.card:hover {
			background: var(--surface-3);
		}
	}
	.art {
		width: var(--s-16);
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
	.fact {
		font: var(--t-callout);
	}
	/* The episodes hang under a hairline rail, so the card still reads as one block. */
	.episodes {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-1);
		padding-inline-start: var(--s-3);
		border-inline-start: var(--border-w) solid var(--line-strong);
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
	/* The foot: one quiet block with the notes, then the one link under it. */
	.foot {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-3);
		margin-top: var(--s-5);
	}
	.noteblock {
		display: flex;
		gap: var(--s-2);
		align-items: flex-start;
		width: 100%;
		padding: var(--s-3);
		border-radius: var(--r-sm);
		background: var(--surface-2);
		color: var(--text-muted);
	}
	.noteblock :global(svg) {
		flex: none;
		margin-top: var(--s-1);
	}
	.notes {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
</style>
