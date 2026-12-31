<script lang="ts">
	// Form C, folded shows: a show keeps one row. Its first three episodes flow as
	// a single wrapped line under the name, so the row still reads as one line;
	// Show all opens them into one line each. Movies keep one fact line. The foot
	// is one calm paragraph, not a pile of small print.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { fullDateLabel } from '#lib/mediaservers/month.svelte.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Frame from './Frame.svelte';
	import HistoryLink from './HistoryLink.svelte';
	import { useDay, titleKey } from './shared.svelte.ts';
	import { titleHref, itemLine, itemParts, movieWords, showWords, noteWords } from './shared.ts';
	import type { DayPlaysProps } from './types.ts';

	let p: DayPlaysProps = $props();

	const day = useDay(p);
	const headTitle = $derived(p.date ? fullDateLabel(p.date) : '');
	const notes = $derived(noteWords(p.exactDays, p.historyEnabled));
</script>

<Frame open={!!p.date} title={headTitle} onclose={p.onclose} draw={p.draw ?? 'over'}>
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
					</div>
				{/each}
			</div>
		{:else if day.failed}
			<LoadError hasData={false} message={t('mediaservers.month.day.failed')} onretry={day.retry} />
		{:else if day.answer}
			<p class="line muted">{tn('mediaservers.month.day.plays', day.total)}</p>
			<ul class="rows">
				{#each day.answer.titles as title (titleKey(title))}
					{@const link = titleHref(title)}
					{@const key = titleKey(title)}
					{@const open = !!day.expanded[key]}
					{@const shown = open ? title.items : title.items.slice(0, 3)}
					<li class="row">
						<span class="art"><Poster src={title.poster || null} name={title.title} /></span>
						<span class="facts">
							<span class="name-row">
								{#if link}<a class="name" href={link}>{title.title || t('mediaservers.month.noTitle')}</a>{:else}<span class="name">{title.title || t('mediaservers.month.noTitle')}</span>{/if}
								{#if title.title_id === 0}<span class="muted small">{t('mediaservers.month.notOnServer')}</span>{/if}
							</span>
							<span class="fact muted">
								{title.kind === 'movie' ? movieWords(title).join(' · ') : showWords(title)}
							</span>
							{#if title.kind === 'show'}
								{#if open}
									<ul class="episodes">
										{#each shown as item (item.season + '-' + item.episode + '-' + item.watched_at)}
											<li>{itemLine(item)}</li>
										{/each}
									</ul>
								{:else}
									<p class="folded">{#each shown as item, i (item.season + '-' + item.episode + '-' + item.watched_at)}{@const parts = itemParts(item)}{#if i > 0}{' '}<span class="lead">· {parts.code}</span>{:else}<span class="lead">{parts.code}</span>{/if}{parts.name ? ` ${parts.name}` : ''}{/each}</p>
								{/if}
								{#if title.items.length > 3 && !open}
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
				<p class="notes">{notes.join(' ')}</p>
				<HistoryLink date={p.date} />
			</footer>
		{/if}
	{/if}
</Frame>

<style>
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.row {
		display: grid;
		grid-template-columns: var(--s-10) minmax(0, 1fr);
		gap: var(--s-3);
		align-items: start;
		padding: var(--s-2);
		margin-inline: calc(-1 * var(--s-2));
		border-radius: var(--r-sm);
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
	.fact {
		font: var(--t-callout);
	}
	/* The folded episode line: three episodes on one wrapping line. The code and
	   its separator stay on one line, so a code never splits in two. */
	.folded {
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.folded .lead {
		white-space: nowrap;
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
	/* The foot: the notes as one calm paragraph, then the one link. */
	.foot {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-2);
		margin-top: var(--s-5);
		padding-top: var(--s-4);
		border-top: var(--border-w) solid var(--line);
	}
	.notes {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
